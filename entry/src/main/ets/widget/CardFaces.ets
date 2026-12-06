import { CoverSurface } from '../components/CoverSurface';
import { Layout } from '../common/Layout';

/**
 * 桌面卡片的三种外观。写成 V1 自定义组件，页面里只做两件事：
 * 把 FormBindingData 注入的 @LocalStorageProp 逐个传进来，以及把点击交还给 postCardAction。
 * App 内的「加到桌面」引导页和卡片编辑页也直接复用这三个组件做实时预览（interactive=false）。
 */

function openEvent(component: Object, eventId: string, interactive: boolean): void {
  if (!interactive) {
    return;
  }
  postCardAction(component, {
    action: 'router',
    abilityName: 'EntryAbility',
    params: {
      menuCode: 'event',
      eventId: eventId
    }
  });
}

function sendEvent(component: Object, op: string, interactive: boolean): void {
  if (!interactive) {
    return;
  }
  postCardAction(component, {
    action: 'message',
    params: {
      op: op
    }
  });
}

/** 位数越多字号越小：桌面卡片宽度有限，5–6 位数不能按 3 位数的字号画。 */
function digitsFont(text: string, base: number): number {
  const n: number = text.length;
  if (n >= 6) {
    return Math.round(base * 0.52);
  }
  if (n >= 5) {
    return Math.round(base * 0.68);
  }
  if (n >= 4) {
    return Math.round(base * 0.84);
  }
  return base;
}

function isDarkInkHex(ink: string): boolean {
  return ink === '#3A2A1E' || ink === '#2B231D';
}

/** 1×2 分类数字令牌：浅色/深色各自配置，保证白底与深底对比度均 ≥ 4.6:1。 */
export function categoryColorResource(categoryId: string): Resource {
  if (categoryId === 'exam') {
    return $r('app.color.cat_exam');
  }
  if (categoryId === 'love') {
    return $r('app.color.cat_love');
  }
  if (categoryId === 'bday') {
    return $r('app.color.cat_bday');
  }
  if (categoryId === 'fest') {
    return $r('app.color.cat_fest');
  }
  if (categoryId === 'work') {
    return $r('app.color.cat_work');
  }
  if (categoryId === 'trip') {
    return $r('app.color.cat_trip');
  }
  if (categoryId === 'goal') {
    return $r('app.color.cat_goal');
  }
  return $r('app.color.cat_life');
}

/** 1×2：极简一行——分类 emoji、标题、彩色数字。 */
@Component
export struct CardFace1x2 {
  @Prop hasData: boolean = false;
  @Prop title: string = '';
  @Prop numberText: string = '';
  @Prop unitText: string = '';
  @Prop emoji: string = '';
  @Prop categoryId: string = 'exam';
  @Prop accentHex: string = '#3651D4';
  @Prop eventId: string = '';
  @Prop interactive: boolean = true;

  build() {
    Row({ space: 8 }) {
      if (this.emoji !== '' && this.hasData) {
        Text(this.emoji)
          .fontSize(16)
          .maxLines(1)
      }
      Text(this.hasData ? this.title : '还没有日子')
        .fontSize(14)
        .fontWeight(FontWeight.Medium)
        .fontColor($r('app.color.card_ink'))
        .maxLines(1)
        .textOverflow({ overflow: TextOverflow.Ellipsis })
        .layoutWeight(1)
      if (this.hasData) {
        Text(this.numberText)
          .fontSize(digitsFont(this.numberText, 24))
          .fontWeight(900)
          .fontColor(categoryColorResource(this.categoryId))
          .fontFeature('"tnum" on')
          .maxLines(1)
        if (this.unitText !== '' && this.numberText !== '今天') {
          Text(this.unitText)
            .fontSize(12)
            .fontColor($r('app.color.card_sub'))
            .maxLines(1)
        }
      }
    }
    .width('100%')
    .height('100%')
    .padding({ left: 12, right: 12 })
    .alignItems(VerticalAlign.Center)
    .backgroundColor($r('app.color.card_bg'))
    .borderRadius(16)
    .onClick(() => {
      openEvent(this, this.eventId, this.interactive);
    })
  }
}

/** 卡片 ⇄ 按钮：换下一个日子。 */
@Component
export struct CardSwitchButton {
  @Prop ink: string = '#FFFFFF';
  @Prop op: string = 'next';
  @Prop interactive: boolean = true;

  build() {
    Row() {
      Image($r('app.media.ic_switch'))
        .width(14)
        .height(14)
        .fillColor(this.ink)
        .draggable(false)
    }
    .width(28)
    .height(28)
    .borderRadius(12)
    .justifyContent(FlexAlign.Center)
    .backgroundColor(isDarkInkHex(this.ink) ? '#14000000' : '#2EFFFFFF')
    .onClick(() => {
      sendEvent(this, this.op, this.interactive);
    })
  }
}

/** 2×2：封面满铺 + 标题 + 大数字 + 日期，右下角 ⇄。 */
@Component
export struct CardFace2x2 {
  @Prop hasData: boolean = false;
  @Prop title: string = '';
  @Prop caption: string = '';
  @Prop numberText: string = '';
  @Prop unitText: string = '';
  @Prop dateText: string = '';
  @Prop subText: string = '';
  @Prop coverId: string = 'b_exam_night';
  @Prop muted: boolean = false;
  @Prop eventId: string = '';
  @Prop skinKind: string = 'cover';
  @Prop skinCoverId: string = '';
  @Prop skinColorA: string = '#FFFFFF';
  @Prop skinColorB: string = '#FFFFFF';
  @Prop skinInk: string = '#FFFFFF';
  @Prop interactive: boolean = true;

  build() {
    Stack({ alignContent: Alignment.TopStart }) {
      if (this.skinKind === 'cover') {
        CoverSurface({
          coverId: this.skinCoverId !== '' ? this.skinCoverId : this.coverId,
          muted: this.muted && this.skinCoverId === '',
          legible: true
        })
      } else {
        Column()
          .width('100%')
          .height('100%')
          .linearGradient({
            angle: 135,
            colors: [[this.skinColorA, 0], [this.skinColorB, 1]]
          })
      }

      Column({ space: 4 }) {
        Text(this.caption !== '' && this.hasData ? `${this.caption} ${this.title}` : this.title)
          .fontSize(13)
          .fontWeight(FontWeight.Bold)
          .fontColor(this.skinInk)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .width('100%')
        Row({ space: 4 }) {
          Text(this.numberText)
            .fontSize(digitsFont(this.numberText, 44))
            .fontWeight(900)
            .fontColor(this.skinInk)
            .fontFeature('"tnum" on')
            .maxLines(1)
          if (this.unitText !== '' && this.numberText !== '今天') {
            Text(this.unitText)
              .fontSize(14)
              .fontWeight(FontWeight.Bold)
              .fontColor(this.skinInk)
              .maxLines(1)
              .margin({ bottom: 8 })
          }
        }
        .alignItems(VerticalAlign.Bottom)
        Text(this.subText !== '' ? this.subText : this.dateText)
          .fontSize(12)
          .fontColor(this.skinInk)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .width('100%')
      }
      .width('100%')
      .height('100%')
      .padding(12)
      .alignItems(HorizontalAlign.Start)
      .justifyContent(FlexAlign.SpaceBetween)

      CardSwitchButton({ ink: this.skinInk, op: 'next', interactive: this.interactive })
        .position({ x: '100%', y: '100%' })
        .markAnchor({ x: 40, y: 40 })
    }
    .width('100%')
    .height('100%')
    .borderRadius(24)
    .clip(true)
    .onClick(() => {
      openEvent(this, this.eventId, this.interactive);
    })
  }
}

/**
 * 2×4：左主右副两个日子，共用一套皮肤；只有一个日子时退化成单事件横幅。
 */
@Component
export struct CardFace4x2 {
  @Prop hasData: boolean = false;
  @Prop title: string = '';
  @Prop caption: string = '';
  @Prop numberText: string = '';
  @Prop unitText: string = '';
  @Prop dateText: string = '';
  @Prop subText: string = '';
  @Prop coverId: string = 'b_exam_night';
  @Prop muted: boolean = false;
  @Prop eventId: string = '';
  @Prop hasSecond: boolean = false;
  @Prop caption2: string = '';
  @Prop title2: string = '';
  @Prop number2: string = '';
  @Prop unit2: string = '';
  @Prop date2: string = '';
  @Prop sub2: string = '';
  @Prop eventId2: string = '';
  @Prop muted2: boolean = false;
  @Prop skinKind: string = 'cover';
  @Prop skinCoverId: string = '';
  @Prop skinColorA: string = '#FFFFFF';
  @Prop skinColorB: string = '#FFFFFF';
  @Prop skinInk: string = '#FFFFFF';
  @Prop interactive: boolean = true;

  private secondHeading(): string {
    if (this.caption2 !== '') {
      return `${this.caption2} ${this.title2}`;
    }
    return this.title2;
  }

  private secondUnit(): string {
    if (this.number2 === '今天') {
      return '';
    }
    return this.unit2 !== '' ? this.unit2 : '天';
  }

  @Builder
  eventBlock(title: string, numberText: string, unitText: string, subText: string, op: string) {
    Stack({ alignContent: Alignment.TopStart }) {
      Column({ space: 4 }) {
        Text(title)
          .fontSize(14)
          .fontWeight(FontWeight.Medium)
          .fontColor(this.skinInk)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .width('100%')
          .padding({ right: this.interactive ? 32 : 0 })
        Row({ space: 4 }) {
          Text(numberText)
            .fontSize(digitsFont(numberText, 40))
            .fontWeight(900)
            .fontColor(this.skinInk)
            .fontFeature('"tnum" on')
            .maxLines(1)
          if (unitText !== '' && numberText !== '今天') {
            Text(unitText)
              .fontSize(13)
              .fontWeight(FontWeight.Medium)
              .fontColor(this.skinInk)
              .maxLines(1)
              .margin({ bottom: 8 })
          }
        }
        .alignItems(VerticalAlign.Bottom)
        Text(subText)
          .fontSize(12)
          .fontColor(this.skinInk)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .width('100%')
      }
      .width('100%')
      .height('100%')
      .alignItems(HorizontalAlign.Start)
      .justifyContent(FlexAlign.SpaceBetween)

      if (this.interactive) {
        CardSwitchButton({ ink: this.skinInk, op: op, interactive: this.interactive })
          .position({ x: '100%', y: 0 })
          .markAnchor({ x: 32, y: 16 })
      }
    }
    .width('100%')
    .height('100%')
  }

  build() {
    Stack() {
      if (this.skinKind === 'cover') {
        CoverSurface({
          coverId: this.skinCoverId !== '' ? this.skinCoverId : this.coverId,
          muted: this.muted && this.skinCoverId === '',
          legible: true
        })
      } else {
        Column()
          .width('100%')
          .height('100%')
          .linearGradient({
            angle: 135,
            colors: [[this.skinColorA, 0], [this.skinColorB, 1]]
          })
      }

      Row() {
        Column() {
          this.eventBlock(this.caption !== '' && this.hasData ? `${this.caption} ${this.title}` : this.title,
            this.numberText, this.unitText, this.dateText, 'next')
        }
        .layoutWeight(1)
        .height('100%')
        .padding({ left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S12 })
        .onClick(() => {
          openEvent(this, this.eventId, this.interactive);
        })

        if (this.hasSecond) {
          Divider()
            .vertical(true)
            .height('56%')
            .color(isDarkInkHex(this.skinInk) ? '#26000000' : '#40FFFFFF')
            .margin({ left: 4, right: 4 })

          Column() {
            this.eventBlock(this.secondHeading(), this.number2, this.secondUnit(), this.date2, 'next2')
          }
          .layoutWeight(1)
          .height('100%')
          .padding({ left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S12 })
          .onClick(() => {
            openEvent(this, this.eventId2, this.interactive);
          })
        }
      }
      .width('100%')
      .height('100%')
    }
    .width('100%')
    .height('100%')
    .borderRadius(24)
    .clip(true)
  }
}
