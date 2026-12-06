import { LengthMetrics } from '@kit.ArkUI';
import { common } from '@kit.AbilityKit';
import { AppSettings, CardBinding, CountdownEvent } from '../common/Types';
import { AppConstants } from '../common/Constants';
import { Layout } from '../common/Layout';
import { ThemeManager } from '../common/ThemeManager';
import { AppStore } from '../data/AppStore';
import { defaultSettings, EventDatabase } from '../data/EventDatabase';
import { CARD_SKINS, CardSkin } from '../model/Covers';
import { computeView, todayLocal } from '../model/DateCalc';
import { CardPayload, CardService } from '../services/CardService';
import { ProBadge, RowDivider, toast } from '../components/Ui';
import { CoverSurface } from '../components/CoverSurface';
import { CardFace1x2, CardFace2x2, CardFace4x2 } from '../widget/CardFaces';

/**
 * 桌面卡片的编辑页：桌面长按卡片 →「编辑」时由 CardEditAbility 加载。
 * 跑在独立进程里，所以自己开库读数据，不经过主进程的 AppStore。
 */
@Entry
@ComponentV2
struct CardEditPage {
  @Local store: AppStore = AppStore.getInstance();
  @Local events: CountdownEvent[] = [];
  @Local settings: AppSettings = defaultSettings();
  @Local binding: CardBinding = CardService.newBinding('', AppConstants.FORM_NAME_2X2, 2);
  @Local formId: string = '';
  @Local ready: boolean = false;
  @Local saving: boolean = false;
  private db: EventDatabase = new EventDatabase();

  aboutToAppear(): void {
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    ThemeManager.init(ctx.getApplicationContext(), null);
    this.store.dark = ThemeManager.isDarkNow();
    const stored = AppStorage.get<string>('editFormId');
    this.formId = stored ? stored : '';
    this.load(ctx).catch(() => {
      this.ready = true;
    });
  }

  private async load(ctx: common.UIAbilityContext): Promise<void> {
    await this.db.open(ctx);
    const existing: CardBinding | null = this.formId ? await this.db.getBinding(this.formId) : null;
    this.binding = existing ?? CardService.newBinding(this.formId, AppConstants.FORM_NAME_2X2, 2);
    this.events = await this.db.listEvents(false);
    this.settings = await this.db.loadSettings();
    this.ready = true;
  }

  private payload(): CardPayload {
    return CardService.buildPayload(this.binding, this.binding.formName, this.binding.dimension,
      this.events, this.settings, todayLocal());
  }

  private ordered(): CountdownEvent[] {
    const views = CardService.orderedViews(CardService.viewsOf(this.events, this.settings, todayLocal()));
    const out: CountdownEvent[] = [];
    for (const view of views) {
      out.push(view.event);
    }
    return out;
  }

  private daysOf(event: CountdownEvent): string {
    const view = computeView(event, todayLocal(), this.settings.countFrom, this.settings.leapDayRule);
    return view.state === 'today' ? '今天' : `${view.days} 天`;
  }

  private async finish(): Promise<void> {
    if (this.saving) {
      return;
    }
    this.saving = true;
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    try {
      await CardService.applySelection(ctx, [this.formId], this.binding, this.events, this.settings);
    } catch (e) {
      toast(this.getUIContext(), '保存失败，请重试');
    }
    this.saving = false;
    ctx.terminateSelf();
  }

  @Builder
  preview() {
    Column() {
      if (this.binding.dimension === 1) {
        CardFace1x2({
          hasData: this.payload().hasData, title: this.payload().title, numberText: this.payload().numberText,
          unitText: this.payload().unitText, emoji: this.payload().emoji, categoryId: this.payload().categoryId,
          accentHex: this.payload().accentHex, eventId: '', interactive: false
        })
          .width('100%')
          .height(56)
      } else if (this.binding.dimension === 3) {
        CardFace4x2({
          hasData: this.payload().hasData, title: this.payload().title, caption: this.payload().caption,
          numberText: this.payload().numberText, unitText: this.payload().unitText, dateText: this.payload().dateText,
          subText: this.payload().subText, coverId: this.payload().coverId, muted: this.payload().muted,
          eventId: '', hasSecond: this.payload().hasSecond, caption2: this.payload().caption2,
          title2: this.payload().title2, number2: this.payload().number2, unit2: this.payload().unit2,
          date2: this.payload().date2, sub2: this.payload().sub2, eventId2: '',
          muted2: this.payload().muted2, skinKind: this.payload().skinKind, skinCoverId: this.payload().skinCoverId,
          skinColorA: this.payload().skinColorA, skinColorB: this.payload().skinColorB, skinInk: this.payload().skinInk,
          interactive: false
        })
          .width('100%')
          .height(150)
      } else {
        CardFace2x2({
          hasData: this.payload().hasData, title: this.payload().title, caption: this.payload().caption,
          numberText: this.payload().numberText, unitText: this.payload().unitText, dateText: this.payload().dateText,
          subText: this.payload().subText, coverId: this.payload().coverId, muted: this.payload().muted,
          eventId: '', skinKind: this.payload().skinKind, skinCoverId: this.payload().skinCoverId,
          skinColorA: this.payload().skinColorA, skinColorB: this.payload().skinColorB, skinInk: this.payload().skinInk,
          interactive: false
        })
          .width(150)
          .height(150)
      }
    }
    .width('100%')
    .constraintSize({ minHeight: 170 })
    .padding({ top: 8, bottom: 8 })
    .justifyContent(FlexAlign.Center)
  }

  @Builder
  eventRow(event: CountdownEvent, selected: boolean, slot: string) {
    Row({ space: 12 }) {
      Stack() {
        CoverSurface({
          coverId: event.coverId,
          muted: false,
          photoPath: event.coverId === 'photo' ? event.customBgPath : ''
        })
      }
      .width(44)
      .height(44)
      .borderRadius(12)
      .clip(true)
      Column({ space: 4 }) {
        Text(event.title)
          .fontSize(15)
          .fontWeight(FontWeight.Medium)
          .fontColor($r('app.color.ink_primary'))
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
        Text(this.daysOf(event))
          .fontSize(12)
          .fontColor($r('app.color.ink_secondary'))
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      if (selected) {
        SymbolGlyph($r('sys.symbol.checkmark_circle_fill'))
          .fontSize(22)
          .fontColor([this.store.palette.text])
      }
    }
    .width('100%')
    .padding({ left: 12, right: 12, top: 8, bottom: 8 })
    .borderRadius(12)
    .backgroundColor(selected ? $r('app.color.accent_soft') : $r('app.color.bg_card'))
    .onClick(() => {
      if (slot === 'secondary') {
        this.binding.secondaryEventId = event.id;
      } else {
        this.binding.primaryEventId = event.id;
        if (this.binding.secondaryEventId === event.id) {
          this.binding.secondaryEventId = '';
        }
      }
      this.binding.updatedAt = Date.now();
    })
  }

  @Builder
  section(title: string, slot: string) {
    Column({ space: 4 }) {
      Text(title)
        .fontSize(12)
        .fontWeight(FontWeight.Medium)
        .fontColor($r('app.color.ink_secondary'))
        .padding({ left: 4 })
        .width('100%')
      if (this.events.length === 0) {
        Text('还没有日子，先回应用新建一个吧')
          .fontSize(13)
          .fontColor($r('app.color.ink_secondary'))
          .width('100%')
          .padding({ left: 4, bottom: 4 })
      }
      Column() {
        ForEach(this.ordered(), (event: CountdownEvent, index: number) => {
          if (index > 0) {
            RowDivider({ inset: 12 })
          }
          this.eventRow(event, slot === 'secondary'
            ? this.binding.secondaryEventId === event.id : this.binding.primaryEventId === event.id, slot)
        }, (event: CountdownEvent) => `${event.id}_${this.binding.primaryEventId}_${this.binding.secondaryEventId}_${slot}`)
      }
      .width('100%')
      .borderRadius(16)
      .clip(true)
    }
    .width('100%')
    .alignItems(HorizontalAlign.Start)
  }

  @Builder
  skinChips() {
    Flex({ wrap: FlexWrap.Wrap, space: { main: LengthMetrics.vp(8), cross: LengthMetrics.vp(8) } }) {
      ForEach(CARD_SKINS, (skin: CardSkin) => {
        Row({ space: 4 }) {
          Text(skin.name)
            .fontSize(14)
            .fontWeight(this.binding.skinId === skin.id ? FontWeight.Bold : FontWeight.Normal)
            .fontColor(this.binding.skinId === skin.id ? $r('app.color.bg_card') : $r('app.color.ink_primary'))
          if (skin.pro && !this.settings.pro) {
            ProBadge()
          }
        }
        .padding({ left: 12, right: 12, top: 8, bottom: 8 })
        .borderRadius(99)
        .backgroundColor(this.binding.skinId === skin.id ? $r('app.color.ink_primary') : $r('app.color.bg_card'))
        .border({ width: 1, color: this.binding.skinId === skin.id ? $r('app.color.ink_primary') : $r('app.color.chip_border') })
        .onClick(() => {
          if (skin.pro && !this.settings.pro) {
            toast(this.getUIContext(), '这是 Pro 皮肤');
            return;
          }
          this.binding.skinId = skin.id;
          this.binding.updatedAt = Date.now();
        })
      }, (skin: CardSkin) => `${skin.id}_${this.binding.skinId === skin.id}`)
    }
    .width('100%')
  }

  build() {
    Column() {
      Row() {
        Blank()
        Text('编辑卡片')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor($r('app.color.ink_primary'))
        Blank()
        Text('完成')
          .fontSize(15)
          .fontWeight(FontWeight.Bold)
          .fontColor(this.store.palette.text)
          .height(44)
          .padding({ left: 16, right: 8 })
          .accessibilityText('完成')
          .onClick(() => {
            this.finish();
          })
      }
      .width('100%')
      .constraintSize({ maxWidth: Layout.readingMax(this.store.currentBreakpoint) + 32 })
      .padding({ left: 16, right: 8, top: this.store.safeTopVp + 8, bottom: 8 })

      Scroll() {
        Column({ space: 16 }) {
          this.preview()
          if (this.ready) {
            this.section(this.binding.dimension === 3 ? '左边的日子' : '展示的日子', 'primary')
            if (this.binding.dimension === 3) {
              this.section('右边的日子', 'secondary')
            }
            Column({ space: 8 }) {
              Text('皮肤')
                .fontSize(12)
                .fontWeight(FontWeight.Medium)
                .fontColor($r('app.color.ink_secondary'))
                .padding({ left: 4 })
                .width('100%')
              this.skinChips()
            }
            .width('100%')
            .alignItems(HorizontalAlign.Start)
          }
          Blank().height(24)
        }
        .width('100%')
        .constraintSize({ maxWidth: Layout.readingMax(this.store.currentBreakpoint) })
        .padding({ left: 16, right: 16, top: 8, bottom: this.store.safeBottomVp })
      }
      .width('100%')
      .layoutWeight(1)
      .align(Alignment.TopStart)
      .edgeEffect(EdgeEffect.Spring)
      .scrollBar(BarState.Off)
    }
    .width('100%')
    .height('100%')
    .backgroundColor($r('app.color.bg_primary'))
  }
}
