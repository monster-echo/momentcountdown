import { CountdownEvent, EventView } from '../common/Types';
import { Layout } from '../common/Layout';
import { AppStore } from '../data/AppStore';
import { getAlmanacProfile } from '../model/AlmanacInfo';
import {
  CalendarDayCell,
  CalendarEventHit,
  CalendarMonthGrid,
  buildMonthCalendarGrid,
  daysInMonth,
  eventsOccurringOnDate,
  formatDate,
  parseDate
} from '../model/DateCalc';
import { SolarDate } from '../model/LunarCalendar';
import { calendarSpecialLabel } from '../model/SolarTerms';
import { EventCover, EventText } from './EventCards';

function categoryDotResource(categoryId: string): ResourceColor {
  if (categoryId === 'exam') return $r('app.color.cat_exam');
  if (categoryId === 'love') return $r('app.color.cat_love');
  if (categoryId === 'bday') return $r('app.color.cat_bday');
  if (categoryId === 'fest') return $r('app.color.cat_fest');
  if (categoryId === 'work') return $r('app.color.cat_work');
  if (categoryId === 'trip') return $r('app.color.cat_trip');
  if (categoryId === 'goal') return $r('app.color.cat_goal');
  if (categoryId === 'life') return $r('app.color.cat_life');
  return $r('app.color.accent_text');
}

/**
 * 倒数日历月视图（对标 Days Matter 5.0 倒数日历）：
 * - 支持 ‹ YYYY年 M月 › 切换与「回到本月」，严格遵循周一 / 周日起始设置；
 * - 每日格展示公历日 + 精简农历 / 节气 / 节日 + 彩色事件指示点；
 * - 点选任意日期即在下方列出当天全部事件，并提供一键「在 M月D日 新建日子」。
 */
@ComponentV2
export struct EventCalendarGrid {
  @Param events: CountdownEvent[] = [];
  @Event onOpenEvent: (view: EventView) => void = () => {};
  @Event onCreateOnDate: (isoDate: string) => void = () => {};

  @Local store: AppStore = AppStore.getInstance();
  @Local viewYear: number = 2026;
  @Local viewMonth: number = 12;
  @Local selectedIso: string = '';

  aboutToAppear(): void {
    const today: SolarDate = this.store.today;
    this.viewYear = today.year;
    this.viewMonth = today.month;
    this.selectedIso = formatDate(today);
  }

  private isViewingCurrentMonth(): boolean {
    const today: SolarDate = this.store.today;
    return this.viewYear === today.year &&
      this.viewMonth === today.month &&
      this.selectedIso === formatDate(today);
  }

  private stepMonth(delta: number): void {
    let total: number = this.viewYear * 12 + (this.viewMonth - 1) + delta;
    const minTotal: number = 1901 * 12;
    const maxTotal: number = 2099 * 12 + 11;
    total = Math.max(minTotal, Math.min(maxTotal, total));
    const nextYear: number = Math.floor(total / 12);
    const nextMonth: number = (total % 12) + 1;
    this.viewYear = nextYear;
    this.viewMonth = nextMonth;

    const today: SolarDate = this.store.today;
    if (nextYear === today.year && nextMonth === today.month) {
      this.selectedIso = formatDate(today);
    } else {
      const prevSel: SolarDate = this.selectedIso ? parseDate(this.selectedIso) : today;
      const clampedDay: number = Math.min(prevSel.day, daysInMonth(nextYear, nextMonth));
      this.selectedIso = formatDate({ year: nextYear, month: nextMonth, day: clampedDay });
    }
  }

  private jumpToToday(): void {
    const today: SolarDate = this.store.today;
    this.viewYear = today.year;
    this.viewMonth = today.month;
    this.selectedIso = formatDate(today);
  }

  private gridData(): CalendarMonthGrid {
    return buildMonthCalendarGrid(
      this.viewYear,
      this.viewMonth,
      this.events,
      this.store.today,
      this.store.settings.weekStart,
      this.store.settings.leapDayRule,
      calendarSpecialLabel
    );
  }

  private selectedDate(): SolarDate {
    return this.selectedIso ? parseDate(this.selectedIso) : this.store.today;
  }

  private selectedHits(): CalendarEventHit[] {
    return eventsOccurringOnDate(
      this.events,
      this.selectedDate(),
      this.store.settings.leapDayRule
    );
  }

  private cellBg(cell: CalendarDayCell): ResourceColor {
    if (!cell.inMonth) {
      return Color.Transparent;
    }
    if (cell.isoDate === this.selectedIso) {
      return $r('app.color.ink_primary');
    }
    if (cell.isToday) {
      return $r('app.color.accent_soft');
    }
    return Color.Transparent;
  }

  private dayNumberColor(cell: CalendarDayCell): ResourceColor {
    if (cell.isoDate === this.selectedIso) {
      return $r('app.color.bg_card');
    }
    if (cell.isToday) {
      return $r('app.color.accent_text');
    }
    return $r('app.color.ink_primary');
  }

  private subLabelColor(cell: CalendarDayCell): ResourceColor {
    if (cell.isoDate === this.selectedIso) {
      return $r('app.color.bg_card');
    }
    if (cell.isToday || cell.isSpecialLabel) {
      return $r('app.color.accent_text');
    }
    return $r('app.color.ink_secondary');
  }

  @Builder
  monthHeader() {
    Row({ space: Layout.S4 }) {
      Button({ type: ButtonType.Circle, stateEffect: true }) {
        Image($r('app.media.ic_chevron_left'))
          .width(16)
          .height(16)
          .fillColor($r('app.color.ink_primary'))
          .draggable(false)
      }
      .width(44)
      .height(44)
      .backgroundColor($r('app.color.bg_track'))
      .accessibilityText('上个月')
      .onClick(() => {
        this.stepMonth(-1);
      })

      Text(`${this.viewYear}年 ${this.viewMonth}月`)
        .fontSize(17)
        .fontWeight(FontWeight.Bold)
        .fontColor($r('app.color.ink_primary'))
        .fontFeature('"tnum" on')
        .margin({ left: Layout.S8 })

      Blank()

      if (!this.isViewingCurrentMonth()) {
        Button({ type: ButtonType.Normal, stateEffect: true }) {
          Text('回到本月')
            .fontSize(13)
            .fontWeight(FontWeight.Medium)
            .fontColor($r('app.color.accent_text'))
        }
        .height(44)
        .padding({ left: Layout.S12, right: Layout.S12 })
        .borderRadius(Layout.R_CONTROL)
        .backgroundColor($r('app.color.accent_soft'))
        .accessibilityText('回到本月今天')
        .onClick(() => {
          this.jumpToToday();
        })
      }

      Button({ type: ButtonType.Circle, stateEffect: true }) {
        Image($r('app.media.ic_chevron_right'))
          .width(16)
          .height(16)
          .fillColor($r('app.color.ink_primary'))
          .draggable(false)
      }
      .width(44)
      .height(44)
      .backgroundColor($r('app.color.bg_track'))
      .accessibilityText('下个月')
      .onClick(() => {
        this.stepMonth(1);
      })
    }
    .width('100%')
    .padding({ left: Layout.S8, right: Layout.S8, top: Layout.S8, bottom: Layout.S4 })
    .alignItems(VerticalAlign.Center)
  }

  @Builder
  dayCell(cell: CalendarDayCell) {
    if (!cell.inMonth) {
      Column()
        .layoutWeight(1)
        .height(56)
    } else {
      Button({ type: ButtonType.Normal, stateEffect: true }) {
        Column({ space: 2 }) {
          Text(`${cell.day}`)
            .fontSize(15)
            .fontWeight(cell.isoDate === this.selectedIso || cell.isToday ? FontWeight.Bold : FontWeight.Medium)
            .fontColor(this.dayNumberColor(cell))
            .fontFeature('"tnum" on')
            .maxLines(1)

          Text(cell.subLabel)
            .fontSize(10)
            .fontWeight(cell.isSpecialLabel ? FontWeight.Medium : FontWeight.Regular)
            .fontColor(this.subLabelColor(cell))
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Clip })

          Row({ space: 3 }) {
            ForEach(cell.hits.slice(0, 3), (hit: CalendarEventHit, idx: number) => {
              Column()
                .width(5)
                .height(5)
                .borderRadius(3)
                .backgroundColor(cell.isoDate === this.selectedIso
                  ? $r('app.color.bg_card')
                  : categoryDotResource(hit.categoryId))
            }, (hit: CalendarEventHit, idx: number) => `${hit.eventId}_${idx}_${cell.isoDate === this.selectedIso}`)
          }
          .height(6)
          .justifyContent(FlexAlign.Center)
          .alignItems(VerticalAlign.Center)
        }
        .width('100%')
        .height('100%')
        .justifyContent(FlexAlign.Center)
        .alignItems(HorizontalAlign.Center)
      }
      .layoutWeight(1)
      .height(56)
      .borderRadius(Layout.R_CONTROL)
      .backgroundColor(this.cellBg(cell))
      .accessibilityText(`${this.viewMonth}月${cell.day}日 ${cell.subLabel}${cell.hits.length > 0 ? `，${cell.hits.length}个日子` : ''}`)
      .onClick(() => {
        this.selectedIso = cell.isoDate;
      })
    }
  }

  @Builder
  selectedDayPanel() {
    Column({ space: Layout.S12 }) {
      Row({ space: Layout.S12 }) {
        Column({ space: 4 }) {
          Text(`${this.selectedDate().month}月${this.selectedDate().day}日 · ${getAlmanacProfile(this.selectedDate()).weekday}`)
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .fontColor($r('app.color.ink_primary'))
          Text(`${getAlmanacProfile(this.selectedDate()).lunarText} · ${getAlmanacProfile(this.selectedDate()).ganZhiZodiac} · ${getAlmanacProfile(this.selectedDate()).constellation}`)
            .fontSize(12)
            .fontColor($r('app.color.ink_secondary'))
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Ellipsis })
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Start)

        Button({ type: ButtonType.Normal, stateEffect: true }) {
          Row({ space: 4 }) {
            SymbolGlyph($r('sys.symbol.plus'))
              .fontSize(14)
              .fontColor([$r('app.color.on_accent')])
            Text(`在 ${this.selectedDate().month}月${this.selectedDate().day}日 新建日子`)
              .fontSize(12)
              .fontWeight(FontWeight.Bold)
              .fontColor($r('app.color.on_accent'))
              .maxLines(1)
          }
          .padding({ left: Layout.S12, right: Layout.S12 })
        }
        .height(44)
        .borderRadius(Layout.R_CONTROL)
        .backgroundColor(this.store.palette.strong)
        .accessibilityText(`在 ${this.selectedDate().month}月${this.selectedDate().day}日 新建日子`)
        .onClick(() => {
          this.onCreateOnDate(this.selectedIso);
        })
      }
      .width('100%')
      .padding(Layout.S16)
      .borderRadius(Layout.R_CARD)
      .backgroundColor($r('app.color.bg_card'))
      .alignItems(VerticalAlign.Center)

      if (this.selectedHits().length === 0) {
        Row({ space: Layout.S8 }) {
          SymbolGlyph($r('sys.symbol.calendar'))
            .fontSize(18)
            .fontColor([$r('app.color.ink_secondary')])
          Text('这一天还没有安排倒数日或纪念日')
            .fontSize(13)
            .fontColor($r('app.color.ink_secondary'))
        }
        .width('100%')
        .padding({ left: Layout.S16, right: Layout.S16, top: Layout.S16, bottom: Layout.S16 })
        .borderRadius(Layout.R_CARD)
        .backgroundColor($r('app.color.bg_card'))
        .justifyContent(FlexAlign.Center)
      } else {
        ForEach(this.selectedHits(), (hit: CalendarEventHit) => {
          if (this.store.viewById(hit.eventId) !== null) {
            this.hitEventCard(hit, this.store.viewById(hit.eventId) as EventView)
          }
        }, (hit: CalendarEventHit) => `${hit.eventId}_${hit.badgeText}_${this.selectedIso}`)
      }
    }
    .width('100%')
  }

  @Builder
  hitEventCard(hit: CalendarEventHit, view: EventView) {
    Row({ space: Layout.S12 }) {
      Stack() {
        EventCover({ view: view, muted: view.state === 'past' })
      }
      .width(52)
      .height(52)
      .borderRadius(Layout.R_CONTROL)
      .clip(true)

      Column({ space: 4 }) {
        Row({ space: Layout.S8 }) {
          Text(view.event.title)
            .fontSize(15)
            .fontWeight(FontWeight.Medium)
            .fontColor($r('app.color.ink_primary'))
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Ellipsis })
            .layoutWeight(1)
          Text(hit.badgeText)
            .fontSize(12)
            .fontWeight(FontWeight.Medium)
            .fontColor($r('app.color.accent_text'))
            .maxLines(1)
        }
        .width('100%')

        Text(view.inSpan ? view.spanStatusText : view.dateText)
          .fontSize(12)
          .fontColor($r('app.color.ink_secondary'))
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .width('100%')
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)

      Column({ space: 2 }) {
        Text(view.state === 'today' ? '今天' : `${view.days}天`)
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(view.state === 'today' || view.inSpan ? $r('app.color.accent_text') : $r('app.color.ink_primary'))
          .fontFeature('"tnum" on')
        Text(EventText.captionOf(view).replace(' · 天', ''))
          .fontSize(11)
          .fontColor($r('app.color.ink_secondary'))
      }
      .alignItems(HorizontalAlign.End)
    }
    .width('100%')
    .constraintSize({ minHeight: 72 })
    .padding(Layout.S12)
    .borderRadius(Layout.R_CARD)
    .backgroundColor($r('app.color.bg_card'))
    .alignItems(VerticalAlign.Center)
    .onClick(() => {
      this.onOpenEvent(view);
    })
  }

  build() {
    Column({ space: Layout.S12 }) {
      Column({ space: Layout.S4 }) {
        this.monthHeader()

        Row() {
          ForEach(this.gridData().weekdayHeaders, (w: string) => {
            Text(w)
              .fontSize(12)
              .fontWeight(FontWeight.Medium)
              .fontColor($r('app.color.ink_secondary'))
              .layoutWeight(1)
              .height(28)
              .textAlign(TextAlign.Center)
          }, (w: string, idx: number) => `${w}_${idx}_${this.store.settings.weekStart}`)
        }
        .width('100%')
        .padding({ left: Layout.S4, right: Layout.S4 })

        ForEach(this.gridData().weeks, (week: CalendarDayCell[], rowIdx: number) => {
          Row({ space: 2 }) {
            ForEach(week, (cell: CalendarDayCell, colIdx: number) => {
              this.dayCell(cell)
            }, (cell: CalendarDayCell, colIdx: number) =>
              `${this.viewYear}_${this.viewMonth}_${rowIdx}_${colIdx}_${cell.isoDate}_${cell.isoDate === this.selectedIso}_${cell.hits.length}`)
          }
          .width('100%')
          .padding({ left: Layout.S4, right: Layout.S4 })
        }, (_week: CalendarDayCell[], rowIdx: number) => `${this.viewYear}_${this.viewMonth}_row_${rowIdx}_${this.events.length}`)
      }
      .width('100%')
      .padding({ top: Layout.S4, bottom: Layout.S12 })
      .borderRadius(Layout.R_CARD)
      .backgroundColor($r('app.color.bg_card'))
      .gesture(
        PanGesture({ direction: PanDirection.Horizontal, distance: 32, fingers: 1 })
          .onActionEnd((ev: GestureEvent) => {
            if (Math.abs(ev.offsetX) > 60) {
              this.stepMonth(ev.offsetX < 0 ? 1 : -1);
            }
          })
      )

      this.selectedDayPanel()
    }
    .width('100%')
  }
}
