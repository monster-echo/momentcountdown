import { util } from '@kit.ArkTS';
import { AppConstants } from '../common/Constants';
import { LegalBlock, navTitleFor, parseLegalMarkdown } from '../common/LegalMarkdown';
import { Layout } from '../common/Layout';
import { AppStore } from '../data/AppStore';
import { BackButton } from '../components/Ui';

/** 《隐私政策》/《用户服务协议》全文页。正文随包内置（rawfile/legal），不联网。 */
@ComponentV2
export struct LegalDocPage {
  @Param docType: 'privacy' | 'agreement' = 'privacy';
  @Local store: AppStore = AppStore.getInstance();
  @Local blocks: LegalBlock[] = [];
  private pathStack: NavPathStack | null = null;

  /** 自己所在的导航栈：从「我的」或首启弹窗进来都能正确返回。 */
  private stack(): NavPathStack {
    return this.pathStack ?? this.store.meStack;
  }

  aboutToAppear(): void {
    const name: string = this.docType === 'agreement' ? 'legal/terms.md' : 'legal/privacy.md';
    try {
      const ctx = this.getUIContext().getHostContext();
      const raw = ctx ? ctx.resourceManager.getRawFileContentSync(name) : new Uint8Array(0);
      const text: string = util.TextDecoder.create('utf-8').decodeToString(raw);
      this.blocks = parseLegalMarkdown(text);
    } catch (_e) {
      this.blocks = [{ kind: 'p', text: '协议文本缺失，请更新到最新版本。' }];
    }
  }

  @Builder
  blockRow(block: LegalBlock) {
    if (block.kind === 'h2') {
      Text(block.text)
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor($r('app.color.ink_primary'))
        .width('100%')
        .margin({ top: 16, bottom: 4 })
    } else if (block.kind === 'h3') {
      Text(block.text)
        .fontSize(14)
        .fontWeight(FontWeight.Medium)
        .fontColor($r('app.color.ink_primary'))
        .width('100%')
        .margin({ top: 12, bottom: 4 })
    } else if (block.kind === 'li') {
      Row({ space: 8 }) {
        Text('•')
          .fontSize(14)
          .lineHeight(23)
          .fontColor($r('app.color.ink_secondary'))
        Text(block.text)
          .fontSize(14)
          .lineHeight(23)
          .fontColor($r('app.color.ink_secondary'))
          .layoutWeight(1)
      }
      .width('100%')
      .alignItems(VerticalAlign.Top)
      .padding({ top: 4, bottom: 4 })
    } else if (block.kind === 'gap') {
      Blank().height(10)
    } else {
      Text(block.text)
        .fontSize(14)
        .lineHeight(23)
        .fontColor($r('app.color.ink_secondary'))
        .width('100%')
    }
  }

  build() {
    NavDestination() {
      Column() {
        Row({ space: 8 }) {
          BackButton({ onTap: () => this.stack().pop() })
          Blank()
          Text(navTitleFor(this.docType))
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor($r('app.color.ink_primary'))
          Blank()
          Column().width(44).height(44)
        }
        .width('100%')
        .constraintSize({ maxWidth: Layout.readingMax(this.store.currentBreakpoint) + 32 })
        .padding({ left: 12, right: 8, top: 8, bottom: 8 })

        Scroll() {
          Column({ space: 4 }) {
            ForEach(this.blocks, (block: LegalBlock, index: number) => {
              this.blockRow(block)
            }, (block: LegalBlock, index: number) => `${index}_${block.kind}`)
            Text(`运营者：${AppConstants.OPERATOR} · 联系邮箱：${AppConstants.SUPPORT_EMAIL}`)
              .fontSize(12)
              .fontColor($r('app.color.ink_secondary'))
              .width('100%')
              .margin({ top: 24 })
            Blank().height(40)
          }
          .width('100%')
          .constraintSize({ maxWidth: Layout.readingMax(this.store.currentBreakpoint) })
          .alignItems(HorizontalAlign.Start)
          .padding({ left: 16, right: 16, top: 12 })
        }
        .width('100%')
        .layoutWeight(1)
        // 宽屏（平板分栏 / 2in1）内容限宽后居中
        .align(Layout.useSidebar(this.store.currentBreakpoint) ? Alignment.Top : Alignment.TopStart)
        .edgeEffect(EdgeEffect.Spring)
        .scrollBar(BarState.Off)
      }
      .width('100%')
      .height('100%')
      .backgroundColor($r('app.color.bg_primary'))
    }
    .hideTitleBar(true)
    .onReady((ctx: NavDestinationContext) => {
      this.pathStack = ctx.pathStack;
    })
    .backgroundColor($r('app.color.bg_primary'))
  }
}
