import { EventDirection, EventRepeat } from '../common/Types';
import { SolarDate, clampLunarDate, fromDayNumber, lunarDateText, lunarMonthDays, lunarToSolar, solarToLunar, toDayNumber } from './LunarCalendar';
import { formatDate, weekdayIndex } from './DateCalc';

/**
 * 节日 / 场景模板库。模板只负责「预填表单」，日期规则在打开表单那一刻按今天解析，
 * 所以春节、除夕这类农历节日和考研这种「某月倒数第几个周日」的节日永远是对的。
 */

export type TemplateDateKind =
  'fixedSolar'
  | 'fixedLunar'
  | 'relativeDays'
  | 'monthlyDay'
  | 'kaoyan'
  | 'nthWeekday'
  | 'relativeLunar';

export interface TemplateDateRule {
  kind: TemplateDateKind;
  month: number;
  day: number;
  /** fixedLunar 用 */
  isLeap: boolean;
  /** relativeDays 用，可为负 */
  days: number;
  /** nthWeekday 用：0 = 周日 */
  weekday: number;
  nth: number;
}

export interface EventTemplate {
  id: string;
  title: string;
  emoji: string;
  categoryId: string;
  coverId: string;
  direction: EventDirection;
  repeat: EventRepeat;
  dateRule: TemplateDateRule;
  /** 分组：模板选择条按它分段 */
  group: string;
}

export interface TemplateDraft {
  title: string;
  categoryId: string;
  coverId: string;
  direction: EventDirection;
  repeat: EventRepeat;
  targetDate: string;
  isLunar: boolean;
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  isLeapMonth: boolean;
  /** 一句话说明（预填卡片 / 空状态模板卡用） */
  blurb: string;
}

function solarRule(month: number, day: number): TemplateDateRule {
  return { kind: 'fixedSolar', month: month, day: day, isLeap: false, days: 0, weekday: 0, nth: 0 };
}

function lunarRule(month: number, day: number, isLeap: boolean = false): TemplateDateRule {
  return { kind: 'fixedLunar', month: month, day: day, isLeap: isLeap, days: 0, weekday: 0, nth: 0 };
}

function kaoyanRule(): TemplateDateRule {
  return { kind: 'kaoyan', month: 12, day: 0, isLeap: false, days: 0, weekday: 0, nth: 0 };
}

function relativeRule(days: number): TemplateDateRule {
  return { kind: 'relativeDays', month: 0, day: 0, isLeap: false, days: days, weekday: 0, nth: 0 };
}

function relativeLunarRule(days: number): TemplateDateRule {
  return { kind: 'relativeLunar', month: 0, day: 0, isLeap: false, days: days, weekday: 0, nth: 0 };
}

function monthlyDayRule(day: number): TemplateDateRule {
  return { kind: 'monthlyDay', month: 0, day: day, isLeap: false, days: 0, weekday: 0, nth: 0 };
}

function nthWeekdayRule(month: number, weekday: number, nth: number): TemplateDateRule {
  return { kind: 'nthWeekday', month: month, day: 0, isLeap: false, days: 0, weekday: weekday, nth: nth };
}

export const EVENT_TEMPLATES: EventTemplate[] = [
  // 考试
  { id: 'kaoyan', title: '考研', emoji: '🎓', categoryId: 'exam', coverId: 'b_exam_night', direction: 'down',
    repeat: 'none', group: '考试', dateRule: kaoyanRule() },
  { id: 'gaokao', title: '高考', emoji: '📝', categoryId: 'exam', coverId: 'b_exam_star', direction: 'down',
    repeat: 'yearly', group: '考试', dateRule: solarRule(6, 7) },
  { id: 'finalExam', title: '期末考试', emoji: '📖', categoryId: 'exam', coverId: 'b_exam_ink', direction: 'down',
    repeat: 'none', group: '考试', dateRule: relativeRule(21) },
  // 纪念
  { id: 'together', title: '在一起', emoji: '💕', categoryId: 'love', coverId: 'i_love_heart', direction: 'up',
    repeat: 'yearly', group: '纪念', dateRule: relativeRule(-100) },
  { id: 'wedding', title: '结婚纪念日', emoji: '💍', categoryId: 'love', coverId: 'b_love_rose', direction: 'up',
    repeat: 'yearly', group: '纪念', dateRule: relativeRule(-365) },
  { id: 'valentine', title: '情人节', emoji: '🌹', categoryId: 'love', coverId: 'b_love_blush', direction: 'down',
    repeat: 'yearly', group: '纪念', dateRule: solarRule(2, 14) },
  { id: 'qixi', title: '七夕', emoji: '🎋', categoryId: 'love', coverId: 'b_love_plum', direction: 'down',
    repeat: 'yearly', group: '纪念', dateRule: lunarRule(7, 7) },
  // 生日
  { id: 'birthday', title: '生日', emoji: '🎂', categoryId: 'bday', coverId: 'i_bday_cake', direction: 'down',
    repeat: 'yearly', group: '生日', dateRule: relativeRule(30) },
  { id: 'birthdayLunar', title: '生日（农历）', emoji: '🎁', categoryId: 'bday', coverId: 'i_bday_gift',
    direction: 'down', repeat: 'yearly', group: '生日', dateRule: { kind: 'relativeLunar', month: 0, day: 0,
    isLeap: false, days: 30, weekday: 0, nth: 0 } as TemplateDateRule },
  // 节日（公历）
  { id: 'newYear', title: '元旦', emoji: '🎆', categoryId: 'fest', coverId: 'b_fest_crimson', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: solarRule(1, 1) },
  { id: 'womensDay', title: '妇女节', emoji: '🌷', categoryId: 'fest', coverId: 'b_fest_gold', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: solarRule(3, 8) },
  { id: 'mothersDay', title: '母亲节', emoji: '💐', categoryId: 'fest', coverId: 'b_love_blush', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: nthWeekdayRule(5, 0, 2) },
  { id: 'childrensDay', title: '儿童节', emoji: '🎈', categoryId: 'fest', coverId: 'b_bday_peach', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: solarRule(6, 1) },
  { id: 'fathersDay', title: '父亲节', emoji: '👔', categoryId: 'fest', coverId: 'b_work_graphite', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: nthWeekdayRule(6, 0, 3) },
  { id: 'teachersDay', title: '教师节', emoji: '🍎', categoryId: 'fest', coverId: 'b_exam_ink', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: solarRule(9, 10) },
  { id: 'nationalDay', title: '国庆节', emoji: '🇨🇳', categoryId: 'fest', coverId: 'b_fest_gold', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: solarRule(10, 1) },
  { id: 'halloween', title: '万圣夜', emoji: '🎃', categoryId: 'fest', coverId: 'b_work_sunny', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: solarRule(10, 31) },
  { id: 'christmas', title: '圣诞节', emoji: '🎄', categoryId: 'fest', coverId: 'b_fest_pine', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: solarRule(12, 25) },
  // 节日（农历）
  { id: 'springFestival', title: '春节', emoji: '🧧', categoryId: 'fest', coverId: 'i_fest_lantern', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: lunarRule(1, 1) },
  { id: 'lanternFestival', title: '元宵节', emoji: '🏮', categoryId: 'fest', coverId: 'i_fest_lantern', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: lunarRule(1, 15) },
  { id: 'dragonBoat', title: '端午节', emoji: '🐉', categoryId: 'fest', coverId: 'b_life_sage', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: lunarRule(5, 5) },
  { id: 'midAutumn', title: '中秋节', emoji: '🥮', categoryId: 'fest', coverId: 'i_fest_moon', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: lunarRule(8, 15) },
  { id: 'doubleNinth', title: '重阳节', emoji: '🍂', categoryId: 'fest', coverId: 'b_life_terra', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: lunarRule(9, 9) },
  { id: 'laba', title: '腊八节', emoji: '🥣', categoryId: 'fest', coverId: 'b_life_terra', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: lunarRule(12, 8) },
  { id: 'newYearsEve', title: '除夕', emoji: '🧨', categoryId: 'fest', coverId: 'i_fest_lantern', direction: 'down',
    repeat: 'yearly', group: '节日', dateRule: lunarRule(12, 30) },
  // 工作
  { id: 'payday', title: '发工资', emoji: '💰', categoryId: 'work', coverId: 'b_work_sunny', direction: 'down',
    repeat: 'monthly', group: '工作', dateRule: monthlyDayRule(10) },
  { id: 'launch', title: '项目上线', emoji: '🚀', categoryId: 'work', coverId: 'b_work_teal', direction: 'down',
    repeat: 'none', group: '工作', dateRule: relativeRule(14) },
  { id: 'resign', title: '离职倒计时', emoji: '🏖️', categoryId: 'life', coverId: 'i_trip_cloud', direction: 'down',
    repeat: 'none', group: '工作', dateRule: relativeRule(30) },
  // 生活
  { id: 'trip', title: '去旅行', emoji: '✈️', categoryId: 'trip', coverId: 'i_trip_cloud', direction: 'down',
    repeat: 'none', group: '生活', dateRule: relativeRule(10) },
  { id: 'fitness', title: '减重目标', emoji: '💪', categoryId: 'goal', coverId: 'b_goal_mint', direction: 'down',
    repeat: 'none', group: '生活', dateRule: relativeRule(90) },
  { id: 'savings', title: '存钱目标', emoji: '🐷', categoryId: 'goal', coverId: 'b_goal_field', direction: 'down',
    repeat: 'none', group: '生活', dateRule: relativeRule(180) },
  { id: 'reading', title: '读完一本书', emoji: '📚', categoryId: 'life', coverId: 'b_life_sage', direction: 'down',
    repeat: 'none', group: '生活', dateRule: relativeRule(30) }
];

/** 空状态四张模板卡：考研 / 在一起 / 生日 / 春节。 */
export const ONBOARDING_TEMPLATE_IDS: string[] = ['kaoyan', 'together', 'birthday', 'springFestival'];

export function findTemplate(id: string): EventTemplate | null {
  for (const template of EVENT_TEMPLATES) {
    if (template.id === id) {
      return template;
    }
  }
  return null;
}

/** 模板分组顺序，模板选择条按它切段。 */
export function templateGroups(): string[] {
  const groups: string[] = [];
  for (const template of EVENT_TEMPLATES) {
    if (groups.indexOf(template.group) < 0) {
      groups.push(template.group);
    }
  }
  return groups;
}

export function templatesOfGroup(group: string): EventTemplate[] {
  return EVENT_TEMPLATES.filter((template) => template.group === group);
}

/** 考研 = 12 月倒数第二个周日。 */
function kaoyanDate(year: number): SolarDate {
  const lastDay: SolarDate = { year: year, month: 12, day: 31 };
  const lastSunday: number = 31 - weekdayIndex(lastDay);
  const out: SolarDate = { year: year, month: 12, day: lastSunday - 7 };
  return out;
}

function nthWeekdayOfMonth(year: number, month: number, weekday: number, nth: number): SolarDate {
  const first: SolarDate = { year: year, month: month, day: 1 };
  const offset: number = (weekday - weekdayIndex(first) + 7) % 7;
  const out: SolarDate = { year: year, month: month, day: 1 + offset + 7 * (nth - 1) };
  return out;
}

function addDays(date: SolarDate, days: number): SolarDate {
  return fromDayNumber(toDayNumber(date) + days);
}

export function resolveTemplate(template: EventTemplate, today: SolarDate): TemplateDraft {
  const rule: TemplateDateRule = template.dateRule;
  let date: SolarDate = today;
  let isLunar: boolean = false;
  let lunarYear: number = 0;
  let lunarMonth: number = 0;
  let lunarDay: number = 0;
  let isLeapMonth: boolean = false;
  let blurb: string = '';
  if (rule.kind === 'relativeDays') {
    date = addDays(today, rule.days);
  } else if (rule.kind === 'monthlyDay') {
    date = { year: today.year, month: today.month, day: Math.min(rule.day, daysInMonthOf(today.year, today.month)) };
    if (toDayNumber(date) < toDayNumber(today)) {
      const nextMonth: SolarDate = today.month === 12
        ? { year: today.year + 1, month: 1, day: rule.day }
        : { year: today.year, month: today.month + 1, day: rule.day };
      date = nextMonth;
    }
    blurb = `每月 ${rule.day} 日`;
  } else if (rule.kind === 'kaoyan') {
    date = kaoyanDate(today.year);
    if (toDayNumber(date) < toDayNumber(today)) {
      date = kaoyanDate(today.year + 1);
    }
  } else if (rule.kind === 'nthWeekday') {
    date = nthWeekdayOfMonth(today.year, rule.month, rule.weekday, rule.nth);
    if (toDayNumber(date) < toDayNumber(today)) {
      date = nthWeekdayOfMonth(today.year + 1, rule.month, rule.weekday, rule.nth);
    }
  } else if (rule.kind === 'fixedLunar') {
    const lunarToday = solarToLunar(today);
    let lunarYearToUse: number = lunarToday ? lunarToday.year : today.year;
    for (let i: number = 0; i < 3; i++) {
      const solar = lunarToSolar(clampLunarDate(
        { year: lunarYearToUse, month: rule.month, day: rule.day, isLeap: rule.isLeap }, lunarYearToUse));
      if (solar && toDayNumber(solar) >= toDayNumber(today)) {
        date = solar;
        break;
      }
      lunarYearToUse++;
    }
    isLunar = true;
    lunarYear = lunarYearToUse;
    lunarMonth = rule.month;
    lunarDay = Math.min(rule.day, lunarDayCount(lunarYearToUse, rule.month, rule.isLeap));
    isLeapMonth = rule.isLeap;
    blurb = `农历 ${lunarDateText({ year: lunarYear, month: lunarMonth, day: lunarDay, isLeap: isLeapMonth })}`;
  } else if (rule.kind === 'relativeLunar') {
    const anchor: SolarDate = addDays(today, rule.days);
    const lunar = solarToLunar(anchor);
    isLunar = true;
    if (lunar) {
      lunarYear = lunar.year;
      lunarMonth = lunar.month;
      lunarDay = lunar.day;
      isLeapMonth = lunar.isLeap;
    }
    date = anchor;
    blurb = '支持农历 · 每年';
  } else {
    // fixedSolar
    let candidate: SolarDate = { year: today.year, month: rule.month, day: rule.day };
    if (toDayNumber(candidate) < toDayNumber(today)) {
      candidate = { year: today.year + 1, month: rule.month, day: rule.day };
    }
    date = candidate;
  }
  if (!blurb) {
    blurb = template.direction === 'up' ? '正数日 · 第 N 天' : `${date.month}月${date.day}日`;
  }
  const draft: TemplateDraft = {
    title: template.title,
    categoryId: template.categoryId,
    coverId: template.coverId,
    direction: template.direction,
    repeat: template.repeat,
    targetDate: formatDate(date),
    isLunar: isLunar,
    lunarYear: lunarYear,
    lunarMonth: lunarMonth,
    lunarDay: lunarDay,
    isLeapMonth: isLeapMonth,
    blurb: blurb
  };
  return draft;
}

function daysInMonthOf(year: number, month: number): number {
  if (month === 2) {
    const leap: boolean = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return leap ? 29 : 28;
  }
  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31;
}

/** 模板里农历月的天数（用来把「三十」兜底成真实日子）；该年没有这个闰月时按正常月份算。 */
function lunarDayCount(lunarYear: number, lunarMonth: number, isLeap: boolean): number {
  const days: number = lunarMonthDays(lunarYear, isLeap ? 12 : lunarMonth - 1);
  return days > 0 ? days : lunarMonthDays(lunarYear, lunarMonth - 1);
}
