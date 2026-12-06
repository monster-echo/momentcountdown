import {
  CountFromMode,
  CountdownEvent,
  DurationBreakdown,
  EventDirection,
  EventState,
  EventView,
  LeapDayRule,
  WeekStartDay
} from '../common/CoreTypes';
import {
  LunarDate,
  SolarDate,
  clampLunarDate,
  fromDayNumber,
  lunarDateText,
  lunarDayName,
  lunarMonthName,
  lunarTextOfSolar,
  lunarToSolar,
  solarToLunar,
  toDayNumber
} from './LunarCore';

/**
 * 日期、重复规则、单位切换、周年推算与日期计算器核心纯函数（零 ArkUI 依赖，宿主与设备共用）。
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

export function weekdayName(date: SolarDate): string {
  return WEEKDAY_NAMES[weekdayIndex(date)];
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
  const month: number = ((total % 12) + 12) % 12 + 1;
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
 * 两个日期之间的日历拆解（按自然月算，支持任意顺序传入）。
 * 2025-07-05 → 2026-07-04 是 0 年 11 个月 29 天；→ 2026-07-05 才满 1 年。
 */
export function breakdownDuration(base: SolarDate, target: SolarDate, days: number): DurationBreakdown {
  const lo: SolarDate = toDayNumber(base) <= toDayNumber(target) ? base : target;
  const hi: SolarDate = toDayNumber(base) <= toDayNumber(target) ? target : base;
  let years: number = Math.max(0, hi.year - lo.year);
  while (years > 0 && diffDays(addMonths(lo, years * 12), hi) < 0) {
    years--;
  }
  let months: number = 0;
  while (months < 11 && diffDays(addMonths(lo, years * 12 + months + 1), hi) >= 0) {
    months++;
  }
  const anchor: SolarDate = addMonths(lo, years * 12 + months);
  const monthRemainder: number = Math.max(0, diffDays(anchor, hi));
  const out: DurationBreakdown = {
    days: days,
    weeks: Math.floor(days / 7),
    weekRemainder: days % 7,
    totalMonths: years * 12 + months,
    monthRemainder: monthRemainder,
    years: years,
    months: months
  };
  return out;
}

/**
 * 详情页点击大数字切换单位：0 天 → 1 周+天 → 2 个月+天 → 3 年+个月。
 * 对倒数日、正数日、已过期日子统一生效，保证每次点击都有确定变化。
 */
export function formatUnitCycle(from: SolarDate, to: SolarDate, days: number, unitMode: number): string[] {
  const parts: DurationBreakdown = breakdownDuration(from, to, days);
  const mode: number = ((unitMode % 4) + 4) % 4;
  if (mode === 1) {
    if (parts.weeks > 0) {
      return [`${parts.weeks}`, parts.weekRemainder > 0 ? `周 ${parts.weekRemainder} 天` : '周'];
    }
    return ['0', `周 ${days} 天`];
  }
  if (mode === 2) {
    if (parts.totalMonths > 0) {
      return [`${parts.totalMonths}`, parts.monthRemainder > 0 ? `个月 ${parts.monthRemainder} 天` : '个月'];
    }
    return ['0', `个月 ${days} 天`];
  }
  if (mode === 3) {
    if (parts.years > 0) {
      return [`${parts.years}`, parts.months > 0 ? `年 ${parts.months} 个月` : '年'];
    }
    return ['0', parts.months > 0 ? `年 ${parts.months} 个月` : `年 ${days} 天`];
  }
  return [`${days}`, '天'];
}

export interface AnniversaryInfo {
  date: SolarDate;
  dateText: string;
  lunarText: string;
  years: number;
}

/**
 * 正数日 / 纪念日「下一个周年」推算：
 * - 农历事件（isLunar = true）：严格按农历月日逐年推算（含闰月与大小月兜底），不再误加 12 个公历月！
 * - 公历事件：按公历年推算，2 月 29 日遵守 leapDayRule。
 */
export function nextCountUpAnniversary(
  event: CountdownEvent,
  today: SolarDate,
  leapDayRule: LeapDayRule = 'feb28'
): AnniversaryInfo | null {
  const base: SolarDate = parseDate(event.targetDate);
  const todayNum: number = toDayNumber(today);
  if (event.isLunar) {
    let baseLunar: LunarDate | null = null;
    if (event.lunarYear > 0 && event.lunarMonth > 0 && event.lunarDay > 0) {
      baseLunar = {
        year: event.lunarYear,
        month: event.lunarMonth,
        day: event.lunarDay,
        isLeap: event.isLeapMonth
      };
    } else {
      baseLunar = solarToLunar(base);
    }
    if (!baseLunar) {
      return null;
    }
    const lunarToday: LunarDate | null = solarToLunar(today);
    const startYear: number = Math.max(lunarToday ? lunarToday.year : today.year, baseLunar.year + 1);
    for (let i: number = 0; i < 5; i++) {
      const targetYear: number = startYear + i;
      const clamped: LunarDate = clampLunarDate(baseLunar, targetYear);
      const solar: SolarDate | null = lunarToSolar(clamped);
      if (solar && toDayNumber(solar) >= todayNum && targetYear > baseLunar.year) {
        return {
          date: solar,
          dateText: formatDate(solar),
          lunarText: lunarDateText(clamped),
          years: targetYear - baseLunar.year
        };
      }
    }
    return null;
  }

  const startYear: number = Math.max(today.year, base.year + 1);
  for (let i: number = 0; i < 5; i++) {
    const year: number = startYear + i;
    let candidate: SolarDate;
    if (base.month === 2 && base.day === 29 && !isLeapYear(year)) {
      candidate = leapDayRule === 'mar1'
        ? { year: year, month: 3, day: 1 }
        : { year: year, month: 2, day: 28 };
    } else {
      candidate = { year: year, month: base.month, day: Math.min(base.day, daysInMonth(year, base.month)) };
    }
    if (toDayNumber(candidate) >= todayNum && year > base.year) {
      return {
        date: candidate,
        dateText: formatDate(candidate),
        lunarText: '',
        years: year - base.year
      };
    }
  }
  return null;
}

/** 把事件算成页面与卡片直接展示的视图。 */
export function computeView(event: CountdownEvent, today: SolarDate, countFrom: CountFromMode,
  leapDayRule: LeapDayRule): EventView {
  const base: SolarDate = parseDate(event.targetDate);
  const todayNumber: number = toDayNumber(today);
  const baseNumber: number = toDayNumber(base);

  const hasValidEnd: boolean = event.repeat === 'none' &&
    typeof event.endDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(event.endDate) &&
    event.endDate >= event.targetDate;
  const parsedEnd: SolarDate = hasValidEnd ? parseDate(event.endDate) : base;
  const endNumber: number = hasValidEnd ? toDayNumber(parsedEnd) : baseNumber;
  const isMultiDay: boolean = hasValidEnd && endNumber >= baseNumber && event.endDate !== '';
  const spanTotalDays: number = isMultiDay ? (endNumber - baseNumber + 1) : 0;
  const inSpan: boolean = isMultiDay && todayNumber >= baseNumber && todayNumber <= endNumber;
  const spanDayIndex: number = inSpan ? (todayNumber - baseNumber + 1) : 0;
  const spanRemainDays: number = inSpan ? (endNumber - todayNumber) : 0;
  const spanProgressPercent: number = inSpan && spanTotalDays > 0
    ? Math.max(1, Math.min(100, Math.round((spanDayIndex * 100) / spanTotalDays)))
    : 0;
  const spanStatusText: string = inSpan
    ? `进行中 · 第 ${spanDayIndex} / ${spanTotalDays} 天（还剩 ${spanRemainDays} 天结束）`
    : (isMultiDay ? `共 ${spanTotalDays} 天 · 结束于 ${formatDate(parsedEnd)}` : '');

  let occurrence: SolarDate = resolveOccurrence(event, today, leapDayRule);
  if (isMultiDay) {
    occurrence = inSpan || todayNumber > endNumber ? parsedEnd : base;
  }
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
  } else if (isMultiDay) {
    if (todayNumber < baseNumber) {
      state = 'future';
      days = baseNumber - todayNumber;
      captionText = '还有 · 天';
    } else if (inSpan) {
      if (spanRemainDays === 0) {
        state = 'today';
        days = 0;
        captionText = '';
      } else {
        state = 'future';
        days = spanRemainDays;
        captionText = '距结束 · 天';
      }
    } else {
      state = 'past';
      days = todayNumber - endNumber;
      captionText = '已过 · 可转正数';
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
  const lunarOfOccurrence = event.isLunar ? solarToLunar(isMultiDay ? base : occurrence) : null;
  const lunarText: string = lunarOfOccurrence ? lunarDateText(lunarOfOccurrence) : '';
  let dateText: string = formatDisplayDate(occurrence) + (lunarText ? ` · ${lunarText}` : '');
  if (isMultiDay && spanTotalDays > 1) {
    const endShort: string = parsedEnd.year === base.year
      ? `${pad2(parsedEnd.month)}.${pad2(parsedEnd.day)}`
      : `${parsedEnd.year}.${pad2(parsedEnd.month)}.${pad2(parsedEnd.day)}`;
    dateText = `${base.year}.${pad2(base.month)}.${pad2(base.day)} — ${endShort}（共 ${spanTotalDays} 天）`;
  }
  let occurrenceIndex: number = 0;
  if (event.repeat === 'yearly') {
    if (event.direction === 'up') {
      if (event.isLunar) {
        const nextAnn = nextCountUpAnniversary(event, today, leapDayRule);
        occurrenceIndex = nextAnn ? Math.max(1, nextAnn.years) : 1;
      } else {
        occurrenceIndex = breakdownDuration(base, today, Math.max(0, todayNumber - baseNumber)).years + 1;
      }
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
  if (inSpan) {
    progressPercent = spanProgressPercent;
  } else if (event.repeat === 'none' && totalDays > 0) {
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
    totalDays: totalDays,
    isMultiDay: isMultiDay,
    endSolar: isMultiDay ? parsedEnd : occurrence,
    inSpan: inSpan,
    spanDayIndex: spanDayIndex,
    spanTotalDays: spanTotalDays,
    spanRemainDays: spanRemainDays,
    spanProgressPercent: spanProgressPercent,
    spanStatusText: spanStatusText
  };
  return view;
}

/** 列表排序：置顶在前；其后进行中/今天最前，未来按生效日期由近到远，已过期排最后。 */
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
  const wa: number = a.state === 'past' ? 1e9 + a.days : (a.state === 'today' || a.inSpan ? -1 : toDayNumber(a.occurrence));
  const wb: number = b.state === 'past' ? 1e9 + b.days : (b.state === 'today' || b.inSpan ? -1 : toDayNumber(b.occurrence));
  if (wa !== wb) {
    return wa - wb;
  }
  return b.event.createdAt - a.event.createdAt;
}

// ------------------------------------------------------------------ 工具页：时光进度 & 日期计算器

export interface TimeProgressItem {
  id: string;
  title: string;
  percent: number;
  percentText: string;
  elapsedText: string;
  remainText: string;
}

export function computeTimeProgress(now: Date, weekStart: WeekStartDay): TimeProgressItem[] {
  const year: number = now.getFullYear();
  const month: number = now.getMonth() + 1;
  const day: number = now.getDate();
  const h: number = now.getHours();
  const m: number = now.getMinutes();
  const s: number = now.getSeconds();
  const today: SolarDate = { year: year, month: month, day: day };

  const secOfDay: number = h * 3600 + m * 60 + s;
  const dayFrac: number = secOfDay / 86400;
  const remMins: number = Math.max(0, 1440 - (h * 60 + m));
  const remH: number = Math.floor(remMins / 60);
  const remM: number = remMins % 60;

  const dayPct: number = clampPct(dayFrac * 100);

  const w: number = weekdayIndex(today);
  const dayInWeek: number = weekStart === 'sun' ? w : (w + 6) % 7;
  const weekPct: number = clampPct(((dayInWeek + dayFrac) / 7) * 100);
  const remWeekDays: number = 6 - dayInWeek;

  const dim: number = daysInMonth(year, month);
  const monthPct: number = clampPct((((day - 1) + dayFrac) / dim) * 100);

  const diy: number = isLeapYear(year) ? 366 : 365;
  const doy: number = toDayNumber(today) - toDayNumber({ year: year, month: 1, day: 1 }) + 1;
  const yearPct: number = clampPct((((doy - 1) + dayFrac) / diy) * 100);

  return [
    {
      id: 'day',
      title: '今日',
      percent: dayPct,
      percentText: `${dayPct.toFixed(1)}%`,
      elapsedText: `已过 ${h} 小时 ${m} 分`,
      remainText: `剩余 ${remH} 小时 ${remM} 分`
    },
    {
      id: 'week',
      title: weekStart === 'sun' ? '本周（周日起）' : '本周（周一起）',
      percent: weekPct,
      percentText: `${weekPct.toFixed(1)}%`,
      elapsedText: `第 ${dayInWeek + 1} / 7 天`,
      remainText: `剩余 ${remWeekDays} 天 ${remH} 小时`
    },
    {
      id: 'month',
      title: `${month} 月`,
      percent: monthPct,
      percentText: `${monthPct.toFixed(1)}%`,
      elapsedText: `第 ${day} / ${dim} 天`,
      remainText: `剩余 ${dim - day} 天`
    },
    {
      id: 'year',
      title: `${year} 年`,
      percent: yearPct,
      percentText: `${yearPct.toFixed(1)}%`,
      elapsedText: `第 ${doy} / ${diy} 天`,
      remainText: `剩余 ${diy - doy} 天`
    }
  ];
}

function clampPct(val: number): number {
  if (val < 0) return 0;
  if (val > 100) return 100;
  return Math.round(val * 10) / 10;
}

export interface DateIntervalResult {
  signedDays: number;
  absDays: number;
  breakdown: DurationBreakdown;
  ymdText: string;
  weeksText: string;
  startDisplay: string;
  startLunar: string;
  endDisplay: string;
  endLunar: string;
}

export function calculateDateInterval(start: SolarDate, end: SolarDate): DateIntervalResult {
  const signed: number = diffDays(start, end);
  const abs: number = Math.abs(signed);
  const bd: DurationBreakdown = breakdownDuration(start, end, abs);
  const parts: string[] = [];
  if (bd.years > 0) {
    parts.push(`${bd.years} 年`);
  }
  if (bd.months > 0) {
    parts.push(`${bd.months} 个月`);
  }
  if (bd.monthRemainder > 0 || parts.length === 0) {
    parts.push(`${bd.monthRemainder} 天`);
  }
  const weeksText: string = bd.weeks > 0
    ? (bd.weekRemainder > 0 ? `${bd.weeks} 周 ${bd.weekRemainder} 天` : `${bd.weeks} 周`)
    : `${abs} 天`;
  const sLunar: string = lunarTextOfSolar(start);
  const eLunar: string = lunarTextOfSolar(end);
  return {
    signedDays: signed,
    absDays: abs,
    breakdown: bd,
    ymdText: parts.join(' '),
    weeksText: weeksText,
    startDisplay: formatDisplayDate(start),
    startLunar: sLunar ? `农历${sLunar}` : '',
    endDisplay: formatDisplayDate(end),
    endLunar: eLunar ? `农历${eLunar}` : ''
  };
}

export interface DateOffsetResult {
  target: SolarDate;
  targetDate: string;
  displayText: string;
  weekdayText: string;
  lunarText: string;
}

export function calculateDateOffset(base: SolarDate, offsetDays: number): DateOffsetResult {
  const safeOffset: number = Math.max(-36500, Math.min(36500, Math.trunc(offsetDays)));
  const target: SolarDate = fromDayNumber(toDayNumber(base) + safeOffset);
  const lText: string = lunarTextOfSolar(target);
  return {
    target: target,
    targetDate: formatDate(target),
    displayText: formatDisplayDate(target),
    weekdayText: WEEKDAY_NAMES[weekdayIndex(target)],
    lunarText: lText ? `农历${lText}` : ''
  };
}

// ------------------------------------------------------------------ 首页倒数日历月视图投影

export type CalendarHitKind = 'target' | 'span' | 'weekly' | 'monthly' | 'yearly' | 'anniversary';

export interface CalendarEventHit {
  eventId: string;
  title: string;
  categoryId: string;
  direction: EventDirection;
  kind: CalendarHitKind;
  /** 在月历下方展示的简短说明，如「目标日」「第 2/5 天」「第 3 周年」「每周重复」 */
  badgeText: string;
  spanDayIndex: number;
  spanTotalDays: number;
}

export interface CalendarDayCell {
  /** 是否属于当前月（false 表示首尾行补齐空白格） */
  inMonth: boolean;
  date: SolarDate;
  isoDate: string;
  day: number;
  isToday: boolean;
  /** 节气 / 节日优先，否则显示精简农历（初一显示月名，其余显示初二..三十） */
  subLabel: string;
  /** subLabel 是否为节气或节日高亮词 */
  isSpecialLabel: boolean;
  hits: CalendarEventHit[];
}

export interface CalendarMonthGrid {
  year: number;
  month: number;
  weekdayHeaders: string[];
  /** 按每行 7 列切分好的周数组（4～6 行） */
  weeks: CalendarDayCell[][];
}

function matchesYearlyOnDate(
  event: CountdownEvent,
  base: SolarDate,
  candidate: SolarDate,
  candidateLunar: LunarDate | null,
  leapDayRule: LeapDayRule
): number {
  const candNum: number = toDayNumber(candidate);
  const baseNum: number = toDayNumber(base);
  if (candNum < baseNum) {
    return -1;
  }
  if (event.isLunar) {
    if (!candidateLunar) {
      return -1;
    }
    const baseLunar: LunarDate | null = event.lunarYear > 0 && event.lunarMonth > 0 && event.lunarDay > 0
      ? { year: event.lunarYear, month: event.lunarMonth, day: event.lunarDay, isLeap: event.isLeapMonth }
      : solarToLunar(base);
    if (!baseLunar || candidateLunar.year < baseLunar.year) {
      return -1;
    }
    const clamped: LunarDate = clampLunarDate(baseLunar, candidateLunar.year);
    if (candidateLunar.month === clamped.month &&
      candidateLunar.day === clamped.day &&
      candidateLunar.isLeap === clamped.isLeap) {
      return candidateLunar.year - baseLunar.year;
    }
    return -1;
  }
  if (candidate.year < base.year) {
    return -1;
  }
  let targetMonth: number = base.month;
  let targetDay: number = base.day;
  if (base.month === 2 && base.day === 29 && !isLeapYear(candidate.year)) {
    if (leapDayRule === 'mar1') {
      targetMonth = 3;
      targetDay = 1;
    } else {
      targetMonth = 2;
      targetDay = 28;
    }
  } else {
    targetDay = Math.min(base.day, daysInMonth(candidate.year, base.month));
  }
  if (candidate.month === targetMonth && candidate.day === targetDay) {
    return candidate.year - base.year;
  }
  return -1;
}

/**
 * 判断单个事件在指定公历日 candidate 是否发生（涵盖单日倒数/正数、多天跨度 [targetDate..endDate]、
 * 每周/每月/每年重复以及正数日周年纪念）。
 */
export function projectEventOnDate(
  event: CountdownEvent,
  candidate: SolarDate,
  leapDayRule: LeapDayRule = 'feb28',
  candidateLunarOverride?: LunarDate | null
): CalendarEventHit | null {
  if (event.archived || !event.targetDate) {
    return null;
  }
  const base: SolarDate = parseDate(event.targetDate);
  const baseNum: number = toDayNumber(base);
  const candNum: number = toDayNumber(candidate);

  // 1. 多天跨度事件（repeat === 'none' 且 endDate >= targetDate）
  if (event.repeat === 'none' && event.endDate && /^\d{4}-\d{2}-\d{2}$/.test(event.endDate) && event.endDate >= event.targetDate) {
    const endSolar: SolarDate = parseDate(event.endDate);
    const endNum: number = toDayNumber(endSolar);
    const spanTotal: number = endNum - baseNum + 1;
    if (candNum >= baseNum && candNum <= endNum) {
      const idx: number = candNum - baseNum + 1;
      const badge: string = spanTotal > 1 ? `第 ${idx} / ${spanTotal} 天` : (event.direction === 'up' ? '起始日' : '目标日');
      return {
        eventId: event.id,
        title: event.title,
        categoryId: event.categoryId,
        direction: event.direction,
        kind: idx === 1 ? 'target' : 'span',
        badgeText: badge,
        spanDayIndex: idx,
        spanTotalDays: spanTotal
      };
    }
    return null;
  }

  // 2. 不重复单日事件（正数日在后续周年也给出周年提示）
  if (event.repeat === 'none') {
    if (candNum === baseNum) {
      return {
        eventId: event.id,
        title: event.title,
        categoryId: event.categoryId,
        direction: event.direction,
        kind: 'target',
        badgeText: event.direction === 'up' ? '起始日' : '目标日',
        spanDayIndex: 0,
        spanTotalDays: 0
      };
    }
    if (event.direction === 'up' && candNum > baseNum) {
      const candLunar: LunarDate | null = candidateLunarOverride !== undefined
        ? candidateLunarOverride : solarToLunar(candidate);
      const yearsDiff: number = matchesYearlyOnDate(event, base, candidate, candLunar, leapDayRule);
      if (yearsDiff > 0) {
        return {
          eventId: event.id,
          title: event.title,
          categoryId: event.categoryId,
          direction: event.direction,
          kind: 'anniversary',
          badgeText: event.categoryId === 'bday' ? `${yearsDiff} 周岁` : `第 ${yearsDiff} 周年`,
          spanDayIndex: 0,
          spanTotalDays: 0
        };
      }
    }
    return null;
  }

  // 3. 每周重复
  if (event.repeat === 'weekly') {
    if (candNum >= baseNum && (candNum - baseNum) % 7 === 0) {
      return {
        eventId: event.id,
        title: event.title,
        categoryId: event.categoryId,
        direction: event.direction,
        kind: candNum === baseNum ? 'target' : 'weekly',
        badgeText: candNum === baseNum ? '首次目标日' : '每周重复',
        spanDayIndex: 0,
        spanTotalDays: 0
      };
    }
    return null;
  }

  // 4. 每月重复
  if (event.repeat === 'monthly') {
    const targetDay: number = Math.min(base.day, daysInMonth(candidate.year, candidate.month));
    if (candNum >= baseNum && candidate.day === targetDay) {
      return {
        eventId: event.id,
        title: event.title,
        categoryId: event.categoryId,
        direction: event.direction,
        kind: candNum === baseNum ? 'target' : 'monthly',
        badgeText: '每月重复',
        spanDayIndex: 0,
        spanTotalDays: 0
      };
    }
    return null;
  }

  // 5. 每年重复（公历或农历）
  const candLunar: LunarDate | null = candidateLunarOverride !== undefined
    ? candidateLunarOverride : solarToLunar(candidate);
  const yearsDiff: number = matchesYearlyOnDate(event, base, candidate, candLunar, leapDayRule);
  if (yearsDiff >= 0) {
    let badge: string = '每年重复';
    if (yearsDiff === 0) {
      badge = event.direction === 'up' ? '起始日' : '目标日';
    } else if (event.categoryId === 'bday') {
      badge = `${yearsDiff} 周岁生日`;
    } else if (event.direction === 'up' || event.categoryId === 'love') {
      badge = `第 ${yearsDiff} 周年`;
    }
    return {
      eventId: event.id,
      title: event.title,
      categoryId: event.categoryId,
      direction: event.direction,
      kind: yearsDiff === 0 ? 'target' : (event.direction === 'up' ? 'anniversary' : 'yearly'),
      badgeText: badge,
      spanDayIndex: 0,
      spanTotalDays: 0
    };
  }
  return null;
}

/** 获取在指定日期发生的所有事件命中项。 */
export function eventsOccurringOnDate(
  events: CountdownEvent[],
  candidate: SolarDate,
  leapDayRule: LeapDayRule = 'feb28'
): CalendarEventHit[] {
  const candLunar: LunarDate | null = solarToLunar(candidate);
  const hits: CalendarEventHit[] = [];
  for (const ev of events) {
    const hit: CalendarEventHit | null = projectEventOnDate(ev, candidate, leapDayRule, candLunar);
    if (hit) {
      hits.push(hit);
    }
  }
  return hits;
}

function emptyCalendarCell(): CalendarDayCell {
  return {
    inMonth: false,
    date: { year: 1970, month: 1, day: 1 },
    isoDate: '',
    day: 0,
    isToday: false,
    subLabel: '',
    isSpecialLabel: false,
    hits: []
  };
}

/**
 * 构建指定年月的完整月历网格（遵循周一 / 周日起始偏好，并合并农历、节气/节日标签与事件命中点）。
 */
export function buildMonthCalendarGrid(
  year: number,
  month: number,
  events: CountdownEvent[],
  today: SolarDate,
  weekStart: WeekStartDay = 'mon',
  leapDayRule: LeapDayRule = 'feb28',
  specialLabelFn?: (date: SolarDate) => string
): CalendarMonthGrid {
  const headers: string[] = weekStart === 'sun'
    ? ['日', '一', '二', '三', '四', '五', '六']
    : ['一', '二', '三', '四', '五', '六', '日'];

  const firstDate: SolarDate = { year: year, month: month, day: 1 };
  const firstW: number = weekdayIndex(firstDate); // 0 = Sun .. 6 = Sat
  const leadingBlanks: number = weekStart === 'sun' ? firstW : (firstW + 6) % 7;
  const dim: number = daysInMonth(year, month);

  const cells: CalendarDayCell[] = [];
  for (let i: number = 0; i < leadingBlanks; i++) {
    cells.push(emptyCalendarCell());
  }

  for (let d: number = 1; d <= dim; d++) {
    const cur: SolarDate = { year: year, month: month, day: d };
    const iso: string = formatDate(cur);
    const isToday: boolean = cur.year === today.year && cur.month === today.month && cur.day === today.day;
    const lunar: LunarDate | null = solarToLunar(cur);
    const lunarShort: string = lunar
      ? (lunar.day === 1 ? lunarMonthName(lunar) : lunarDayName(lunar.day))
      : '';
    const special: string = specialLabelFn ? specialLabelFn(cur) : '';
    const hits: CalendarEventHit[] = [];
    for (const ev of events) {
      const hit: CalendarEventHit | null = projectEventOnDate(ev, cur, leapDayRule, lunar);
      if (hit) {
        hits.push(hit);
      }
    }
    cells.push({
      inMonth: true,
      date: cur,
      isoDate: iso,
      day: d,
      isToday: isToday,
      subLabel: special !== '' ? special : lunarShort,
      isSpecialLabel: special !== '',
      hits: hits
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push(emptyCalendarCell());
  }

  const weeks: CalendarDayCell[][] = [];
  for (let i: number = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return {
    year: year,
    month: month,
    weekdayHeaders: headers,
    weeks: weeks
  };
}
