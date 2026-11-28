import { ProBadge } from './Ui';

/**
 * 首启隐私同意弹窗（审核要求：政策全文可点击查看，同意按钮独立且默认不勾选）。
 * 本应用不采集任何信息，所以文案用大白话讲清楚「数据在哪、什么时候联网」。
 */
@ComponentV2
export struct PrivacyDialog {
  @Event onAccept: () => void = () => {};
  @Event onDecline: () => void = () => {};
  @Event onOpenDoc: (docType: string) => void = () => {};

  @Builder
  point(text: string) {
    Row({ space: 8 }) {
      SymbolGlyph($r('sys.symbol.checkmark_circle'))
        .fontSize(16)
        .fontColor([$r('app.color.accent_text')])
      Text(text)
        .fontSize(13)
        .lineHeight(20)
        .fontColor($r('app.color.ink_secondary'))
        .layoutWeight(1)
    }
    .width('100%')
    .alignItems(VerticalAlign.Top)
  }

  build() {
    Stack() {
      Column()
        .width('100%')
        .height('100%')
        .backgroundColor($r('app.color.scrim'))

      Column({ space: 12 }) {
        Image($r('app.media.app_icon'))
          .width(64)
          .height(64)
          .borderRadius(16)
          .draggable(false)

        Column({ space: 4 }) {
          Text('欢迎使用时光倒数')
            .fontSize(20)
            .fontWeight(FontWeight.Bold)
            .fontColor($r('app.color.ink_primary'))
          Row({ space: 4 }) {
            Text('记下重要的日子，一眼看到还剩多少天')
              .fontSize(13)
              .fontColor($r('app.color.ink_secondary'))
            ProBadge({ label: '无广告' })
          }
        }
        .alignItems(HorizontalAlign.Start)

        Column({ space: 8 }) {
          this.point('不需要账号，所有日子只保存在你的手机里')
          this.point('网络只在购买或恢复 Pro 时由华为应用内支付使用')
          this.point('提醒通过系统通知发送，只在你开启时才会弹出')
        }
        .width('100%')
        .padding(12)
        .borderRadius(12)
        .backgroundColor($r('app.color.bg_track'))
        .alignItems(HorizontalAlign.Start)

        Text() {
          Span('点击阅读并同意 ')
          Span('《用户协议》')
            .fontColor($r('app.color.accent_text'))
            .onClick(() => {
              this.onOpenDoc('agreement');
            })
          Span(' 与 ')
          Span('《隐私政策》')
            .fontColor($r('app.color.accent_text'))
            .onClick(() => {
              this.onOpenDoc('privacy');
            })
        }
        .fontSize(13)
        .lineHeight(20)
        .fontColor($r('app.color.ink_secondary'))

        Row({ space: 12 }) {
          Button('暂不使用')
            .layoutWeight(1)
            .height(46)
            .fontSize(15)
            .fontColor($r('app.color.ink_secondary'))
            .backgroundColor($r('app.color.bg_track'))
            .borderRadius(12)
            .onClick(() => {
              this.onDecline();
            })

          Button('同意并继续')
            .layoutWeight(1.3)
            .height(46)
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .fontColor($r('app.color.on_accent'))
            .backgroundColor($r('app.color.accent_strong'))
            .borderRadius(12)
            .onClick(() => {
              this.onAccept();
            })
        }
        .width('100%')
        .margin({ top: 4 })
      }
      .width('90%')
      .constraintSize({ maxWidth: 440 })
      .padding(24)
      .borderRadius(24)
      .backgroundColor($r('app.color.bg_card'))
      .alignItems(HorizontalAlign.Start)
    }
    .width('100%')
    .height('100%')
  }
}
