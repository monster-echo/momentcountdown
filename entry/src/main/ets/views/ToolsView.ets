import { CountdownEvent } from '../common/Types';
import { Layout } from '../common/Layout';
import { AppStore } from '../data/AppStore';
import { computeFullYears, getAlmanacProfile } from '../model/AlmanacInfo';
import {
  DateIntervalResult,
  DateOffsetResult,
  TimeProgressItem,
  calculateDateInterval,
  calculateDateOffset,
  computeTimeProgress,
  formatDate,
  parseDate,
  todayLocal
} from '../model/DateCalc';
import { SolarDate, fromDayNumber, lunarTextOfSolar, solarToLunar, toDayNumber } from '../model/LunarCalendar';
import { AlmanacEntry, upcomingSolarTermsAndFestivals } from '../model/SolarTerms';
import { BottomSheet, ChevronHint, Chip, GroupCard, GroupTitle, PrimaryButton, RowDivider, Segmented, toast } from '../components/Ui';

const OFFSET_PRESETS: number[] = [7, 30, 100, 365];

/**
 * 工具 Tab（第 2 个标签页）：
 * 1. 时光进度：今日 / 本周 / 本月 / 本年 实时百分比（遵循「我的 → 外观 → 每周起始日」）；
 * 2. 日期与农历计算器：日期间隔（公农历对照 + 年月日/周拆解）+ 日期推算（前后 N 天）+ 一键存为倒数日；
 * 3. 二十四节气与节日速查：纯离线天文定气推算 24 节气 + 传统与公历节日，按临近天数排序，一键加入倒数。
 */
@ComponentV2
export struct ToolsView {
  @Local store: AppStore = AppStore.getInstance();
  @Local tab: number = 0;
  @Local nowMs: number = Date.now();
  private timer: number = -1;

  // 日期间隔
  @Local startDateText: string = '';
  @Local endDateText: string = '';

  // 日期推算
  @Local baseDateText: string = '';
  /** 0 = 向后 (+)，1 = 向前 (-) */
  @Local offsetDir: number = 0;
  @Local offsetInput: string = '100';

  // 节气节日筛选：0 全部，1 二十四节气，2 传统与公历节日
  @Local almanacFilter: number = 0;

  // 快速存为倒数日弹层
  @Local showQuickSave: boolean = false;
  @Local quickTitle: string = '';
  @Local quickDate: string = '';
  @Local quickDirection: 'down' | 'up' = 'down';

  aboutToAppear(): void {
    const today: SolarDate = todayLocal();
    this.startDateText = formatDate(today);
    this.endDateText = formatDate(fromDayNumber(toDayNumber(today) + 100));
    this.baseDateText = formatDate(today);
    if (this.store.toolsSubTabTick > 0) {
      this.tab = this.store.toolsSubTab;
    }
    this.nowMs = Date.now();
    this.timer = setInterval(() => {
      this.nowMs = Date.now();
    }, 30000);
  }

  @Monitor('store.toolsSubTabTick')
  onToolsSubTabRequested(): void {
    this.tab = this.store.toolsSubTab;
  }

  aboutToDisappear(): void {
    if (this.timer >= 0) {
      clearInterval(this.timer);
      this.timer = -1;
    }
  }

  private pickSolar(currentText: string, onPicked: (iso: string) => void): void {
    const d: SolarDate = parseDate(currentText);
    DatePickerDialog.show({
      selected: new Date(d.year, d.month - 1, d.day),
      start: new Date(1901, 0, 1),
      end: new Date(2099, 11, 31),
      lunar: false,
      onDateAccept: (val: Date) => {
        onPicked(formatDate({ year: val.getFullYear(), month: val.getMonth() + 1, day: val.getDate() }));
      }
    });
  }

  private openQuickSave(defaultTitle: string, targetDate: string): void {
    const targetNum: number = toDayNumber(parseDate(targetDate));
    const todayNum: number = toDayNumber(this.store.today);
    this.quickTitle = defaultTitle.substring(0, 20);
    this.quickDate = targetDate;
    this.quickDirection = targetNum < todayNum ? 'up' : 'down';
    this.showQuickSave = true;
  }

  private confirmQuickSave(): void {
    const title: string = this.quickTitle.trim().substring(0, 20);
    if (!title) {
      toast(this.getUIContext(), '请先输入标题');
      return;
    }
    const ev: CountdownEvent = this.store.newEvent();
    ev.title = title;
    ev.targetDate = this.quickDate;
    ev.direction = this.quickDirection;
    ev.repeat = 'none';
    ev.categoryId = 'life';
    ev.coverId = this.store.settings.defaultCoverId || 'b_life_sage';
    ev.remindDays = [0];
    ev.remindTime = this.store.settings.defaultRemindTime;
    this.showQuickSave = false;
    this.store.saveEvent(ev, true).then(() => {
      toast(this.getUIContext(), `已保存「${ev.title}」`);
    }).catch(() => {});
  }

  private isEntryAdded(entry: AlmanacEntry): boolean {
    for (const ev of this.store.events) {
      if (!ev.archived && ev.title === entry.name) {
        if (entry.isLunarEvent && ev.isLunar && ev.repeat === 'yearly') {
          return true;
        }
        if (ev.targetDate === entry.solarDate) {
          return true;
        }
      }
    }
    return false;
  }

  private addAlmanacEntry(entry: AlmanacEntry): void {
    if (this.isEntryAdded(entry)) {
      toast(this.getUIContext(), `「${entry.name}」已在倒数列表中`);
      return;
    }
    const ev: CountdownEvent = this.store.newEvent();
    ev.title = entry.name;
    ev.targetDate = entry.solarDate;
    ev.direction = 'down';
    ev.categoryId = entry.categoryId;
    ev.coverId = entry.coverId;
    ev.remindDays = [0];
    ev.remindTime = this.store.settings.defaultRemindTime;
    if (entry.isLunarEvent) {
      ev.isLunar = true;
      const l = solarToLunar(entry.solar);
      ev.lunarYear = l ? l.year : entry.solar.year;
      ev.lunarMonth = entry.lunarMonth;
      ev.lunarDay = entry.lunarDay;
      ev.isLeapMonth = false;
      ev.repeat = 'yearly';
    } else if (entry.kind === 'solarFestival') {
      ev.repeat = 'yearly';
    } else {
      ev.repeat = 'none';
    }
    this.store.saveEvent(ev, true).then(() => {
      toast(this.getUIContext(), `已加入倒数：${entry.name}`);
    }).catch(() => {});
  }

  private filteredAlmanac(): AlmanacEntry[] {
    const all: AlmanacEntry[] = upcomingSolarTermsAndFestivals(this.store.today);
    if (this.almanacFilter === 1) {
      return all.filter((e: AlmanacEntry) => e.kind === 'solarTerm');
    }
    if (this.almanacFilter === 2) {
      return all.filter((e: AlmanacEntry) => e.kind !== 'solarTerm' || e.id === 'st_qingming');
    }
    return all;
  }

  private parsedOffsetDays(): number {
    const raw: number = parseInt(this.offsetInput.trim() || '0', 10);
    const abs: number = Number.isFinite(raw) ? Math.max(0, Math.min(36500, Math.abs(raw))) : 0;
    return this.offsetDir === 1 ? -abs : abs;
  }

  // ------------------------------------------------------------------ 1. 时光进度

  @Builder
  progressSection() {
    Column({ space: Layout.S12 }) {
      ForEach(computeTimeProgress(new Date(this.nowMs), this.store.settings.weekStart), (item: TimeProgressItem) => {
        Column({ space: Layout.S12 }) {
          Row() {
            Text(item.title)
              .fontSize(16)
              .fontWeight(FontWeight.Bold)
              .fontColor($r('app.color.ink_primary'))
            Blank()
            Text(item.percentText)
              .fontSize(22)
              .fontWeight(FontWeight.Bold)
              .fontColor(this.store.palette.text)
              .fontFeature('"tnum" on')
          }
          .width('100%')
          .alignItems(VerticalAlign.Bottom)

          Progress({ value: item.percent, total: 100, type: ProgressType.Linear })
            .color(this.store.palette.accent)
            .backgroundColor($r('app.color.bg_track'))
            .height(8)
            .borderRadius(4)
            .width('100%')

          Row() {
            Text(item.elapsedText)
              .fontSize(12)
              .fontColor($r('app.color.ink_secondary'))
              .fontFeature('"tnum" on')
            Blank()
            Text(item.remainText)
              .fontSize(12)
              .fontColor($r('app.color.ink_secondary'))
              .fontFeature('"tnum" on')
          }
          .width('100%')
        }
        .width('100%')
        .padding(Layout.S16)
        .borderRadius(Layout.R_CARD)
        .backgroundColor($r('app.color.bg_card'))
      }, (item: TimeProgressItem) => `${item.id}_${item.percentText}_${item.title}`)

      Text('每周起始日可在「我的 → 外观」中切换周一或周日')
        .fontSize(12)
        .fontColor($r('app.color.ink_secondary'))
        .width('100%')
        .textAlign(TextAlign.Center)
        .padding({ top: Layout.S4 })
    }
    .width('100%')
  }

  // ------------------------------------------------------------------ 2. 日期与农历计算器

  private intervalResult(): DateIntervalResult {
    return calculateDateInterval(parseDate(this.startDateText), parseDate(this.endDateText));
  }

  private offsetResult(): DateOffsetResult {
    return calculateDateOffset(parseDate(this.baseDateText), this.parsedOffsetDays());
  }

  private almanacSubLine(iso: string): string {
    const p = getAlmanacProfile(parseDate(iso));
    return `${p.lunarText ? p.lunarText + ' · ' : ''}${p.ganZhiYear}·生肖${p.zodiac} · ${p.constellation}`;
  }

  private intervalFullYearsText(): string {
    const start: SolarDate = parseDate(this.startDateText);
    const end: SolarDate = parseDate(this.endDateText);
    const lo: SolarDate = toDayNumber(start) <= toDayNumber(end) ? start : end;
    const hi: SolarDate = toDayNumber(start) <= toDayNumber(end) ? end : start;
    const yrs: number = computeFullYears(lo, hi, false, null, this.store.settings.leapDayRule);
    return yrs > 0 ? ` · 满 ${yrs} 周岁/周年` : '';
  }

  @Builder
  datePickRow(label: string, iso: string, display: string, lunar: string, onTap: () => void) {
    Row({ space: Layout.S12 }) {
      Text(label)
        .fontSize(14)
        .fontColor($r('app.color.ink_secondary'))
        .width(58)
      Column({ space: 2 }) {
        Text(display)
          .fontSize(15)
          .fontWeight(FontWeight.Medium)
          .fontColor($r('app.color.ink_primary'))
          .fontFeature('"tnum" on')
        if (lunar !== '') {
          Text(lunar)
            .fontSize(12)
            .fontColor($r('app.color.ink_secondary'))
        }
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.End)
      ChevronHint()
    }
    .width('100%')
    .constraintSize({ minHeight: 54 })
    .padding({ left: Layout.S16, right: Layout.S16, top: Layout.S8, bottom: Layout.S8 })
    .alignItems(VerticalAlign.Center)
    .onClick(() => {
      onTap();
    })
  }

  @Builder
  calculatorSection() {
    Column({ space: Layout.S24 }) {
      Column({ space: Layout.S8 }) {
        Row() {
          GroupTitle({ text: '日期间隔计算' })
        }
        GroupCard() {
          this.datePickRow(
            '起始日',
            this.startDateText,
            this.intervalResult().startDisplay,
            this.almanacSubLine(this.startDateText),
            () => {
              this.pickSolar(this.startDateText, (iso: string) => {
                this.startDateText = iso;
              });
            }
          )
          RowDivider({ inset: 16 })
          this.datePickRow(
            '目标日',
            this.endDateText,
            this.intervalResult().endDisplay,
            this.almanacSubLine(this.endDateText),
            () => {
              this.pickSolar(this.endDateText, (iso: string) => {
                this.endDateText = iso;
              });
            }
          )
          RowDivider({ inset: 16 })
          Column({ space: Layout.S8 }) {
            Row({ space: 6 }) {
              Text(this.intervalResult().signedDays >= 0 ? '相距' : '已过')
                .fontSize(13)
                .fontColor($r('app.color.ink_secondary'))
              Text(`${this.intervalResult().absDays}`)
                .fontSize(32)
                .fontWeight(FontWeight.Bold)
                .fontColor(this.store.palette.text)
                .fontFeature('"tnum" on')
              Text('天')
                .fontSize(14)
                .fontColor($r('app.color.ink_secondary'))
                .margin({ bottom: 4 })
              Blank()
              Button({ type: ButtonType.Normal, stateEffect: true }) {
                Text('存为倒数日')
                  .fontSize(13)
                  .fontWeight(FontWeight.Medium)
                  .fontColor($r('app.color.accent_text'))
              }
              .height(44)
              .padding({ left: Layout.S12, right: Layout.S12 })
              .borderRadius(Layout.R_CONTROL)
              .backgroundColor($r('app.color.accent_soft'))
              .onClick(() => {
                this.openQuickSave(`目标日 ${this.endDateText}`, this.endDateText);
              })
            }
            .width('100%')
            .alignItems(VerticalAlign.Bottom)

            Text(`折合：${this.intervalResult().ymdText} · ${this.intervalResult().weeksText}${this.intervalFullYearsText()}`)
              .fontSize(13)
              .fontColor($r('app.color.ink_secondary'))
              .width('100%')
          }
          .width('100%')
          .padding(Layout.S16)
        }
      }
      .width('100%')

      Column({ space: Layout.S8 }) {
        GroupTitle({ text: '前后日期推算' })
        GroupCard() {
          this.datePickRow(
            '基准日',
            this.baseDateText,
            `${this.baseDateText}`,
            this.almanacSubLine(this.baseDateText),
            () => {
              this.pickSolar(this.baseDateText, (iso: string) => {
                this.baseDateText = iso;
              });
            }
          )
          RowDivider({ inset: 16 })
          Column({ space: Layout.S12 }) {
            Segmented({
              options: ['向后推算 (+)', '向前推算 (-)'],
              selected: this.offsetDir,
              onSelect: (idx: number) => {
                this.offsetDir = idx;
              }
            })

            Row({ space: Layout.S8 }) {
              Text('天数')
                .fontSize(14)
                .fontColor($r('app.color.ink_secondary'))
              TextInput({ text: this.offsetInput, placeholder: '输入天数' })
                .type(InputType.Number)
                .layoutWeight(1)
                .height(44)
                .fontSize(15)
                .fontColor($r('app.color.ink_primary'))
                .placeholderColor($r('app.color.ink_secondary'))
                .caretColor(this.store.palette.accent)
                .backgroundColor($r('app.color.bg_primary'))
                .borderRadius(Layout.R_CONTROL)
                .border({ width: 1, color: $r('app.color.field_border') })
                .maxLength(5)
                .onChange((val: string) => {
                  this.offsetInput = val;
                })
            }
            .width('100%')

            Scroll() {
              Row({ space: Layout.S8 }) {
                ForEach(OFFSET_PRESETS, (d: number) => {
                  Chip({
                    label: `${d} 天`,
                    selected: this.offsetInput.trim() === `${d}`,
                    onTap: () => {
                      this.offsetInput = `${d}`;
                    }
                  })
                }, (d: number) => `${d}_${this.offsetInput === `${d}`}`)
              }
            }
            .scrollable(ScrollDirection.Horizontal)
            .scrollBar(BarState.Off)
            .width('100%')
          }
          .width('100%')
          .padding(Layout.S16)

          RowDivider({ inset: 16 })

          Row({ space: Layout.S12 }) {
            Column({ space: 4 }) {
              Text('推算结果')
                .fontSize(12)
                .fontColor($r('app.color.ink_secondary'))
              Text(this.offsetResult().displayText)
                .fontSize(18)
                .fontWeight(FontWeight.Bold)
                .fontColor($r('app.color.ink_primary'))
                .fontFeature('"tnum" on')
              Text(this.almanacSubLine(this.offsetResult().targetDate))
                .fontSize(12)
                .fontColor(this.store.palette.text)
                .maxLines(2)
                .textOverflow({ overflow: TextOverflow.Ellipsis })
            }
            .layoutWeight(1)
            .alignItems(HorizontalAlign.Start)

            Button({ type: ButtonType.Normal, stateEffect: true }) {
              Text('存为倒数日')
                .fontSize(13)
                .fontWeight(FontWeight.Medium)
                .fontColor($r('app.color.accent_text'))
            }
            .height(44)
            .padding({ left: Layout.S12, right: Layout.S12 })
            .borderRadius(Layout.R_CONTROL)
            .backgroundColor($r('app.color.accent_soft'))
            .onClick(() => {
              const sign: string = this.offsetDir === 1 ? '前' : '后';
              const n: string = this.offsetInput.trim() || '0';
              this.openQuickSave(`${n}天${sign}`, this.offsetResult().targetDate);
            })
          }
          .width('100%')
          .padding(Layout.S16)
          .alignItems(VerticalAlign.Center)
        }
      }
      .width('100%')
    }
    .width('100%')
  }

  // ------------------------------------------------------------------ 3. 二十四节气与节日速查

  @Builder
  almanacSection() {
    Column({ space: Layout.S12 }) {
      Scroll() {
        Row({ space: Layout.S8 }) {
          Chip({
            label: '全部',
            selected: this.almanacFilter === 0,
            onTap: () => {
              this.almanacFilter = 0;
            }
          })
          Chip({
            label: '二十四节气',
            selected: this.almanacFilter === 1,
            onTap: () => {
              this.almanacFilter = 1;
            }
          })
          Chip({
            label: '传统与公历节日',
            selected: this.almanacFilter === 2,
            onTap: () => {
              this.almanacFilter = 2;
            }
          })
        }
      }
      .width('100%')
      .scrollable(ScrollDirection.Horizontal)
      .scrollBar(BarState.Off)

      ForEach(this.filteredAlmanac(), (entry: AlmanacEntry) => {
        Row({ space: Layout.S12 }) {
          Column({ space: 4 }) {
            Row({ space: Layout.S8 }) {
              Text(entry.name)
                .fontSize(16)
                .fontWeight(FontWeight.Bold)
                .fontColor($r('app.color.ink_primary'))
              Text(entry.tagText)
                .fontSize(12)
                .fontColor($r('app.color.ink_secondary'))
                .maxLines(1)
                .textOverflow({ overflow: TextOverflow.Ellipsis })
            }
            Text(`${entry.displayDate}${entry.lunarText ? ' · ' + entry.lunarText : ''}`)
              .fontSize(12)
              .fontColor($r('app.color.ink_secondary'))
              .fontFeature('"tnum" on')
              .maxLines(1)
              .textOverflow({ overflow: TextOverflow.Ellipsis })
          }
          .layoutWeight(1)
          .alignItems(HorizontalAlign.Start)

          Column({ space: 4 }) {
            Text(entry.daysLabel)
              .fontSize(13)
              .fontWeight(FontWeight.Bold)
              .fontColor(entry.daysUntil === 0 ? $r('app.color.accent_text') : $r('app.color.ink_primary'))
              .fontFeature('"tnum" on')

            Button({ type: ButtonType.Normal, stateEffect: true }) {
              Text(this.isEntryAdded(entry) ? '已添加' : '加入倒数')
                .fontSize(12)
                .fontWeight(FontWeight.Medium)
                .fontColor(this.isEntryAdded(entry) ? $r('app.color.ink_secondary') : $r('app.color.accent_text'))
            }
            .height(44)
            .padding({ left: Layout.S12, right: Layout.S12 })
            .borderRadius(Layout.R_CONTROL)
            .backgroundColor(this.isEntryAdded(entry) ? $r('app.color.bg_track') : $r('app.color.accent_soft'))
            .enabled(!this.isEntryAdded(entry))
            .onClick(() => {
              this.addAlmanacEntry(entry);
            })
          }
          .alignItems(HorizontalAlign.End)
        }
        .width('100%')
        .padding({ left: Layout.S16, right: Layout.S12, top: Layout.S12, bottom: Layout.S12 })
        .borderRadius(Layout.R_CARD)
        .backgroundColor($r('app.color.bg_card'))
        .alignItems(VerticalAlign.Center)
      }, (entry: AlmanacEntry) => `${entry.id}_${entry.solarDate}_${this.isEntryAdded(entry)}`)
    }
    .width('100%')
  }

  @Builder
  quickSaveSheet() {
    Column({ space: Layout.S16 }) {
      Text(`目标日期：${this.quickDate}（${this.quickDirection === 'up' ? '正数日' : '倒数日'}）`)
        .fontSize(13)
        .fontColor($r('app.color.ink_secondary'))
        .width('100%')

      TextInput({ text: this.quickTitle, placeholder: '给这个日子起个名字' })
        .width('100%')
        .height(44)
        .fontSize(15)
        .fontColor($r('app.color.ink_primary'))
        .placeholderColor($r('app.color.ink_secondary'))
        .caretColor(this.store.palette.accent)
        .backgroundColor($r('app.color.bg_card'))
        .borderRadius(Layout.R_CONTROL)
        .border({ width: 1, color: $r('app.color.field_border') })
        .maxLength(20)
        .onChange((val: string) => {
          this.quickTitle = val;
        })

      PrimaryButton({
        label: '保存',
        onTap: () => {
          this.confirmQuickSave();
        }
      })
    }
    .width('100%')
    .alignItems(HorizontalAlign.Start)
  }

  build() {
    Stack({ alignContent: Alignment.TopStart }) {
      Column() {
        Column() {
          Text('工具')
            .fontSize(28)
            .fontWeight(FontWeight.Bold)
            .fontColor($r('app.color.ink_primary'))
            .width('100%')
            .padding({ left: Layout.gutter(this.store.currentBreakpoint), right: 16, top: 12, bottom: 12 })

          Column() {
            Segmented({
              options: ['时光进度', '日期推算', '节气节日'],
              selected: this.tab,
              onSelect: (idx: number) => {
                this.tab = idx;
              }
            })
              .width(Layout.useSidebar(this.store.currentBreakpoint) ? 480 : '100%')
          }
          .width('100%')
          .alignItems(HorizontalAlign.Center)
          .padding({
            left: Layout.gutter(this.store.currentBreakpoint),
            right: Layout.gutter(this.store.currentBreakpoint),
            bottom: Layout.S16
          })

          Scroll() {
            Column({ space: Layout.S16 }) {
              if (this.tab === 0) {
                this.progressSection()
              } else if (this.tab === 1) {
                this.calculatorSection()
              } else {
                this.almanacSection()
              }
            }
            .width('100%')
            .padding({
              left: Layout.gutter(this.store.currentBreakpoint),
              right: Layout.gutter(this.store.currentBreakpoint),
              top: Layout.S4,
              bottom: Layout.S32 + this.store.safeBottomVp + Layout.tabBarInset(this.store.currentBreakpoint)
            })
          }
          .width('100%')
          .layoutWeight(1)
          .align(Alignment.Top)
          .edgeEffect(EdgeEffect.Spring)
          .scrollBar(BarState.Off)
        }
        .width('100%')
        .height('100%')
        .constraintSize({
          maxWidth: Layout.readingMax(this.store.currentBreakpoint) + Layout.gutter(this.store.currentBreakpoint) * 2
        })
      }
      .width('100%')
      .height('100%')
      .alignItems(HorizontalAlign.Center)

      BottomSheet({
        show: this.showQuickSave,
        title: '存为倒数日',
        panelHeight: 260,
        bottomInset: Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp,
        floating: Layout.useSidebar(this.store.currentBreakpoint),
        maxWidth: 460,
        onClose: () => {
          this.showQuickSave = false;
        }
      }) {
        this.quickSaveSheet()
      }
    }
    .width('100%')
    .height('100%')
  }
}
