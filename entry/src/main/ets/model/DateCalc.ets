import {
  CountFromMode,
  CountdownEvent,
  DurationBreakdown,
  EventState,
  EventView,
  LeapDayRule
} from '../common/Types';
import {
  SolarDate,
  clampLunarDate,
  fromDayNumber,
  lunarDateText,
  lunarToSolar,
  solarToLunar,
  toDayNumber
} from './LunarCalendar';

/**
 * 日期与重复规则：全部是纯函数，不依赖 ArkUI，页面、桌面卡片进程、代理提醒共用同一份口径。
 *
 * 天数一律用「本地自然日的公历日期 → UTC 日序」相减，不受时区、夏令时影响；
 * 「今天」由调用方按设备时区取好传入，方便测试与跨零点刷新。
 */

const WEEKDAY_NAMES: string[] = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

export function todayLocal(): SolarDate {
  const now: Date = new Date();
  const out: SolarDate = { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  return out;
}

export function parseDate(text: string): SolarDate {
  const parts: string[] = text.split('-');
  const out: SolarDate = {
    year: Number(parts[0]) || 1970,
    month: Number(parts[1]) || 1,
    day: Number(parts[2]) || 1
  };
  return out;
}

export function formatDate(date: SolarDate): string {
  return `${date.year}-${pad2(date.month)}-${pad2(date.day)}`;
}

function pad2(value: number): string {
  return value < 10 ? `0${value}` : `${value}`;
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    return isLeapYear(year) ? 29 : 28;
  }
  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31;
}

/** 0 = 周日 … 6 = 周六 */
export function weekdayIndex(date: SolarDate): number {
  const dayNumber: number = toDayNumber(date);
  return ((dayNumber % 7) + 7 + 4) % 7;
}

/** 2026.12.20 周日 */
export function formatDisplayDate(date: SolarDate): string {
  return `${date.year}.${pad2(date.month)}.${pad2(date.day)} ${WEEKDAY_NAMES[weekdayIndex(date)]}`;
}

/** 12月20日 周日（海报与卡片用，省去年份） */
export function formatShortDate(date: SolarDate): string {
  return `${date.month}月${date.day}日 ${WEEKDAY_NAMES[weekdayIndex(date)]}`;
}

/** 给日期加 n 个月，日超出目标月时取该月最后一天。 */
export function addMonths(date: SolarDate, n: number): SolarDate {
  const total: number = date.year * 12 + (date.month - 1) + n;
  const year: number = Math.floor(total / 12);
  const month: number = (total % 12) + 1;
  const out: SolarDate = { year: year, month: month, day: Math.min(date.day, daysInMonth(year, month)) };
  return out;
}

export function diffDays(from: SolarDate, to: SolarDate): number {
  return toDayNumber(to) - toDayNumber(from);
}

/** 创建时间戳 → 当天零点的日期。 */
export function dateOfTimestamp(ms: number): SolarDate {
  const date: Date = new Date(ms);
  const out: SolarDate = { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
  return out;
}

/**
 * 解析「当前生效的目标日」。
 * - none：就是库里那天；
 * - weekly / monthly：今天或之后的最近一次；
 * - yearly：今年起第一次 ≥ 今天的日期（起始年不早于原始日期所在年）。
 *   2 月 29 日按 leapDayRule 回退；农历按农历年逐年换算，闰月 / 三十遇小月自动兜底。
 */
export function resolveOccurrence(event: CountdownEvent, today: SolarDate, leapDayRule: LeapDayRule): SolarDate {
  const base: SolarDate = parseDate(event.targetDate);
  if (event.direction === 'up' || event.repeat === 'none') {
    return base;
  }
  const todayNumber: number = toDayNumber(today);
  const baseNumber: number = toDayNumber(base);
  if (baseNumber >= todayNumber) {
    return base;
  }
  if (event.repeat === 'weekly') {
    const overdue: number = (todayNumber - baseNumber) % 7;
    return fromDayNumber(todayNumber + (7 - overdue) % 7);
  }
  if (event.repeat === 'monthly') {
    let year: number = today.year;
    let month: number = today.month;
    for (let i: number = 0; i < 24; i++) {
      const candidate: SolarDate = {
        year: year,
        month: month,
        day: Math.min(base.day, daysInMonth(year, month))
      };
      if (toDayNumber(candidate) >= todayNumber) {
        return candidate;
      }
      month++;
      if (month > 12) {
        month = 1;
        year++;
      }
    }
    return base;
  }
  // yearly
  if (event.isLunar) {
    const lunarToday = solarToLunar(today);
    let lunarYear: number = Math.max(lunarToday ? lunarToday.year : today.year, event.lunarYear);
    for (let i: number = 0; i < 4; i++) {
      const target = clampLunarDate(
        { year: lunarYear, month: event.lunarMonth, day: event.lunarDay, isLeap: event.isLeapMonth }, lunarYear);
      const solar = lunarToSolar(target);
      if (solar && toDayNumber(solar) >= todayNumber) {
        return solar;
      }
      lunarYear++;
    }
    return base;
  }
  for (let i: number = 0; i < 4; i++) {
    const year: number = Math.max(today.year + i, base.year);
    if (base.month === 2 && base.day === 29 && !isLeapYear(year)) {
      const candidate: SolarDate = leapDayRule === 'mar1'
        ? { year: year, month: 3, day: 1 }
        : { year: year, month: 2, day: 28 };
      if (toDayNumber(candidate) >= todayNumber) {
        return candidate;
      }
      continue;
    }
    const candidate: SolarDate = { year: year, month: base.month, day: base.day };
    if (toDayNumber(candidate) >= todayNumber) {
      return candidate;
    }
  }
  return base;
}

/**
 * 正数日的时间拆解（按日历算，不是 30.44 的近似值）。
 * 2025-07-05 → 2026-07-04 是 0 年 11 个月 29 天；→ 2026-07-05 才满 1 年。
 */
export function breakdownDuration(base: SolarDate, today: SolarDate, days: number): DurationBreakdown {
  let years: number = Math.max(0, today.year - base.year);
  while (years > 0 && diffDays(addMonths(base, years * 12), today) < 0) {
    years--;
  }
  let months: number = 0;
  while (months < 11 && diffDays(addMonths(base, years * 12 + months + 1), today) >= 0) {
    months++;
  }
  const out: DurationBreakdown = {
    days: days,
    weeks: Math.floor(days / 7),
    weekRemainder: days % 7,
    totalMonths: years * 12 + months,
    years: years,
    months: months
  };
  return out;
}

/** 把事件算成页面与卡片直接展示的视图。 */
export function computeView(event: CountdownEvent, today: SolarDate, countFrom: CountFromMode,
  leapDayRule: LeapDayRule): EventView {
  const base: SolarDate = parseDate(event.targetDate);
  const occurrence: SolarDate = resolveOccurrence(event, today, leapDayRule);
  const todayNumber: number = toDayNumber(today);
  const baseNumber: number = toDayNumber(base);
  const occurrenceNumber: number = toDayNumber(occurrence);
  let state: EventState = 'future';
  let days: number = 0;
  let captionText: string = '';
  if (event.direction === 'up') {
    if (todayNumber < baseNumber) {
      state = 'upPending';
      days = baseNumber - todayNumber;
      captionText = '还有 · 天';
    } else {
      state = 'up';
      days = todayNumber - baseNumber + (countFrom === 'day1' ? 1 : 0);
      captionText = '已经 · 天';
    }
  } else {
    days = occurrenceNumber - todayNumber;
    if (days > 0) {
      state = 'future';
      captionText = '还有 · 天';
    } else if (days === 0) {
      state = 'today';
      days = 0;
      captionText = '';
    } else {
      state = 'past';
      days = -days;
      captionText = '已过 · 可转正数';
    }
  }
  const numberText: string = state === 'today' ? '今天' : `${days}`;
  const lunarOfOccurrence = event.isLunar ? solarToLunar(occurrence) : null;
  const lunarText: string = lunarOfOccurrence ? lunarDateText(lunarOfOccurrence) : '';
  const dateText: string = formatDisplayDate(occurrence) + (lunarText ? ` · ${lunarText}` : '');
  let occurrenceIndex: number = 0;
  if (event.repeat === 'yearly') {
    if (event.direction === 'up') {
      occurrenceIndex = breakdownDuration(base, today, Math.max(0, todayNumber - baseNumber)).years + 1;
    } else if (event.isLunar) {
      occurrenceIndex = (lunarOfOccurrence ? lunarOfOccurrence.year : event.lunarYear) - event.lunarYear + 1;
    } else {
      occurrenceIndex = occurrence.year - base.year + 1;
    }
  }
  const createdDate: SolarDate = dateOfTimestamp(event.createdAt);
  const totalDays: number = occurrenceNumber - toDayNumber(createdDate);
  const elapsedDays: number = todayNumber - toDayNumber(createdDate);
  let progressPercent: number = 0;
  if (event.repeat === 'none' && totalDays > 0) {
    progressPercent = Math.max(0, Math.min(100, Math.round(elapsedDays * 100 / totalDays)));
  }
  const view: EventView = {
    event: event,
    occurrence: occurrence,
    base: base,
    state: state,
    days: days,
    numberText: numberText,
    unitText: '天',
    captionText: captionText,
    dateText: dateText,
    lunarText: lunarText,
    occurrenceIndex: occurrenceIndex,
    progressPercent: progressPercent,
    elapsedDays: elapsedDays,
    totalDays: totalDays
  };
  return view;
}

/** 列表排序：置顶在前；其后按生效日期由近到远，已过期排最后，正数日按起始日由近到远。 */
export function compareEvents(a: EventView, b: EventView): number {
  const pa: number = a.event.pinned ? 0 : 1;
  const pb: number = b.event.pinned ? 0 : 1;
  if (pa !== pb) {
    return pa - pb;
  }
  if (a.event.sortOrder !== b.event.sortOrder && (a.event.sortOrder !== 0 || b.event.sortOrder !== 0)) {
    const sa: number = a.event.sortOrder === 0 ? 1e9 : a.event.sortOrder;
    const sb: number = b.event.sortOrder === 0 ? 1e9 : b.event.sortOrder;
    return sa - sb;
  }
  const wa: number = a.state === 'past' ? 1e9 + a.days : a.state === 'today' ? -1 : toDayNumber(a.occurrence);
  const wb: number = b.state === 'past' ? 1e9 + b.days : b.state === 'today' ? -1 : toDayNumber(b.occurrence);
  if (wa !== wb) {
    return wa - wb;
  }
  return b.event.createdAt - a.event.createdAt;
}
