import { common } from '@kit.AbilityKit';
import { Layout } from '../common/Layout';
import { AppStore } from '../data/AppStore';
import { IapCatalog, IapService } from '../services/IapService';
import { GhostButton, PrimaryButton, toast } from '../components/Ui';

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
 * Pro 购买页（P8，统一模板）：顶部插画区 → 权益 → 免费 / Pro 对比 → 价格与按钮 → 恢复购买 → 脚注。
 * 价格只在从应用市场查到时才显示，避免把本地占位价当成真实售价。
 */
@ComponentV2
export struct ProStorePage {
  @Local store: AppStore = AppStore.getInstance();
  @Local catalog: IapCatalog = { product: IapService.localProduct(), fromStore: false };
  @Local busy: boolean = false;
  @Local statusMsg: string = '';
  private pathStack: NavPathStack | null = null;

  private stack(): NavPathStack {
    return this.pathStack ?? this.store.homeStack;
  }

  aboutToAppear(): void {
    if (!IapService.isSupported()) {
      return;
    }
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    IapService.queryProduct(ctx).then((catalog: IapCatalog) => {
      this.catalog = catalog;
    }).catch(() => {});
  }

  private buyLabel(): string {
    if (this.busy) {
      return '正在拉起华为支付…';
    }
    if (this.store.isPro) {
      return '已解锁';
    }
    if (!IapService.isSupported()) {
      return '当前设备不支持应用内购买';
    }
    if (this.catalog.fromStore) {
      return `${this.catalog.product.priceText} 立即解锁`;
    }
    return '立即解锁';
  }

  private priceLine(): string {
    if (this.store.isPro) {
      return 'Pro 已永久激活';
    }
    if (this.catalog.fromStore) {
      return `${this.catalog.product.priceText} 一次买断`;
    }
    return '一次买断 · 永久使用';
  }

  private buy(): void {
    if (this.busy || this.store.isPro || !IapService.isSupported()) {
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
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    this.busy = true;
    IapService.restorePurchases(ctx).then((result) => {
      this.busy = false;
      this.statusMsg = result.message;
      if (result.success) {
        this.store.setPro(true).catch(() => {});
      }
    }).catch(() => {
      this.busy = false;
      this.statusMsg = '恢复购买失败，请稍后重试';
    });
  }

  @Builder
  perkRow(perk: Perk) {
    Row({ space: 16 }) {
      Column() {
        SymbolGlyph(perk.symbol)
          .fontSize(24)
          .fontColor([this.store.palette.text])
      }
      .width(48)
      .height(48)
      .borderRadius(12)
      .backgroundColor($r('app.color.bg_track'))
      .justifyContent(FlexAlign.Center)

      Column({ space: 4 }) {
        Text(perk.title)
          .fontSize(15)
          .fontWeight(FontWeight.Medium)
          .fontColor($r('app.color.ink_primary'))
          .maxLines(2)
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
    }
    .width('100%')
    .padding({ left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S12 })
    .borderRadius(Layout.R_CONTROL)
    .backgroundColor($r('app.color.bg_card'))
  }

  @Builder
  hero() {
    Stack({ alignContent: Alignment.TopStart }) {
      Column()
        .width('100%')
        .height('100%')
        .linearGradient({ angle: 160, colors: [['#FFB38A', 0], ['#FF7A45', 0.6], ['#E05A2B', 1]] })
      Column()
        .width(150)
        .height(150)
        .borderRadius(75)
        .backgroundColor('#80FFD9A8')
        .position({ x: '100%', y: 0 })
        .markAnchor({ x: 100, y: -40 })
      Column({ space: 8 }) {
        Text('解锁时光倒数 Pro')
          .fontSize(26)
          .fontWeight(FontWeight.Bold)
          .fontColor($r('app.color.cover_ink_light'))
          .width('100%')
          .textAlign(TextAlign.Center)
        Text('一次买断 · 永久使用 · 无订阅')
          .fontSize(14)
          .fontColor($r('app.color.cover_ink_light'))
          .width('100%')
          .textAlign(TextAlign.Center)
      }
      .width('100%')
      .padding({ top: this.heroTop(), bottom: 24 })
    }
    .width('100%')
    // 高度必须写死：底色层用的是 100% 高，放进 Scroll 后会按视口撑满
    .height(this.heroTop() + 164)
  }

  /** 手机上整页沉浸到状态栏下，要多留一截；分栏时页面本身就从状态栏下面开始。 */
  private heroTop(): number {
    return Layout.useSidebar(this.store.currentBreakpoint) ? 38 : this.store.safeTopVp + 54;
  }

  build() {
    NavDestination() {
      // 外层 Stack 只负责把内容限宽并居中（宽屏），返回键跟着内容列走
      Stack({ alignContent: Alignment.Top }) {
        Stack({ alignContent: Alignment.TopStart }) {
          Column() {
            Scroll() {
              Column({ space: 16 }) {
                this.hero()

                Column({ space: 12 }) {
                  ForEach(PERKS, (perk: Perk) => {
                    this.perkRow(perk)
                  }, (perk: Perk) => perk.title)
                }
                .width('100%')

                if (this.statusMsg) {
                  Text(this.statusMsg)
                    .fontSize(13)
                    .fontColor($r('app.color.ink_secondary'))
                    .width('100%')
                    .padding(12)
                    .borderRadius(12)
                    .backgroundColor($r('app.color.bg_card'))
                    .textAlign(TextAlign.Center)
                }

                Column({ space: 4 }) {
                  if (this.catalog.fromStore && this.catalog.product.originalPriceText) {
                    Text(`原价 ${this.catalog.product.originalPriceText}`)
                      .fontSize(13)
                      .fontColor($r('app.color.ink_secondary'))
                      .decoration({ type: TextDecorationType.LineThrough })
                  }
                  Text(this.priceLine())
                    .fontSize(22)
                    .fontWeight(FontWeight.Bold)
                    .fontColor(this.store.palette.text)
                }
                .width('100%')
                .alignItems(HorizontalAlign.Center)

                Blank().height(24)
              }
              .width('100%')
              .padding({ left: 16, right: 16, bottom: 24 })
            }
            .width('100%')
            .layoutWeight(1)
            .align(Alignment.Top)
            .edgeEffect(EdgeEffect.Spring)
            .scrollBar(BarState.Off)

            Column({ space: 8 }) {
              PrimaryButton({
                label: this.buyLabel(),
                busy: this.busy,
                isEnabled: !this.store.isPro && IapService.isSupported(),
                gold: true,
                onTap: () => {
                  this.buy();
                }
              })
              GhostButton({
                label: '恢复购买',
                onTap: () => {
                  this.restore();
                }
              })
              Text('同一华为账号下手机 / 平板 / 电脑通用 · 通过华为应用内支付一次性买断 · 退款按华为应用市场规则')
                .fontSize(12)
                .lineHeight(18)
                .fontColor($r('app.color.ink_secondary'))
                .textAlign(TextAlign.Center)
                .width('100%')
            }
            .width('100%')
            .padding({ left: 16, right: 16, top: 12, bottom: 16 + this.store.safeBottomVp })
            .linearGradient({
              angle: 180,
              colors: [[$r('app.color.bg_primary_transparent'), 0], [$r('app.color.bg_primary'), 0.3]]
            })
          }
          .width('100%')
          .height('100%')
          .backgroundColor($r('app.color.bg_primary'))

          Button({ type: ButtonType.Circle }) {
            Image($r('app.media.ic_chevron_left'))
              .width(16)
              .height(16)
              .fillColor($r('app.color.cover_ink_light'))
              .draggable(false)
          }
          .width(44)
          .height(44)
          .backgroundColor('#59FFFFFF')
          .accessibilityText('返回')
          .margin({ left: 12, top: this.store.safeTopVp + 8 })
          .onClick(() => {
            this.stack().pop();
          })
        }
        .width('100%')
        .height('100%')
      }
      .width('100%')
      .height('100%')
      .constraintSize({ maxWidth: Layout.readingMax(this.store.currentBreakpoint) + 32 })
      .backgroundColor($r('app.color.bg_primary'))
    }
    .hideTitleBar(true)
    .backgroundColor($r('app.color.bg_primary'))
    .onReady((ctx: NavDestinationContext) => {
      this.pathStack = ctx.pathStack;
    })
  }
}
