import { CountdownEvent, LeapDayRule } from '../common/CoreTypes';
import { daysInMonth, formatDate, isLeapYear, parseDate, weekdayName } from './DateCore';
import {
  LunarDate,
  SolarDate,
  clampLunarDate,
  lunarDateText,
  lunarToSolar,
  solarToLunar,
  toDayNumber
} from './LunarCore';

/**
 * 生日与纪念日档案卡：天干地支纪年、十二生肖（按农历年精确划分）、十二星座（按公历月日精确划分）与周岁 / 周年推算。
 * 纯离线 TypeScript，零外部依赖，宿主机与设备共用。
 */

const HEAVENLY_STEMS: string[] = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const EARTHLY_BRANCHES: string[] = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const ZODIAC_ANIMALS: string[] = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];

export interface GanZhiZodiac {
  lunarYear: number;
  stem: string;
  branch: string;
  ganZhiYear: string;
  zodiac: string;
  fullText: string;
}

export interface AlmanacProfile {
  solar: SolarDate;
  solarDate: string;
  weekday: string;
  lunarYear: number;
  lunarText: string;
  ganZhiYear: string;
  zodiac: string;
  ganZhiZodiac: string;
  constellation: string;
  /** 距离 refToday 已满的整年数（周岁 / 已满周年）；未传 refToday 或早于起始日时为 0 */
  fullYears: number;
  /** 精简元数据摘要：农历八月十五 · 丙午年 · 生肖马 · 天蝎座 · 周日 */
  summaryLine: string;
}

/** 按农历年（正月初一分界）精确计算天干地支与十二生肖。例如 2026 农历年 -> 丙午年 · 生肖马。 */
export function ganZhiAndZodiacOfLunarYear(lunarYear: number): GanZhiZodiac {
  const stemIdx: number = (((lunarYear - 4) % 10) + 10) % 10;
  const branchIdx: number = (((lunarYear - 4) % 12) + 12) % 12;
  const stem: string = HEAVENLY_STEMS[stemIdx];
  const branch: string = EARTHLY_BRANCHES[branchIdx];
  const zodiac: string = ZODIAC_ANIMALS[branchIdx];
  const ganZhiYear: string = `${stem}${branch}年`;
  return {
    lunarYear: lunarYear,
    stem: stem,
    branch: branch,
    ganZhiYear: ganZhiYear,
    zodiac: zodiac,
    fullText: `${ganZhiYear} · 生肖${zodiac}`
  };
}

/** 按公历月日精确划分十二星座。 */
export function constellationOfSolar(month: number, day: number): string {
  switch (month) {
    case 1:
      return day < 20 ? '摩羯座' : '水瓶座';
    case 2:
      return day < 19 ? '水瓶座' : '双鱼座';
    case 3:
      return day < 21 ? '双鱼座' : '白羊座';
    case 4:
      return day < 20 ? '白羊座' : '金牛座';
    case 5:
      return day < 21 ? '金牛座' : '双子座';
    case 6:
      return day < 22 ? '双子座' : '巨蟹座';
    case 7:
      return day < 23 ? '巨蟹座' : '狮子座';
    case 8:
      return day < 23 ? '狮子座' : '处女座';
    case 9:
      return day < 23 ? '处女座' : '天秤座';
    case 10:
      return day < 24 ? '天秤座' : '天蝎座';
    case 11:
      return day < 23 ? '天蝎座' : '射手座';
    case 12:
      return day < 22 ? '射手座' : '摩羯座';
    default:
      return '摩羯座';
  }
}

/**
 * 推算从起始日 origin 到 refToday 已满的整年数（周岁 / 满 N 周年）。
 * 支持公历（含 2 月 29 日平年规则）与农历（含闰月与大小月兜底）。
 */
export function computeFullYears(
  origin: SolarDate,
  refToday: SolarDate,
  isLunar: boolean = false,
  originLunar: LunarDate | null = null,
  leapDayRule: LeapDayRule = 'feb28'
): number {
  const originNum: number = toDayNumber(origin);
  const todayNum: number = toDayNumber(refToday);
  if (todayNum <= originNum) {
    return 0;
  }
  if (isLunar) {
    const baseLunar: LunarDate | null = originLunar ?? solarToLunar(origin);
    const todayLunar: LunarDate | null = solarToLunar(refToday);
    if (baseLunar && todayLunar) {
      let years: number = todayLunar.year - baseLunar.year;
      if (years <= 0) {
        return 0;
      }
      const thisYearLunar: LunarDate = clampLunarDate(baseLunar, todayLunar.year);
      const thisYearSolar: SolarDate | null = lunarToSolar(thisYearLunar);
      if (thisYearSolar && todayNum < toDayNumber(thisYearSolar)) {
        years -= 1;
      }
      return Math.max(0, years);
    }
  }
  let years: number = refToday.year - origin.year;
  if (years <= 0) {
    return 0;
  }
  let annSolar: SolarDate;
  if (origin.month === 2 && origin.day === 29 && !isLeapYear(refToday.year)) {
    annSolar = leapDayRule === 'mar1'
      ? { year: refToday.year, month: 3, day: 1 }
      : { year: refToday.year, month: 2, day: 28 };
  } else {
    annSolar = {
      year: refToday.year,
      month: origin.month,
      day: Math.min(origin.day, daysInMonth(refToday.year, origin.month))
    };
  }
  if (todayNum < toDayNumber(annSolar)) {
    years -= 1;
  }
  return Math.max(0, years);
}

/** 计算任意公历日的完整历法档案（农历月日 + 干支纪年 + 生肖 + 星座 + 星期 + 可选周岁）。 */
export function getAlmanacProfile(
  solarDate: SolarDate,
  refToday?: SolarDate,
  leapDayRule: LeapDayRule = 'feb28'
): AlmanacProfile {
  const lunar: LunarDate | null = solarToLunar(solarDate);
  const lunarYear: number = lunar ? lunar.year : solarDate.year;
  const lText: string = lunar ? `农历${lunarDateText(lunar)}` : '';
  const gz: GanZhiZodiac = ganZhiAndZodiacOfLunarYear(lunarYear);
  const sign: string = constellationOfSolar(solarDate.month, solarDate.day);
  const wk: string = weekdayName(solarDate);
  const fullYears: number = refToday ? computeFullYears(solarDate, refToday, false, null, leapDayRule) : 0;

  const segments: string[] = [];
  if (lText) {
    segments.push(lText);
  }
  segments.push(gz.ganZhiYear);
  segments.push(`生肖${gz.zodiac}`);
  segments.push(sign);
  segments.push(wk);

  return {
    solar: solarDate,
    solarDate: formatDate(solarDate),
    weekday: wk,
    lunarYear: lunarYear,
    lunarText: lText,
    ganZhiYear: gz.ganZhiYear,
    zodiac: gz.zodiac,
    ganZhiZodiac: gz.fullText,
    constellation: sign,
    fullYears: fullYears,
    summaryLine: segments.join(' · ')
  };
}

/**
 * 为事件详情页生成历法与周年档案文案：
 * - 若事件记录了历史出生年 / 起始年（生日或正数纪念日且 base.year < today.year），展示起始日所属的干支生肖、星座与已满周岁/周年；
 * - 否则展示目标日（occurrence）的农历、干支生肖、星座与星期。
 */
export function formatEventAlmanacLine(
  event: CountdownEvent,
  occurrence: SolarDate,
  today: SolarDate,
  leapDayRule: LeapDayRule = 'feb28'
): string {
  const base: SolarDate = parseDate(event.targetDate);
  const isOriginRecord: boolean = toDayNumber(base) <= toDayNumber(today) &&
    (event.categoryId === 'bday' || event.direction === 'up' || event.categoryId === 'love');

  const subjectDate: SolarDate = isOriginRecord ? base : occurrence;
  const profile: AlmanacProfile = getAlmanacProfile(subjectDate, today, leapDayRule);

  const originLunar: LunarDate | null = event.isLunar && event.lunarYear > 0 && event.lunarMonth > 0 && event.lunarDay > 0
    ? { year: event.lunarYear, month: event.lunarMonth, day: event.lunarDay, isLeap: event.isLeapMonth }
    : solarToLunar(base);

  const fullYears: number = isOriginRecord
    ? computeFullYears(base, today, event.isLunar, originLunar, leapDayRule)
    : 0;

  const parts: string[] = [];
  if (profile.lunarText) {
    parts.push(profile.lunarText);
  }
  parts.push(`${profile.ganZhiYear}·生肖${profile.zodiac}`);
  parts.push(profile.constellation);
  if (isOriginRecord && fullYears > 0) {
    parts.push(event.categoryId === 'bday' ? `满 ${fullYears} 周岁` : `满 ${fullYears} 周年`);
  } else {
    parts.push(profile.weekday);
  }
  return parts.join(' · ');
}
