import { AppSettings, ChecklistItem, CountdownEvent, EventDirection, EventRepeat } from '../common/Types';
import { emptyEvent } from './EventDatabase';
import { computeView, formatDisplayDate, parseDate, todayLocal } from '../model/DateCalc';
import { EventView } from '../common/Types';
import { SolarDate, fromDayNumber, lunarDateText, solarToLunar, toDayNumber } from '../model/LunarCalendar';
import { isProCover } from '../model/Covers';

/**
 * 新建 / 编辑表单的可变状态。用 @ObservedV2 而不是把字段摊在页面里，
 * 这样预览卡只要读 form.xxx 就能跟着任何一次输入实时重画。
 */
@ObservedV2
export class EventForm {
  @Trace id: string = '';
  @Trace title: string = '';
  /** 公历日期 YYYY-MM-DD：倒数日的目标日 / 正数日的起始日 */
  @Trace targetDate: string = '';
  /** 可选多天跨度结束日 YYYY-MM-DD（空串表示单日事件） */
  @Trace endDate: string = '';
  @Trace isLunar: boolean = false;
  @Trace lunarYear: number = 0;
  @Trace lunarMonth: number = 0;
  @Trace lunarDay: number = 0;
  @Trace isLeapMonth: boolean = false;
  @Trace direction: EventDirection = 'down';
  @Trace repeat: EventRepeat = 'none';
  @Trace categoryId: string = 'life';
  @Trace coverId: string = 'b_life_sage';
  @Trace customBgPath: string = '';
  @Trace remindDays: number[] = [0];
  @Trace remindTime: string = '09:00';
  @Trace pinned: boolean = false;
  @Trace note: string = '';
  @Trace checklist: ChecklistItem[] = [];
  @Trace createdAt: number = 0;
  @Trace sortOrder: number = 0;
  /** 编辑已有日子时为 true */
  @Trace editing: boolean = false;

  static fromDate(date: SolarDate): string {
    const pad = (value: number): string => value < 10 ? `0${value}` : `${value}`;
    return `${date.year}-${pad(date.month)}-${pad(date.day)}`;
  }

  /** 新建：默认今天 +30 天，用默认提醒时间。 */
  static fresh(settings: AppSettings): EventForm {
    const form: EventForm = new EventForm();
    const base: CountdownEvent = emptyEvent();
    form.id = base.id;
    form.title = '';
    form.targetDate = EventForm.fromDate(fromDayNumber(toDayNumber(todayLocal()) + 30));
    form.remindDays = [0];
    form.remindTime = settings.defaultRemindTime;
    if (settings.defaultCoverId) {
      form.coverId = settings.defaultCoverId;
    }
    return form;
  }

  static fromEvent(event: CountdownEvent): EventForm {
    const form: EventForm = new EventForm();
    form.id = event.id;
    form.title = event.title;
    form.targetDate = event.targetDate;
    form.endDate = event.endDate || '';
    form.isLunar = event.isLunar;
    form.lunarYear = event.lunarYear;
    form.lunarMonth = event.lunarMonth;
    form.lunarDay = event.lunarDay;
    form.isLeapMonth = event.isLeapMonth;
    form.direction = event.direction;
    form.repeat = event.repeat;
    form.categoryId = event.categoryId;
    form.coverId = event.coverId;
    form.customBgPath = event.customBgPath;
    form.remindDays = event.remindDays.slice();
    form.remindTime = event.remindTime;
    form.pinned = event.pinned;
    form.note = event.note;
    form.checklist = event.checklist ? event.checklist.map((item: ChecklistItem): ChecklistItem => {
      return { id: item.id, text: item.text, done: item.done };
    }) : [];
    form.createdAt = event.createdAt;
    form.sortOrder = event.sortOrder;
    form.editing = true;
    return form;
  }

  toEvent(): CountdownEvent {
    const event: CountdownEvent = emptyEvent();
    event.id = this.id;
    event.title = this.title.trim();
    event.targetDate = this.targetDate;
    event.endDate = this.repeat === 'none' && this.endDate && this.endDate >= this.targetDate ? this.endDate : '';
    event.isLunar = this.isLunar;
    event.lunarYear = this.lunarYear;
    event.lunarMonth = this.lunarMonth;
    event.lunarDay = this.lunarDay;
    event.isLeapMonth = this.isLeapMonth;
    event.direction = this.direction;
    event.repeat = this.repeat;
    event.categoryId = this.categoryId;
    event.pinned = this.pinned;
    event.archived = false;
    event.coverId = this.coverId;
    event.customBgPath = this.coverId === 'photo' ? this.customBgPath : '';
    event.remindDays = this.remindDays.slice();
    event.remindTime = this.remindTime;
    event.note = this.note;
    event.checklist = this.checklist.map((item: ChecklistItem): ChecklistItem => {
      return { id: item.id, text: item.text, done: item.done };
    });
    event.createdAt = this.createdAt > 0 ? this.createdAt : Date.now();
    event.updatedAt = Date.now();
    event.sortOrder = this.sortOrder;
    return event;
  }

  /** 顶部预览卡用的计算结果。 */
  preview(settings: AppSettings): EventView {
    const event: CountdownEvent = this.toEvent();
    event.title = event.title || '给这个日子起个名字';
    return computeView(event, todayLocal(), settings.countFrom, settings.leapDayRule);
  }

  /** 用户在系统日期选择器里选了一个公历日。 */
  applySolarDate(year: number, month: number, day: number): void {
    const date: SolarDate = { year: year, month: month, day: day };
    this.targetDate = EventForm.fromDate(date);
    if (this.endDate && this.endDate < this.targetDate) {
      this.endDate = this.targetDate;
    }
    this.syncLunarFromDate();
  }

  /** 开启或关闭多天跨度结束日期（默认 +2 天共 3 天，自动切换为不重复）。 */
  setEndDateEnabled(enabled: boolean): void {
    if (!enabled) {
      this.endDate = '';
      return;
    }
    this.repeat = 'none';
    const start: SolarDate = parseDate(this.targetDate);
    const defaultEnd: SolarDate = fromDayNumber(toDayNumber(start) + 2);
    this.endDate = EventForm.fromDate(defaultEnd);
  }

  applyEndDate(year: number, month: number, day: number): void {
    const picked: string = EventForm.fromDate({ year: year, month: month, day: day });
    this.endDate = picked < this.targetDate ? this.targetDate : picked;
  }

  spanDaysCount(): number {
    if (!this.endDate || this.endDate < this.targetDate) {
      return 1;
    }
    return toDayNumber(parseDate(this.endDate)) - toDayNumber(parseDate(this.targetDate)) + 1;
  }

  /** 公历 ↔ 农历切换：日期本身不变，只是记录方式变了。 */
  setLunar(enabled: boolean): void {
    this.isLunar = enabled;
    this.syncLunarFromDate();
    if (enabled && this.repeat !== 'none' && this.repeat !== 'yearly') {
      this.repeat = 'yearly';
    }
  }

  private syncLunarFromDate(): void {
    const date: SolarDate = parseDate(this.targetDate);
    const converted = solarToLunar(date);
    if (converted) {
      this.lunarYear = converted.year;
      this.lunarMonth = converted.month;
      this.lunarDay = converted.day;
      this.isLeapMonth = converted.isLeap;
    }
  }

  /** 日期行右侧的文字：2026-12-20 · 公历 / 2027-02-06 · 农历 正月初一 */
  dateLabel(): string {
    const date: SolarDate = parseDate(this.targetDate);
    if (this.repeat === 'none' && this.endDate && this.endDate >= this.targetDate && this.spanDaysCount() > 1) {
      return `${this.targetDate} — ${this.endDate} · 共 ${this.spanDaysCount()} 天`;
    }
    const lunarText: string = this.isLunar
      ? ` · 农历 ${lunarDateText({ year: this.lunarYear, month: this.lunarMonth, day: this.lunarDay, isLeap: this.isLeapMonth })}`
      : ' · 公历';
    return `${this.targetDate}${lunarText} · ${formatDisplayDate(date).substring(11)}`;
  }

  toggleRemind(day: number): void {
    const index: number = this.remindDays.indexOf(day);
    if (index >= 0) {
      this.remindDays.splice(index, 1);
    } else {
      this.remindDays.push(day);
      this.remindDays.sort((a: number, b: number) => a - b);
    }
  }

  needsPro(): boolean {
    return isProCover(this.coverId);
  }
}
