import { iap } from '@kit.IAPKit';
import { common } from '@kit.AbilityKit';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { util } from '@kit.ArkTS';
import { BusinessError } from '@kit.BasicServicesKit';
import { AppConstants } from '../common/Constants';

export interface IapProductDisplay {
  productId: string;
  title: string;
  /** 仅当 fromStore=true 且商店返回非空 localPrice 时才展示真实售价 */
  priceText: string;
  /** 活动原价，空串表示无活动 */
  originalPriceText: string;
  description: string;
}

export interface IapCatalog {
  product: IapProductDisplay;
  /** 价格是否真的来自应用市场；模拟器或无华为服务的设备上为 false */
  fromStore: boolean;
  /** 当前设备与商品是否可拉起购买 */
  available: boolean;
  /** 查询失败时的可读说明；成功为空串 */
  error: string;
}

export interface IapActionResult {
  success: boolean;
  message: string;
  alreadyOwned?: boolean;
}

/** 新 API 的订单藏在 jwsPurchaseOrder 里，旧接口 queryOwnedPurchases 是扁平 JSON。 */
interface RawOrderData {
  jwsPurchaseOrder?: string;
  productId?: string;
  purchaseToken?: string;
  orderId?: string;
  purchaseState?: number;
}

interface PurchaseOrderPayload {
  purchaseToken?: string;
  purchaseOrderId?: string;
  finishStatus?: number;
  /** 撤回原因码；为空代表购买成功 */
  purchaseOrderRevocationReasonCode?: string;
  productId?: string;
}

const TAG: string = 'MomentIap';
const UNSUPPORTED_MSG: string = '当前设备暂不支持应用内购买';
const GOODS_MISSING_MSG: string = '商品暂不可用，请稍后重试';
const MAX_QUERY_PAGES: number = 5;

export class IapService {
  static isSupported(): boolean {
    try {
      return canIUse('SystemCapability.Payment.IAP') && iap.ProductType.NONCONSUMABLE !== undefined;
    } catch (_e) {
      return false;
    }
  }

  /** 本地占位商品：严禁填入硬编码金额，避免未返回 localPrice 时误显假价格。 */
  static localProduct(): IapProductDisplay {
    const product: IapProductDisplay = {
      productId: AppConstants.IAP_PRO_PRODUCT,
      title: `${AppConstants.APP_NAME} Pro`,
      priceText: '',
      originalPriceText: '',
      description: '一次买断，永久解锁全部插画封面、照片封面与高级卡片皮肤'
    };
    return product;
  }

  /** 查应用市场里的商品；查不到或设备不支持时 available=false。 */
  static async queryProduct(context: common.UIAbilityContext): Promise<IapCatalog> {
    const local: IapProductDisplay = IapService.localProduct();
    if (!IapService.isSupported()) {
      hilog.info(0x0001, TAG, 'queryProducts skipped: IAP unsupported');
      return { product: local, fromStore: false, available: false, error: UNSUPPORTED_MSG };
    }
    try {
      const param: iap.QueryProductsParameter = {
        productType: iap.ProductType.NONCONSUMABLE,
        productIds: [AppConstants.IAP_PRO_PRODUCT]
      };
      const products = await iap.queryProducts(context, param);
      if (!products || products.length === 0) {
        hilog.warn(0x0001, TAG, 'queryProducts returned empty');
        return { product: local, fromStore: false, available: false, error: GOODS_MISSING_MSG };
      }
      const matched = products.find((p: iap.Product): boolean => p.id === AppConstants.IAP_PRO_PRODUCT);
      if (!matched) {
        hilog.warn(0x0001, TAG, 'queryProducts missing product=%{public}s count=%{public}d',
          AppConstants.IAP_PRO_PRODUCT, products.length);
        return { product: local, fromStore: false, available: false, error: GOODS_MISSING_MSG };
      }
      const hasPromo: boolean = matched.originalMicroPrice > 0 && matched.microPrice > 0
        && matched.originalMicroPrice > matched.microPrice;
      const product: IapProductDisplay = {
        productId: local.productId,
        title: matched.name || local.title,
        priceText: matched.localPrice || '',
        originalPriceText: hasPromo && matched.originalLocalPrice ? matched.originalLocalPrice : '',
        description: matched.description || local.description
      };
      return { product: product, fromStore: true, available: true, error: '' };
    } catch (e) {
      const msg: string = IapService.friendlyError(e);
      hilog.warn(0x0001, TAG, 'queryProducts failed: %{public}s', IapService.errText(e));
      return { product: local, fromStore: false, available: false, error: msg };
    }
  }

  /**
   * 拉起华为收银台。支付成功后立即发放权益，再 finishPurchase 确认；
   * 确认失败不回滚权益，下次恢复购买会补确认。
   */
  static async purchase(context: common.UIAbilityContext): Promise<IapActionResult> {
    if (!IapService.isSupported()) {
      return { success: false, message: UNSUPPORTED_MSG };
    }
    try {
      const param: iap.PurchaseParameter = {
        productId: AppConstants.IAP_PRO_PRODUCT,
        productType: iap.ProductType.NONCONSUMABLE
      };
      const result = await iap.createPurchase(context, param);
      const payload: PurchaseOrderPayload | null = IapService.decodeJwsOrder(result.purchaseData || '');
      if (!payload || !payload.purchaseToken || !payload.purchaseOrderId) {
        hilog.error(0x0001, TAG, 'purchase: unparsable payload');
        return { success: false, message: '支付结果确认中，请稍后点「恢复购买」' };
      }
      if (payload.purchaseOrderRevocationReasonCode) {
        hilog.warn(0x0001, TAG, 'purchase revoked reason=%{public}s', payload.purchaseOrderRevocationReasonCode);
        return { success: false, message: '支付未完成或已撤销' };
      }
      await IapService.finishOrder(context, payload.purchaseToken, payload.purchaseOrderId);
      return { success: true, message: `已解锁 ${AppConstants.APP_NAME} Pro` };
    } catch (e) {
      const code: number | undefined = (e as BusinessError)?.code;
      hilog.error(0x0001, TAG, 'purchase failed: %{public}s', IapService.errText(e));
      return {
        success: false,
        message: `支付未完成：${IapService.friendlyError(e)}`,
        alreadyOwned: code === 1001860051
      };
    }
  }

  /** 换机 / 重装后，用当前华为账号找回买断权益（仅匹配本应用 IAP_PRO_PRODUCT）。 */
  static async restorePurchases(context: common.UIAbilityContext): Promise<IapActionResult> {
    if (!IapService.isSupported()) {
      return { success: false, message: UNSUPPORTED_MSG };
    }
    try {
      let paid: boolean = false;
      let sawAnyPaid: boolean = false;
      let token: string | undefined = undefined;
      for (let page: number = 1; page <= MAX_QUERY_PAGES; page++) {
        const param: iap.QueryPurchasesParameter = {
          productType: iap.ProductType.NONCONSUMABLE,
          queryType: iap.PurchaseQueryType.ALL
        };
        if (token) {
          param.continuationToken = token;
        }
        const res = await iap.queryPurchases(context, param);
        const list: string[] = res.purchaseDataList || [];
        for (const raw of list) {
          const order: PurchaseOrderPayload | null = IapService.parseOrder(raw);
          if (!order || order.purchaseOrderRevocationReasonCode) {
            continue;
          }
          sawAnyPaid = true;
          if (order.purchaseToken && order.purchaseOrderId) {
            await IapService.finishOrder(context, order.purchaseToken, order.purchaseOrderId);
          }
          if (order.productId === AppConstants.IAP_PRO_PRODUCT) {
            paid = true;
          }
        }
        token = res.continuationToken;
        if (!token) {
          break;
        }
      }
      if (!paid) {
        return {
          success: false,
          message: sawAnyPaid ? '当前华为账号下没有本应用的 Pro 买断记录' : '当前华为账号下没有 Pro 购买记录'
        };
      }
      return { success: true, message: '已恢复 Pro 权益' };
    } catch (e) {
      hilog.warn(0x0001, TAG, 'restore failed: %{public}s', IapService.errText(e));
      return { success: false, message: IapService.friendlyError(e) };
    }
  }

  private static parsePayload(raw: string): object | null {
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as object;
    } catch (_e) {
      return null;
    }
  }

  private static decodeJwsPayload(jws: string): PurchaseOrderPayload | null {
    try {
      const parts: string[] = jws.split('.');
      if (parts.length < 2) {
        return null;
      }
      let b64: string = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const pad: number = b64.length % 4;
      if (pad === 2) {
        b64 += '==';
      } else if (pad === 3) {
        b64 += '=';
      }
      const bytes: Uint8Array = new util.Base64Helper().decodeSync(b64);
      const text: string = util.TextDecoder.create('utf-8').decodeToString(bytes);
      return JSON.parse(text) as PurchaseOrderPayload;
    } catch (_e) {
      return null;
    }
  }

  private static decodeJwsOrder(purchaseData: string): PurchaseOrderPayload | null {
    const envelope = IapService.parsePayload(purchaseData) as RawOrderData | null;
    return envelope?.jwsPurchaseOrder ? IapService.decodeJwsPayload(envelope.jwsPurchaseOrder) : null;
  }

  private static parseOrder(raw: string): PurchaseOrderPayload | null {
    const data = IapService.parsePayload(raw) as RawOrderData | null;
    if (!data) {
      return null;
    }
    if (data.jwsPurchaseOrder) {
      return IapService.decodeJwsPayload(data.jwsPurchaseOrder);
    }
    const legacy: PurchaseOrderPayload = {
      productId: data.productId || '',
      purchaseToken: data.purchaseToken || '',
      purchaseOrderId: data.orderId || '',
      purchaseOrderRevocationReasonCode: data.purchaseState === 0 ? '' : 'unpaid'
    };
    return legacy;
  }

  private static async finishOrder(context: common.UIAbilityContext, purchaseToken: string,
    purchaseOrderId: string): Promise<void> {
    try {
      await iap.finishPurchase(context, {
        productType: iap.ProductType.NONCONSUMABLE,
        purchaseToken: purchaseToken,
        purchaseOrderId: purchaseOrderId
      });
    } catch (e) {
      hilog.warn(0x0001, TAG, 'finishPurchase failed: %{public}s', IapService.errText(e));
    }
  }

  private static friendlyError(e: Object): string {
    const code: number | undefined = (e as BusinessError)?.code;
    switch (code) {
      case 401: return '支付参数错误，请更新应用后重试';
      case 801: return UNSUPPORTED_MSG;
      case 1001860000: return '已取消支付';
      case 1001860001: return '支付服务异常，请稍后重试';
      case 1001860002: return '应用未授权，请通过华为应用市场安装后重试';
      case 1001860003: return '商品信息无效，请稍后重试';
      case 1001860004: return '操作过于频繁，请稍后重试';
      case 1001860005: return '网络异常，请检查网络后重试';
      case 1001860007: return '当前地区暂未上架该商品';
      case 1001860050: return '请先登录华为账号';
      case 1001860051: return '当前华为账号已拥有该商品，请点「恢复购买」';
      case 1001860054: return '当前账号所在国家或地区不支持应用内购买';
      case 1001860056: return '当前华为账号暂不可购买，请稍后重试';
      case 1001860059: return '优惠信息已失效，请稍后重试';
      case 1001860060: return '支付签名校验失败，请更新应用后重试';
      default: break;
    }
    if (code !== undefined) {
      return `内购服务暂不可用（${code}）`;
    }
    return '内购服务不可用，请更新系统后重试';
  }

  private static errText(e: Object): string {
    if (e instanceof Error) {
      return e.message;
    }
    const bizErr = e as BusinessError;
    if (bizErr && bizErr.code !== undefined) {
      return `${bizErr.code}: ${bizErr.message ?? ''}`;
    }
    return JSON.stringify(e);
  }
}
