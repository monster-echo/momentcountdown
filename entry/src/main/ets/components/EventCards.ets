import { deviceInfo } from '@kit.BasicServicesKit';
import { AppStore } from '../data/AppStore';
import { emptyEvent } from '../data/EventDatabase';
import { EventView } from '../common/Types';
import { Layout } from '../common/Layout';
import { computeView, todayLocal } from '../model/DateCalc';
import { COVER_INK_DARK, COVER_INK_LIGHT, COVER_INK_MUTED, coverInk } from './CoverPainter';
import { CoverSurface } from './CoverSurface';

/** @Param 必须有本地初值；父组件每次都会传入真正的 view。 */
export function defaultView(): EventView {
  return computeView(emptyEvent(), todayLocal(), 'day1', 'feb28');
}

/** 2in1 用右键，触屏用长按（设计规范 §3）。 */
export function menuResponseType(): ResponseType {
  return deviceInfo.deviceType === '2in1' ? ResponseType.RightClick : ResponseType.LongPress;
}

export function menuStyle(): ContextMenuOptions {
  const options: ContextMenuOptions = {
    backgroundColor: $r('app.color.bg_card'),
    borderRadius: 14,
    enableArrow: false
  };
  return options;
}

/** 列表行 / 置顶大卡 / 详情页共用的一组文案口径。 */
export class EventText {
  static inkOf(view: EventView): string {
    if (view.state === 'past') {
      return COVER_INK_MUTED;
    }
    return view.event.coverId === 'photo' ? COVER_INK_LIGHT : coverInk(view.event.coverId, false);
  }

  static isDarkInk(view: EventView): boolean {
    const ink: string = EventText.inkOf(view);
    return ink === COVER_INK_DARK || ink === COVER_INK_MUTED;
  }

  /** 大卡标题：距 考研 / 在一起 已经 / 国庆假期 · 进行中 */
  static heading(view: EventView): string {
    if (view.inSpan) {
      return `${view.event.title} · 进行中`;
    }
    if (view.event.direction === 'up') {
      return view.state === 'upPending' ? `距 ${view.event.title} 开始` : view.event.title;
    }
    return `距 ${view.event.title}`;
  }

  static unitOf(view: EventView): string {
    return view.state === 'today' ? '' : view.unitText;
  }

  /** 列表右侧小字 */
  static captionOf(view: EventView): string {
    if (view.inSpan && view.state === 'today') {
      return '今天结束';
    }
    if (view.state === 'today') {
      return '就是今天';
    }
    if (view.state === 'upPending') {
      return '还有 · 天';
    }
    return view.captionText;
  }

  /** 大卡/详情日期前的方向词，避免「13481 天」被当成倒数 */
  static directionLabel(view: EventView): string {
    if (view.inSpan) {
      return view.state === 'today' ? '今天结束' : '距结束';
    }
    if (view.state === 'today') {
      return '';
    }
    if (view.state === 'past') {
      return '已过';
    }
    return view.event.direction === 'up' ? '已经' : '还有';
  }

  /** 每年重复的角标：3 岁 / 第 2 年 / 每年 */
  static yearlyLabel(view: EventView, categoryId: string): string {
    if (view.event.repeat !== 'yearly') {
      return '';
    }
    if (view.occurrenceIndex > 0 && categoryId === 'bday') {
      return `${view.occurrenceIndex} 岁`;
    }
    if (view.occurrenceIndex > 0 && view.event.direction === 'up') {
      return `第 ${view.occurrenceIndex} 年`;
    }
    return '每年';
  }

  /** 非农历标签文字：每周 / 每月 */
  static repeatLabel(view: EventView): string {
    if (view.event.repeat === 'weekly') {
      return '每周';
    }
    if (view.event.repeat === 'monthly') {
      return '每月';
    }
    return '';
  }
}

/** 重复 / 年龄这类数据标签：只做次级文字，不再套色块。 */
@ComponentV2
export struct TagLabel {
  @Param text: string = '';

  build() {
    Text(this.text)
      .fontSize(12)
      .fontColor($r('app.color.ink_secondary'))
      .maxLines(1)
      .margin({ left: Layout.S8 })
  }
}

/** 封面 + 相册图：列表缩略、大卡、详情都用它铺底。 */
@ComponentV2
export struct EventCover {
  @Param view: EventView = defaultView();
  @Param muted: boolean = false;
  @Param tall: boolean = false;
  @Param legible: boolean = false;

  build() {
    CoverSurface({
      coverId: this.view.event.coverId,
      muted: this.muted,
      tall: this.tall,
      legible: this.legible,
      photoPath: this.view.event.coverId === 'photo' ? this.view.event.customBgPath : ''
    })
  }
}

/**
 * 置顶大卡：封面满铺 + 标题 + 64fp 大数字 + 日期。
 * 轻触进详情，长按 / 右键弹更多操作菜单（菜单内容由调用方传入）。
 */
@ComponentV2
export struct HeroCard {
  @Param view: EventView = defaultView();
  @Param pinnedCount: number = 1;
  @Local store: AppStore = AppStore.getInstance();
  @BuilderParam menuContent: () => void = this.emptyMenu;
  @Event onOpen: () => void = () => {};

  @Builder
  emptyMenu() {
  }

  build() {
    Stack({ alignContent: Alignment.TopStart }) {
      EventCover({ view: this.view, muted: this.view.state === 'past', legible: true })

      Column({ space: 4 }) {
        Text(EventText.heading(this.view))
          .fontSize(17)
          .fontWeight(FontWeight.Bold)
          .fontColor(EventText.inkOf(this.view))
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .width('100%')

        Row({ space: 4 }) {
          Text(this.view.state === 'today' ? '今天' : `${this.view.days}`)
            .fontSize(this.view.state === 'today' ? 56 : 64)
            .fontWeight(900)
            .fontColor(EventText.inkOf(this.view))
            .fontFeature('"tnum" on')
            .maxLines(1)
            .minFontSize(36)
            .maxFontSize(64)
          if (EventText.unitOf(this.view) !== '') {
            Text(EventText.unitOf(this.view))
              .fontSize(18)
              .fontWeight(FontWeight.Medium)
              .fontColor(EventText.inkOf(this.view))
              .margin({ bottom: 12 })
          }
        }
        .alignItems(VerticalAlign.Bottom)

        if (this.view.inSpan) {
          Column({ space: Layout.S4 }) {
            Text(this.view.spanStatusText)
              .fontSize(12)
              .fontWeight(FontWeight.Medium)
              .fontColor(EventText.inkOf(this.view))
              .fontFeature('"tnum" on')
              .maxLines(1)
              .textOverflow({ overflow: TextOverflow.Ellipsis })
              .width('100%')
            Progress({ value: this.view.spanProgressPercent, total: 100, type: ProgressType.Linear })
              .color(EventText.inkOf(this.view))
              .backgroundColor(EventText.isDarkInk(this.view) ? '#26000000' : '#40FFFFFF')
              .height(4)
              .borderRadius(2)
              .width('100%')
          }
          .width('100%')
        } else {
          Text(`${EventText.directionLabel(this.view) !== '' ? EventText.directionLabel(this.view) + ' · ' : ''}${this.view.dateText}`)
            .fontSize(13)
            .fontColor(EventText.inkOf(this.view))
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Ellipsis })
            .width('100%')
        }
      }
      .width('100%')
      .height('100%')
      .padding(Layout.S24)
      .alignItems(HorizontalAlign.Start)
      .justifyContent(FlexAlign.SpaceBetween)

    }
    .width('100%')
    .height(208)
    .borderRadius(Layout.R_CARD)
    .clip(true)
    .onClick(() => {
      this.onOpen();
    })
  }
}

/**
 * 列表行（高 96）：左侧封面缩略 + 标题与日期；右侧 32fp 数字与说明。
 * 已过期：灰阶封面 + 次级色文字（不用整体透明度）；当天：强调色「今天」。
 */
@ComponentV2
export struct EventRow {
  @Param view: EventView = defaultView();
  @Param categoryId: string = '';
  @Param highlight: boolean = false;
  @Param selectable: boolean = false;
  @Param selected: boolean = false;
  @BuilderParam menuContent: () => void = this.emptyMenu;
  @Event onOpen: () => void = () => {};

  @Builder
  emptyMenu() {
  }

  build() {
    Row({ space: Layout.S12 }) {
      if (this.selectable) {
        SymbolGlyph(this.selected ? $r('sys.symbol.checkmark_circle_fill') : $r('sys.symbol.circle'))
          .fontSize(22)
          .fontColor([this.selected ? $r('app.color.accent_text') : $r('app.color.ink_secondary')])
      }
      Stack() {
        EventCover({ view: this.view, muted: this.view.state === 'past' })
      }
      .width(72)
      .height(72)
      .borderRadius(Layout.R_CONTROL)
      .clip(true)

      Column({ space: Layout.S8 }) {
        Row() {
          Text(this.view.event.title)
            .fontSize(16)
            .fontWeight(FontWeight.Medium)
            .fontColor(this.view.state === 'past' ? $r('app.color.ink_secondary') : $r('app.color.ink_primary'))
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Ellipsis })
            .layoutWeight(1)
          if (EventText.yearlyLabel(this.view, this.categoryId) !== '') {
            TagLabel({ text: EventText.yearlyLabel(this.view, this.categoryId) })
          } else if (EventText.repeatLabel(this.view) !== '') {
            TagLabel({ text: EventText.repeatLabel(this.view) })
          }
          if (this.view.event.checklist && this.view.event.checklist.length > 0) {
            SymbolGlyph($r('sys.symbol.list_bullet'))
              .fontSize(12)
              .fontColor([$r('app.color.ink_secondary')])
              .margin({ left: Layout.S8 })
              .accessibilityText('包含准备清单')
          }
          if (this.view.event.isLunar) {
            SymbolGlyph($r('sys.symbol.moon'))
              .fontSize(12)
              .fontColor([$r('app.color.ink_secondary')])
              .margin({ left: Layout.S8 })
              .accessibilityText('农历')
          }
        }
        .width('100%')
        .alignItems(VerticalAlign.Center)

        if (this.view.inSpan) {
          Column({ space: Layout.S4 }) {
            Text(this.view.spanStatusText)
              .fontSize(12)
              .fontWeight(FontWeight.Medium)
              .fontColor($r('app.color.accent_text'))
              .fontFeature('"tnum" on')
              .maxLines(1)
              .textOverflow({ overflow: TextOverflow.Ellipsis })
              .width('100%')
            Progress({ value: this.view.spanProgressPercent, total: 100, type: ProgressType.Linear })
              .color($r('app.color.accent_solid'))
              .backgroundColor($r('app.color.bg_track'))
              .height(4)
              .borderRadius(2)
              .width('100%')
          }
          .width('100%')
        } else {
          Text(this.view.dateText)
            .fontSize(12)
            .fontColor($r('app.color.ink_secondary'))
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Ellipsis })
            .width('100%')
        }
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)

      Column({ space: 4 }) {
        Row({ space: 4 }) {
          Text(this.view.state === 'today' ? '今天' : `${this.view.days}`)
            .fontSize(this.view.state === 'today' ? 22 : 32)
            .fontWeight(FontWeight.Bold)
            .fontColor(this.view.state === 'past'
              ? $r('app.color.ink_secondary')
              : (this.view.state === 'today' ? $r('app.color.accent_text') : $r('app.color.ink_primary')))
            .fontFeature('"tnum" on')
            .maxLines(1)
            .minFontSize(20)
            .maxFontSize(32)
          if (this.view.state !== 'today') {
            Text('天')
              .fontSize(12)
              .fontColor($r('app.color.ink_secondary'))
              .margin({ bottom: 8 })
          }
        }
        .alignItems(VerticalAlign.Bottom)

        Text(EventText.captionOf(this.view).replace(' · 天', ''))
          .fontSize(12)
          .fontColor($r('app.color.ink_secondary'))
          .maxLines(1)
      }
      .alignItems(HorizontalAlign.End)
      .padding({ right: Layout.S4 })
    }
    .width('100%')
    .padding(Layout.S12)
    .borderRadius(Layout.R_CARD)
    .backgroundColor($r('app.color.bg_card'))
    .shadow(this.highlight
      ? { radius: 20, color: '#40FF7A45', offsetX: 0, offsetY: 0 }
      : { radius: 2, color: '#0D000000', offsetX: 0, offsetY: 1 })
    .onClick(() => {
      this.onOpen();
    })
  }
}
