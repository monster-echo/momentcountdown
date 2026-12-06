import { CountFromMode, CountdownEvent, LeapDayRule } from '../common/CoreTypes';
import { daysInMonth, formatDate, formatDisplayDate, isLeapYear, parseDate, resolveOccurrence } from './DateCore';
import {
  LunarDate,
  SolarDate,
  clampLunarDate,
  fromDayNumber,
  lunarTextOfSolar,
  lunarToSolar,
  solarToLunar,
  toDayNumber
} from './LunarCore';

/**
 * 纪念里程碑与倒计时关键节点自动推算（纯 TypeScript，零原生依赖）。
 *
 * - 纪念里程碑：100天 · 200天 · 300天 · 1周年 · 520天 · 666天 · 999天 · 1000天 · 1314天 · 3周年 · 5周年 · 10周年 · 10000天
 *   周年节点严格尊重农历（isLunar）与平年 2 月 29 日规则（leapDayRule）；天数节点严格尊重第 1 天 / 第 0 天起算（countFrom）。
 * - 倒数关键节点：距目标日 100天 · 60天 · 30天 · 14天 · 7天 · 3天 · 1天。
 */

export type MilestoneStatus = 'reached' | 'today' | 'upcoming';
export type MilestoneKind = 'days' | 'years' | 'checkpoint';

export interface MilestoneItem {
  id: string;
  kind: MilestoneKind;
  /** 展示名：100天 / 1周年 / 倒计时 30 天 */
  label: string;
  /** 一键存为倒数日时的默认标题后缀 */
  saveTitle: string;
  solar: SolarDate;
  solarDate: string;
  displayDate: string;
  lunarText: string;
  isLunar: boolean;
  /** 目标日距离今天的天数：负数已达成，0 今天，正数还有 N 天 */
  daysFromToday: number;
  status: MilestoneStatus;
  statusText: string;
}

interface SpecNode {
  kind: 'days' | 'years';
  value: number;
  label: string;
}

const ANNIVERSARY_NODES: SpecNode[] = [
  { kind: 'days', value: 100, label: '100天' },
  { kind: 'days', value: 200, label: '200天' },
  { kind: 'days', value: 300, label: '300天' },
  { kind: 'years', value: 1, label: '1周年' },
  { kind: 'days', value: 520, label: '520天' },
  { kind: 'days', value: 666, label: '666天' },
  { kind: 'days', value: 999, label: '999天' },
  { kind: 'days', value: 1000, label: '1000天' },
  { kind: 'days', value: 1314, label: '1314天' },
  { kind: 'years', value: 3, label: '3周年' },
  { kind: 'years', value: 5, label: '5周年' },
  { kind: 'years', value: 10, label: '10周年' },
  { kind: 'days', value: 10000, label: '10000天' }
];

export const COUNTDOWN_CHECKPOINT_DAYS: number[] = [100, 60, 30, 14, 7, 3, 1];

function resolveBaseLunar(event: CountdownEvent, base: SolarDate): LunarDate | null {
  if (event.lunarYear > 0 && event.lunarMonth > 0 && event.lunarDay > 0) {
    return {
      year: event.lunarYear,
      month: event.lunarMonth,
      day: event.lunarDay,
      isLeap: event.isLeapMonth
    };
  }
  return solarToLunar(base);
}

function resolveYearlySolar(
  event: CountdownEvent,
  base: SolarDate,
  years: number,
  leapDayRule: LeapDayRule
): SolarDate | null {
  if (event.isLunar) {
    const baseLunar: LunarDate | null = resolveBaseLunar(event, base);
    if (!baseLunar) {
      return null;
    }
    const targetYear: number = baseLunar.year + years;
    const clamped: LunarDate = clampLunarDate(baseLunar, targetYear);
    return lunarToSolar(clamped);
  }
  const targetYear: number = base.year + years;
  if (base.month === 2 && base.day === 29 && !isLeapYear(targetYear)) {
    return leapDayRule === 'mar1'
      ? { year: targetYear, month: 3, day: 1 }
      : { year: targetYear, month: 2, day: 28 };
  }
  return {
    year: targetYear,
    month: base.month,
    day: Math.min(base.day, daysInMonth(targetYear, base.month))
  };
}

function buildStatus(daysFromToday: number): MilestoneStatus {
  if (daysFromToday < 0) {
    return 'reached';
  }
  if (daysFromToday === 0) {
    return 'today';
  }
  return 'upcoming';
}

function buildStatusText(daysFromToday: number): string {
  if (daysFromToday < 0) {
    return '已达成';
  }
  if (daysFromToday === 0) {
    return '就是今天';
  }
  return `还有 ${daysFromToday} 天`;
}

/**
 * 计算正数日 / 纪念日 / 非重复起始日的 13 个关键里程碑（按公历日期先后排序）。
 */
export function computeAnniversaryMilestones(
  event: CountdownEvent,
  today: SolarDate,
  countFrom: CountFromMode = 'day1',
  leapDayRule: LeapDayRule = 'feb28'
): MilestoneItem[] {
  const base: SolarDate = parseDate(event.targetDate);
  const baseDayNum: number = toDayNumber(base);
  const todayNum: number = toDayNumber(today);
  const out: MilestoneItem[] = [];

  for (const node of ANNIVERSARY_NODES) {
    let targetSolar: SolarDate | null = null;
    let useLunar: boolean = false;
    if (node.kind === 'days') {
      const offset: number = countFrom === 'day1' ? node.value - 1 : node.value;
      targetSolar = fromDayNumber(baseDayNum + offset);
    } else {
      targetSolar = resolveYearlySolar(event, base, node.value, leapDayRule);
      useLunar = event.isLunar;
    }
    if (!targetSolar || targetSolar.year < 1900 || targetSolar.year > 2100) {
      continue;
    }
    const delta: number = toDayNumber(targetSolar) - todayNum;
    const lText: string = lunarTextOfSolar(targetSolar);
    const shortTitle: string = `${event.title} ${node.label}`.substring(0, 20);
    out.push({
      id: `${node.kind}_${node.value}`,
      kind: node.kind,
      label: node.label,
      saveTitle: shortTitle,
      solar: targetSolar,
      solarDate: formatDate(targetSolar),
      displayDate: formatDisplayDate(targetSolar),
      lunarText: lText ? `农历${lText}` : '',
      isLunar: useLunar,
      daysFromToday: delta,
      status: buildStatus(delta),
      statusText: buildStatusText(delta)
    });
  }

  out.sort((a: MilestoneItem, b: MilestoneItem) => toDayNumber(a.solar) - toDayNumber(b.solar));
  return out;
}

/**
 * 计算未来倒数日的冲刺节点：距目标日 100 / 60 / 30 / 14 / 7 / 3 / 1 天。
 */
export function computeCountdownCheckpoints(
  event: CountdownEvent,
  today: SolarDate,
  leapDayRule: LeapDayRule = 'feb28'
): MilestoneItem[] {
  const occurrence: SolarDate = resolveOccurrence(event, today, leapDayRule);
  const occNum: number = toDayNumber(occurrence);
  const todayNum: number = toDayNumber(today);
  const out: MilestoneItem[] = [];

  for (const remain of COUNTDOWN_CHECKPOINT_DAYS) {
    const cpNum: number = occNum - remain;
    const cpSolar: SolarDate = fromDayNumber(cpNum);
    if (cpSolar.year < 1900 || cpSolar.year > 2100) {
      continue;
    }
    const delta: number = cpNum - todayNum;
    const lText: string = lunarTextOfSolar(cpSolar);
    const label: string = `倒数 ${remain} 天`;
    const shortTitle: string = `${event.title}·${remain}天`.substring(0, 20);
    out.push({
      id: `cp_${remain}`,
      kind: 'checkpoint',
      label: label,
      saveTitle: shortTitle,
      solar: cpSolar,
      solarDate: formatDate(cpSolar),
      displayDate: formatDisplayDate(cpSolar),
      lunarText: lText ? `农历${lText}` : '',
      isLunar: false,
      daysFromToday: delta,
      status: buildStatus(delta),
      statusText: buildStatusText(delta)
    });
  }
  return out;
}
