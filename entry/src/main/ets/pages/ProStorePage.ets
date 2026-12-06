import { common } from '@kit.AbilityKit';
import { AppConstants } from '../common/Constants';
import { Layout } from '../common/Layout';
import { AppStore } from '../data/AppStore';
import { IapCatalog, IapService } from '../services/IapService';
import { BackButton, GhostButton, GroupCard, PrimaryButton, RowDivider, toast } from '../components/Ui';

interface Perk {
  symbol: Resource;
  title: string;
}

const PERKS: Perk[] = [
  { symbol: $r('sys.symbol.paintpalette'), title: '全部插画封面 + 星夜 / 杂志系列' },
  { symbol: $r('sys.symbol.camera'), title: '用自己的照片做封面' },
  { symbol: $r('sys.symbol.square_grid_2x2'), title: '全部高级桌面卡片皮肤' },
  { symbol: $r('sys.symbol.square_and_pencil'), title: '分享海报去署名 + 全版式' },
  { symbol: $r('sys.symbol.gift'), title: '未来新增皮肤免费获得' }
];

/**
 * Pro 购买页（P8，统一模板）：深暖红棕渐变顶卡（对比度 ≥ 5.45:1）→ 权益 → 价格与按钮 → 恢复购买。
 * 价格只在从应用市场查到真实 localPrice 时才显示；进入页面自动静默检查历史已购。
 */
@ComponentV2
export struct ProStorePage {
  @Local store: AppStore = AppStore.getInstance();
  @Local catalog: IapCatalog = { product: IapService.localProduct(), fromStore: false, available: false, error: '' };
  @Local loading: boolean = false;
  @Local busy: boolean = false;
  @Local statusMsg: string = '';
  @Local iapSupported: boolean = IapService.isSupported();
  private pathStack: NavPathStack | null = null;

  private stack(): NavPathStack {
    return this.pathStack ?? this.store.homeStack;
  }

  aboutToAppear(): void {
    this.loadCatalog();
  }

  private async loadCatalog(): Promise<void> {
    this.iapSupported = IapService.isSupported();
    if (!this.iapSupported) {
      return;
    }
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    this.loading = true;
    this.statusMsg = '';
    try {
      const catalog: IapCatalog = await IapService.queryProduct(ctx);
      this.catalog = catalog;
      if (!this.store.isPro && this.iapSupported) {
        const silentRestore = await IapService.restorePurchases(ctx);
        if (silentRestore.success) {
          await this.store.setPro(true);
          this.statusMsg = silentRestore.message;
          this.loading = false;
          return;
        }
      }
      if (!catalog.available && catalog.error) {
        this.statusMsg = catalog.error;
      }
    } catch (_e) {
      this.statusMsg = '商品信息加载失败，请重试';
    } finally {
      this.loading = false;
    }
  }

  private buyLabel(): string {
    if (this.busy) {
      return '处理中…';
    }
    if (this.store.isPro) {
      return '已解锁';
    }
    if (this.loading) {
      return '加载中…';
    }
    if (!this.iapSupported) {
      return '暂不可用';
    }
    return '立即解锁';
  }

  private priceText(): string {
    if (this.store.isPro) {
      return 'Pro 已解锁';
    }
    return this.catalog.fromStore ? this.catalog.product.priceText : '';
  }

  private buy(): void {
    if (this.busy || this.store.isPro || this.loading) {
      return;
    }
    if (!this.iapSupported) {
      this.statusMsg = '当前设备不支持应用内购买';
      return;
    }
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    this.busy = true;
    IapService.purchase(ctx).then((result) => {
      this.busy = false;
      this.statusMsg = result.message;
      if (result.success) {
        this.store.setPro(true).catch(() => {});
        toast(this.getUIContext(), result.message);
      } else if (result.alreadyOwned) {
        this.restore();
      }
    }).catch(() => {
      this.busy = false;
      this.statusMsg = '支付未完成，请稍后重试';
    });
  }

  private restore(): void {
    if (this.busy) {
      return;
    }
    if (!this.iapSupported) {
      return;
    }
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    this.busy = true;
    IapService.restorePurchases(ctx).then((result) => {
      this.busy = false;
      this.statusMsg = result.message;
      if (result.success) {
        this.store.setPro(true).catch(() => {});
        toast(this.getUIContext(), result.message);
      }
    }).catch(() => {
      this.busy = false;
      this.statusMsg = '恢复购买失败，请稍后重试';
    });
  }

  @Builder
  perkRow(perk: Perk) {
    Row({ space: 12 }) {
      SymbolGlyph(perk.symbol)
        .fontSize(20)
        .fontColor([this.store.palette.text])
      Text(perk.title)
        .fontSize(15)
        .fontColor($r('app.color.ink_primary'))
        .maxLines(2)
        .layoutWeight(1)
    }
    .width('100%')
    .constraintSize({ minHeight: 56 })
    .padding({ left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S12 })
    .alignItems(VerticalAlign.Center)
  }

  @Builder
  header() {
    Row() {
      BackButton({
        tint: $r('app.color.ink_primary'),
        bg: $r('app.color.bg_track'),
        onTap: () => {
          this.stack().pop();
        }
      })
      Blank()
      if (!this.store.isPro && this.iapSupported) {
        Button({ type: ButtonType.Normal, stateEffect: true }) {
          Text('恢复购买')
            .fontSize(14)
            .fontColor($r('app.color.accent_text'))
        }
        .height(44)
        .padding({ left: Layout.S12, right: Layout.S12 })
        .backgroundColor(Color.Transparent)
        .accessibilityText('恢复购买')
        .onClick(() => {
          this.restore();
        })
      }
    }
    .width('100%')
    .constraintSize({ maxWidth: Layout.readingMax(this.store.currentBreakpoint) })
    .height(56)
    .padding({ left: Layout.S12, right: Layout.S12 })
    .alignItems(VerticalAlign.Center)
  }

  @Builder
  heroCard() {
    Stack({ alignContent: Alignment.BottomStart }) {
      Column()
        .width('100%')
        .height('100%')
        .linearGradient({ angle: 150, colors: [['#B84318', 0], ['#9E3510', 0.58], ['#7D2709', 1]] })
      Column()
        .width(160)
        .height(160)
        .borderRadius(80)
        .backgroundColor('#14FFFFFF')
        .position({ x: '100%', y: 0 })
        .markAnchor({ x: 90, y: -48 })

      Row({ space: Layout.S12 }) {
        Image($r('app.media.app_icon'))
          .width(52)
          .height(52)
          .borderRadius(14)
          .draggable(false)
        Column({ space: 4 }) {
          Text(`${AppConstants.APP_NAME} Pro`)
            .fontSize(22)
            .fontWeight(FontWeight.Bold)
            .fontColor($r('app.color.cover_ink_light'))
            .maxLines(1)
          Text('一次买断 · 永久使用')
            .fontSize(12)
            .fontColor($r('app.color.cover_ink_light'))
            .maxLines(2)
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Start)
      }
      .width('100%')
      .padding(Layout.S16)
      .alignItems(VerticalAlign.Center)
    }
    .width('100%')
    .height(168)
    .borderRadius(Layout.R_CARD)
    .clip(true)
  }

  @Builder
  benefits() {
    Column({ space: Layout.S8 }) {
      Text('Pro 包含')
        .fontSize(13)
        .fontColor($r('app.color.ink_secondary'))
        .width('100%')
        .textAlign(TextAlign.Start)
        .padding({ left: Layout.S4 })
      GroupCard() {
        ForEach(PERKS, (perk: Perk, index: number) => {
          this.perkRow(perk)
          if (index < PERKS.length - 1) {
            RowDivider({ inset: 48 })
          }
        }, (perk: Perk) => perk.title)
      }
    }
    .width('100%')
  }

  @Builder
  ctaBar() {
    Row({ space: Layout.S12 }) {
      Column({ space: 2 }) {
        if (this.priceText() !== '') {
          Text(this.priceText())
            .fontSize(20)
            .fontWeight(FontWeight.Bold)
            .fontColor(this.store.isPro ? this.store.palette.text : $r('app.color.ink_primary'))
            .fontFeature('"tnum" on')
        }
        Text(this.store.isPro ? '永久可用' : '一次买断 · 永久使用')
          .fontSize(12)
          .fontColor($r('app.color.ink_secondary'))
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)

      Column() {
        PrimaryButton({
          label: this.buyLabel(),
          busy: this.busy,
          gold: true,
          isEnabled: !this.store.isPro && this.iapSupported && !this.loading,
          onTap: () => {
            this.buy();
          }
        })
      }
      .width(140)
    }
    .width('100%')
    .constraintSize({ maxWidth: Layout.readingMax(this.store.currentBreakpoint) })
    .padding({
      left: Layout.gutter(this.store.currentBreakpoint),
      right: Layout.gutter(this.store.currentBreakpoint),
      top: Layout.S12,
      bottom: Layout.S12 + this.store.safeBottomVp
    })
    .alignItems(VerticalAlign.Center)
    .backgroundColor($r('app.color.bg_primary'))
    .border({ width: { top: 0.6 }, color: $r('app.color.line') })
  }

  build() {
    NavDestination() {
      Column() {
        this.header()

        Scroll() {
          Column({ space: Layout.S24 }) {
            this.heroCard()
            this.benefits()
            if (this.iapSupported && !this.store.isPro && !this.catalog.available && !this.loading) {
              GhostButton({
                label: '重新加载商品',
                onTap: () => {
                  this.loadCatalog();
                }
              })
            }
            if (this.statusMsg !== '') {
              Text(this.statusMsg)
                .fontSize(12)
                .fontColor($r('app.color.ink_secondary'))
                .width('100%')
                .textAlign(TextAlign.Center)
                .maxLines(2)
            }
          }
          .width('100%')
          .constraintSize({ maxWidth: Layout.readingMax(this.store.currentBreakpoint) })
          .padding({
            left: Layout.gutter(this.store.currentBreakpoint),
            right: Layout.gutter(this.store.currentBreakpoint),
            top: Layout.S8,
            bottom: Layout.S24
          })
        }
        .width('100%')
        .layoutWeight(1)
        .align(Alignment.Top)
        .edgeEffect(EdgeEffect.Spring)
        .scrollBar(BarState.Off)

        this.ctaBar()
      }
      .width('100%')
      .height('100%')
      .alignItems(HorizontalAlign.Center)
      .backgroundColor($r('app.color.bg_primary'))
    }
    .hideTitleBar(true)
    .backgroundColor($r('app.color.bg_primary'))
    .onReady((ctx: NavDestinationContext) => {
      this.pathStack = ctx.pathStack;
    })
  }
}
