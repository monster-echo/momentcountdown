import { iap } from '@kit.IAPKit';
import { common } from '@kit.AbilityKit';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { util } from '@kit.ArkTS';
import { BusinessError } from '@kit.BasicServicesKit';
import { AppConstants } from '../common/Constants';

export interface IapProductDisplay {
  productId: string;
  title: string;
  /** 仅当 fromStore=true 时才是真实售价 */
  priceText: string;
  /** 活动原价，空串表示无活动 */
  originalPriceText: string;
  description: string;
}

export interface IapCatalog {
  product: IapProductDisplay;
  /** 价格是否真的来自应用市场；模拟器或无华为服务的设备上为 false */
  fromStore: boolean;
}

export interface IapActionResult {
  success: boolean;
  message: string;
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
const UNSUPPORTED_MSG: string = '当前设备不支持应用内购买';
const MAX_QUERY_PAGES: number = 5;

export class IapService {
  static isSupported(): boolean {
    try {
      return canIUse('SystemCapability.Payment.IAP') && iap.ProductType.NONCONSUMABLE !== undefined;
    } catch (_e) {
      return false;
    }
  }

  /** 本地占位商品：仅用于文案与未联网时的价格兜底，不代表真实售价。 */
  static localProduct(): IapProductDisplay {
    const product: IapProductDisplay = {
      productId: AppConstants.IAP_PRO_PRODUCT,
      title: '时光倒数 Pro',
      priceText: AppConstants.PRO_PRICE_TEXT,
      originalPriceText: '',
      description: '一次买断，永久解锁全部插画封面、照片封面与高级卡片皮肤'
    };
    return product;
  }

  /** 查应用市场里的商品；查不到或设备不支持时 fromStore=false。 */
  static async queryProduct(context: common.UIAbilityContext): Promise<IapCatalog> {
    const local: IapProductDisplay = IapService.localProduct();
    if (!IapService.isSupported()) {
      hilog.info(0x0001, TAG, 'queryProducts skipped: IAP unsupported');
      const catalog: IapCatalog = { product: local, fromStore: false };
      return catalog;
    }
    try {
      const param: iap.QueryProductsParameter = {
        productType: iap.ProductType.NONCONSUMABLE,
        productIds: [AppConstants.IAP_PRO_PRODUCT]
      };
      const products = await iap.queryProducts(context, param);
      if (!products || products.length === 0) {
        hilog.warn(0x0001, TAG, 'queryProducts returned empty');
        return { product: local, fromStore: false };
      }
      const matched = products[0];
      const hasPromo: boolean = matched.originalMicroPrice > 0 && matched.microPrice > 0
        && matched.originalMicroPrice > matched.microPrice;
      const product: IapProductDisplay = {
        productId: local.productId,
        title: matched.name || local.title,
        priceText: matched.localPrice || local.priceText,
        originalPriceText: hasPromo && matched.originalLocalPrice ? matched.originalLocalPrice : '',
        description: matched.description || local.description
      };
      return { product: product, fromStore: true };
    } catch (e) {
      hilog.warn(0x0001, TAG, 'queryProducts failed: %{public}s', IapService.errText(e));
      return { product: local, fromStore: false };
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
      hilog.info(0x0001, TAG, 'purchase ok order=%{public}s', payload.purchaseOrderId);
      return { success: true, message: '已解锁 Pro' };
    } catch (e) {
      hilog.error(0x0001, TAG, 'purchase failed: %{public}s', IapService.errText(e));
      return { success: false, message: `支付未完成：${IapService.friendlyError(e)}` };
    }
  }

  /** 换机 / 重装后，用当前华为账号找回买断权益（queryOwnedPurchases 已废弃，改用 queryPurchases）。 */
  static async restorePurchases(context: common.UIAbilityContext): Promise<IapActionResult> {
    if (!IapService.isSupported()) {
      return { success: false, message: UNSUPPORTED_MSG };
    }
    try {
      let paid: boolean = false;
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
          if (order.purchaseToken && order.purchaseOrderId) {
            await IapService.finishOrder(context, order.purchaseToken, order.purchaseOrderId);
          }
          paid = true;
        }
        token = res.continuationToken;
        if (!token) {
          break;
        }
      }
      if (!paid) {
        return { success: false, message: '当前华为账号下没有 Pro 购买记录' };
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

  /** 解 JWS（header.payload.signature）的 payload 段。纯客户端应用没有服务端验签条件。 */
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

  /** 新格式解 JWS，旧格式读扁平字段；统一成带撤回标记的载荷。 */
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

  /** 把失败收敛成一句可操作的话，不把裸异常抛给用户。 */
  private static friendlyError(e: Object): string {
    const code: number | undefined = (e as BusinessError)?.code;
    switch (code) {
      case 801: return UNSUPPORTED_MSG;
      case 1001860000: return '已取消支付';
      case 1001860002: return '应用未授权，请通过华为应用市场安装后重试';
      case 1001860003: return '商品信息无效，请稍后重试';
      case 1001860004: return '操作过于频繁，请稍后重试';
      case 1001860005: return '网络异常，请检查网络后重试';
      case 1001860007: return '当前地区暂未上架该商品';
      case 1001860050: return '请先登录华为账号';
      case 1001860054: return '当前账号所在国家或地区不支持应用内购买';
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
