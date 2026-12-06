import { CardBinding, EventView } from '../common/Types';
import { AppConstants } from '../common/Constants';
import { AppStore } from '../data/AppStore';
import { CardService, CardPayload } from '../services/CardService';
import { defaultView } from './EventCards';
import { PrimaryButton } from './Ui';
import { CardFace4x2 } from '../widget/CardFaces';
import { Layout } from '../common/Layout';

/**
 * 「加到桌面」引导（P9）：三步说明 + 当前日子在三种尺寸卡片上的实时预览。
 * 以半屏 Sheet 呈现；首次保存后自动弹一次，详情页的「加到桌面」也会打开。
 */
@ComponentV2
export struct WidgetGuideSheet {
  @Param view: EventView = defaultView();
  /** 首次保存后自动弹出时显示「不再提示」 */
  @Param showDismissOption: boolean = false;
  /** 放进 BottomSheet 时关掉自带内边距，由外层面板统一留白 */
  @Param embedded: boolean = false;
  @Local store: AppStore = AppStore.getInstance();
  @Local dontRemind: boolean = false;
  @Local demoIn: boolean = false;
  @Event onDone: (dontRemind: boolean) => void = () => {};
  private demoTimer: number = -1;

  aboutToAppear(): void {
    this.playDemo();
  }

  aboutToDisappear(): void {
    if (this.demoTimer >= 0) {
      clearInterval(this.demoTimer);
      this.demoTimer = -1;
    }
  }

  private playDemo(): void {
    setTimeout(() => {
      this.demoIn = true;
    }, 240);
    this.demoTimer = setInterval(() => {
      this.demoIn = false;
      setTimeout(() => {
        this.demoIn = true;
      }, 900);
    }, 4200);
  }

  private payloadFor(dimension: number): CardPayload {
    const binding: CardBinding = {
      formId: '',
      formName: dimension === 1 ? AppConstants.FORM_NAME_1X2
        : (dimension === 3 ? AppConstants.FORM_NAME_2X4 : AppConstants.FORM_NAME_2X2),
      dimension: dimension,
      primaryEventId: this.view.event.id,
      secondaryEventId: '',
      skinId: '',
      updatedAt: Date.now()
    };
    return CardService.buildPayload(binding, binding.formName, dimension, this.store.events, this.store.settings, this.store.today);
  }

  /** 桌面模拟：壁纸 + 应用图标 + 卡片滑入，循环演示「放到桌面」这件事本身。 */
  @Builder
  desktopDemo() {
    Stack({ alignContent: Alignment.Bottom }) {
      Column()
        .width('100%')
        .height('100%')
        .linearGradient({ angle: 160, colors: [['#EFE3D3', 0], ['#E2D2BD', 1]] })

      Row({ space: 12 }) {
        Image($r('app.media.app_icon'))
          .width(30)
          .height(30)
          .borderRadius(8)
          .draggable(false)
        Column() {
          SymbolGlyph($r('sys.symbol.calendar'))
            .fontSize(14)
            .fontColor(['#66FFFFFF'])
        }
        .width(30)
        .height(30)
        .borderRadius(8)
        .backgroundColor('#C9B69C')
        .justifyContent(FlexAlign.Center)
        Column() {
          SymbolGlyph($r('sys.symbol.picture'))
            .fontSize(14)
            .fontColor(['#66FFFFFF'])
        }
        .width(30)
        .height(30)
        .borderRadius(8)
        .backgroundColor('#DCCBB4')
        .justifyContent(FlexAlign.Center)
      }
      .position({ x: 16, y: 16 })

      Column() {
        CardFace4x2({
          hasData: this.payloadFor(3).hasData, title: this.payloadFor(3).title, caption: this.payloadFor(3).caption,
          numberText: this.payloadFor(3).numberText, unitText: this.payloadFor(3).unitText,
          dateText: this.payloadFor(3).dateText, subText: this.payloadFor(3).subText, coverId: this.payloadFor(3).coverId,
          muted: this.payloadFor(3).muted, eventId: '', hasSecond: this.payloadFor(3).hasSecond,
          caption2: this.payloadFor(3).caption2, title2: this.payloadFor(3).title2,
          number2: this.payloadFor(3).number2, unit2: this.payloadFor(3).unit2,
          date2: this.payloadFor(3).date2, sub2: this.payloadFor(3).sub2, eventId2: '', muted2: this.payloadFor(3).muted2,
          skinKind: this.payloadFor(3).skinKind, skinCoverId: this.payloadFor(3).skinCoverId,
          skinColorA: this.payloadFor(3).skinColorA, skinColorB: this.payloadFor(3).skinColorB,
          skinInk: this.payloadFor(3).skinInk, interactive: false
        })
          .width('100%')
          .constraintSize({ maxWidth: 300 })
          .aspectRatio(2)
      }
      .padding({ bottom: 16 })
      .opacity(this.demoIn ? 1 : 0)
      .translate({ y: this.demoIn ? 0 : 20 })
      .animation({ duration: 520, curve: Curve.Friction })
    }
    .width('100%')
    .height(216)
    .borderRadius(Layout.R_CARD)
    .clip(true)
  }

  build() {
    Column({ space: Layout.S24 }) {
      this.desktopDemo()

      Text('双指捏合桌面，添加服务卡片')
        .fontSize(13)
        .fontColor($r('app.color.ink_secondary'))
        .width('100%')
        .textAlign(TextAlign.Center)

      if (this.showDismissOption) {
        Row({ space: 8 }) {
          Checkbox({ name: 'dontRemind' })
            .select(this.dontRemind)
            .selectedColor(this.store.palette.accent)
            .shape(CheckBoxShape.ROUNDED_SQUARE)
            .width(18)
            .height(18)
            .onChange((value: boolean) => {
              this.dontRemind = value;
            })
          Text('不再提示')
            .fontSize(14)
            .fontColor($r('app.color.ink_secondary'))
        }
        .onClick(() => {
          this.dontRemind = !this.dontRemind;
        })
      }

      PrimaryButton({
        label: '我知道了',
        onTap: () => {
          this.onDone(this.dontRemind);
        }
      })
    }
    .width('100%')
    .padding(this.embedded ? { left: 0, right: 0, top: 0, bottom: 0 } : { left: Layout.S24, right: Layout.S24, top: Layout.S8, bottom: Layout.S32 })
    .alignItems(HorizontalAlign.Center)
  }
}
