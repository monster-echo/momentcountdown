import { formatDate, formatDisplayDate, weekdayIndex } from './DateCore';
import {
  LunarDate,
  SolarDate,
  clampLunarDate,
  lunarDateText,
  lunarMonthDays,
  lunarTextOfSolar,
  lunarToSolar,
  solarToLunar,
  toDayNumber
} from './LunarCore';

/**
 * 二十四节气（纯离线天文太阳视黄经计算，东八区北京时间精确到分）+ 传统农历与公历主要节日速查。
 */

export type AlmanacEntryKind = 'solarTerm' | 'lunarFestival' | 'solarFestival';

export interface AlmanacEntry {
  id: string;
  name: string;
  kind: AlmanacEntryKind;
  tagText: string;
  categoryId: string;
  coverId: string;
  solar: SolarDate;
  solarDate: string;
  displayDate: string;
  lunarText: string;
  isLunarEvent: boolean;
  lunarMonth: number;
  lunarDay: number;
  /** 距离今天的天数（0 = 就是今天，> 0 = 还有 N 天） */
  daysUntil: number;
  daysLabel: string;
}

interface SolarTermDef {
  id: string;
  name: string;
  longitude: number;
  seasonTag: string;
}

/** 按公历年先后排列的二十四节气（小寒 285° .. 冬至 270°）。 */
export const SOLAR_TERM_DEFS: SolarTermDef[] = [
  { id: 'st_xiaohan', name: '小寒', longitude: 285, seasonTag: '冬季节气' },
  { id: 'st_dahan', name: '大寒', longitude: 300, seasonTag: '冬季节气' },
  { id: 'st_lichun', name: '立春', longitude: 315, seasonTag: '春季节气' },
  { id: 'st_yushui', name: '雨水', longitude: 330, seasonTag: '春季节气' },
  { id: 'st_jingzhe', name: '惊蛰', longitude: 345, seasonTag: '春季节气' },
  { id: 'st_chunfen', name: '春分', longitude: 0, seasonTag: '春季节气' },
  { id: 'st_qingming', name: '清明', longitude: 15, seasonTag: '节气 · 传统节日' },
  { id: 'st_guyu', name: '谷雨', longitude: 30, seasonTag: '春季节气' },
  { id: 'st_lixia', name: '立夏', longitude: 45, seasonTag: '夏季节气' },
  { id: 'st_xiaoman', name: '小满', longitude: 60, seasonTag: '夏季节气' },
  { id: 'st_mangzhong', name: '芒种', longitude: 75, seasonTag: '夏季节气' },
  { id: 'st_xiazhi', name: '夏至', longitude: 90, seasonTag: '夏季节气' },
  { id: 'st_xiaoshu', name: '小暑', longitude: 105, seasonTag: '夏季节气' },
  { id: 'st_dashu', name: '大暑', longitude: 120, seasonTag: '夏季节气' },
  { id: 'st_liqiu', name: '立秋', longitude: 135, seasonTag: '秋季节气' },
  { id: 'st_chushu', name: '处暑', longitude: 150, seasonTag: '秋季节气' },
  { id: 'st_bailu', name: '白露', longitude: 165, seasonTag: '秋季节气' },
  { id: 'st_qiufen', name: '秋分', longitude: 180, seasonTag: '秋季节气' },
  { id: 'st_hanlu', name: '寒露', longitude: 195, seasonTag: '秋季节气' },
  { id: 'st_shuangjiang', name: '霜降', longitude: 210, seasonTag: '秋季节气' },
  { id: 'st_lidong', name: '立冬', longitude: 225, seasonTag: '冬季节气' },
  { id: 'st_xiaoxue', name: '小雪', longitude: 240, seasonTag: '冬季节气' },
  { id: 'st_daxue', name: '大雪', longitude: 255, seasonTag: '冬季节气' },
  { id: 'st_dongzhi', name: '冬至', longitude: 270, seasonTag: '冬季节气' }
];

const DEG_TO_RAD: number = Math.PI / 180;

function mod360(deg: number): number {
  const r: number = deg % 360;
  return r < 0 ? r + 360 : r;
}

/** 太阳地心视黄经（Meeus 天文算法第 25 章，精度优于 0.01°，定气误差 < 2 分钟）。 */
function solarApparentLongitude(jdUt: number): number {
  const jdTt: number = jdUt + 69.0 / 86400.0;
  const T: number = (jdTt - 2451545.0) / 36525.0;
  const L0: number = mod360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M: number = mod360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const mRad: number = M * DEG_TO_RAD;
  const C: number =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(mRad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * mRad) +
    0.000289 * Math.sin(3 * mRad);
  const trueLon: number = L0 + C;
  const omega: number = 125.04 - 1934.136 * T;
  const apparent: number = trueLon - 0.00569 - 0.00478 * Math.sin(omega * DEG_TO_RAD);
  return mod360(apparent);
}

function jdFromYmd(year: number, month: number, day: number): number {
  let y: number = year;
  let m: number = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A: number = Math.floor(y / 100);
  const B: number = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

/** 儒略日（UT）→ 东八区（UTC+8）公历自然日。 */
function jdToBeijingSolarDate(jdUt: number): SolarDate {
  const z: number = jdUt + 8.0 / 24.0 + 0.5;
  const Z: number = Math.floor(z);
  let A: number = Z;
  if (Z >= 2299161) {
    const alpha: number = Math.floor((Z - 1867216.25) / 36524.25);
    A = Z + 1 + alpha - Math.floor(alpha / 4);
  }
  const B: number = A + 1524;
  const C: number = Math.floor((B - 122.1) / 365.25);
  const D: number = Math.floor(365.25 * C);
  const E: number = Math.floor((B - D) / 30.6001);
  const day: number = B - D - Math.floor(30.6001 * E);
  const month: number = E < 14 ? E - 1 : E - 13;
  const year: number = month > 2 ? C - 4716 : C - 4715;
  return { year: year, month: month, day: day };
}

/** 计算指定公历年第 index（0..23）个节气的东八区公历日期。 */
export function solarTermDateOfYear(year: number, index: number): SolarDate {
  const def: SolarTermDef = SOLAR_TERM_DEFS[index];
  let jd: number = jdFromYmd(year, 1, 5) + index * 15.2184;
  for (let iter: number = 0; iter < 5; iter++) {
    const diff: number = mod360(solarApparentLongitude(jd) - def.longitude + 180.0) - 180.0;
    jd -= diff / 0.98564736;
  }
  return jdToBeijingSolarDate(jd);
}

/** 返回某公历年全部 24 个节气。 */
export function solarTermsOfYear(year: number): Array<{ name: string; date: SolarDate; dateText: string }> {
  const out: Array<{ name: string; date: SolarDate; dateText: string }> = [];
  for (let i: number = 0; i < SOLAR_TERM_DEFS.length; i++) {
    const d: SolarDate = solarTermDateOfYear(year, i);
    out.push({ name: SOLAR_TERM_DEFS[i].name, date: d, dateText: formatDate(d) });
  }
  return out;
}

interface LunarFestDef {
  id: string;
  name: string;
  month: number;
  /** 0 表示腊月最后一天（除夕） */
  day: number;
  coverId: string;
}

const LUNAR_FESTIVALS: LunarFestDef[] = [
  { id: 'lf_spring', name: '春节', month: 1, day: 1, coverId: 'i_fest_lantern' },
  { id: 'lf_yuanxiao', name: '元宵节', month: 1, day: 15, coverId: 'i_fest_lantern' },
  { id: 'lf_longtaitou', name: '龙抬头', month: 2, day: 2, coverId: 'b_life_sage' },
  { id: 'lf_duanwu', name: '端午节', month: 5, day: 5, coverId: 'b_life_sage' },
  { id: 'lf_qixi', name: '七夕', month: 7, day: 7, coverId: 'b_love_plum' },
  { id: 'lf_zhongqiu', name: '中秋节', month: 8, day: 15, coverId: 'i_fest_moon' },
  { id: 'lf_chongyang', name: '重阳节', month: 9, day: 9, coverId: 'b_life_terra' },
  { id: 'lf_laba', name: '腊八节', month: 12, day: 8, coverId: 'b_life_terra' },
  { id: 'lf_xiaonian', name: '小年', month: 12, day: 23, coverId: 'b_fest_crimson' },
  { id: 'lf_chuxi', name: '除夕', month: 12, day: 0, coverId: 'i_fest_lantern' }
];

interface SolarFestDef {
  id: string;
  name: string;
  month: number;
  day: number;
  /** nth > 0 时按某月第 nth 个 weekday（0=周日）推算 */
  weekday: number;
  nth: number;
  coverId: string;
}

const SOLAR_FESTIVALS: SolarFestDef[] = [
  { id: 'sf_yuandan', name: '元旦', month: 1, day: 1, weekday: 0, nth: 0, coverId: 'b_fest_crimson' },
  { id: 'sf_valentine', name: '情人节', month: 2, day: 14, weekday: 0, nth: 0, coverId: 'b_love_rose' },
  { id: 'sf_women', name: '妇女节', month: 3, day: 8, weekday: 0, nth: 0, coverId: 'b_love_plum' },
  { id: 'sf_labor', name: '劳动节', month: 5, day: 1, weekday: 0, nth: 0, coverId: 'b_work_sunny' },
  { id: 'sf_youth', name: '青年节', month: 5, day: 4, weekday: 0, nth: 0, coverId: 'b_goal_mint' },
  { id: 'sf_mother', name: '母亲节', month: 5, day: 0, weekday: 0, nth: 2, coverId: 'b_love_blush' },
  { id: 'sf_children', name: '儿童节', month: 6, day: 1, weekday: 0, nth: 0, coverId: 'b_bday_peach' },
  { id: 'sf_father', name: '父亲节', month: 6, day: 0, weekday: 0, nth: 3, coverId: 'b_work_graphite' },
  { id: 'sf_teacher', name: '教师节', month: 9, day: 10, weekday: 0, nth: 0, coverId: 'b_exam_ink' },
  { id: 'sf_national', name: '国庆节', month: 10, day: 1, weekday: 0, nth: 0, coverId: 'b_fest_gold' },
  { id: 'sf_christmas', name: '圣诞节', month: 12, day: 25, weekday: 0, nth: 0, coverId: 'b_fest_pine' }
];

function nthWeekday(year: number, month: number, weekday: number, nth: number): SolarDate {
  const first: SolarDate = { year: year, month: month, day: 1 };
  const offset: number = (weekday - weekdayIndex(first) + 7) % 7;
  return { year: year, month: month, day: 1 + offset + (nth - 1) * 7 };
}

function makeEntry(
  id: string,
  name: string,
  kind: AlmanacEntryKind,
  tagText: string,
  coverId: string,
  solar: SolarDate,
  todayNum: number,
  isLunarEvent: boolean,
  lunarMonth: number,
  lunarDay: number
): AlmanacEntry {
  const delta: number = toDayNumber(solar) - todayNum;
  const lText: string = lunarTextOfSolar(solar);
  return {
    id: id,
    name: name,
    kind: kind,
    tagText: tagText,
    categoryId: 'fest',
    coverId: coverId,
    solar: solar,
    solarDate: formatDate(solar),
    displayDate: formatDisplayDate(solar),
    lunarText: lText ? `农历${lText}` : '',
    isLunarEvent: isLunarEvent,
    lunarMonth: lunarMonth,
    lunarDay: lunarDay,
    daysUntil: delta,
    daysLabel: delta === 0 ? '就是今天' : `还有 ${delta} 天`
  };
}

/**
 * 获取从 today 起未来一年内的全部 24 节气与主要传统/公历节日，按距离天数由近到远排序。
 */
export function upcomingSolarTermsAndFestivals(today: SolarDate): AlmanacEntry[] {
  const todayNum: number = toDayNumber(today);
  const out: AlmanacEntry[] = [];

  // 1. 二十四节气：取每个节气今天或之后的最近一次
  for (let i: number = 0; i < SOLAR_TERM_DEFS.length; i++) {
    const def: SolarTermDef = SOLAR_TERM_DEFS[i];
    let d: SolarDate = solarTermDateOfYear(today.year, i);
    if (toDayNumber(d) < todayNum) {
      d = solarTermDateOfYear(today.year + 1, i);
    }
    const coverId: string = def.id === 'st_dongzhi' || def.id === 'st_xiaohan' || def.id === 'st_dahan'
      ? 'b_exam_ink'
      : (def.id === 'st_lichun' || def.id === 'st_qingming' ? 'b_life_sage' : 'b_life_terra');
    out.push(makeEntry(def.id, def.name, 'solarTerm', def.seasonTag, coverId, d, todayNum, false, 0, 0));
  }

  // 2. 传统农历节日：按农历年找今天或之后的最近一次
  const lunarToday: LunarDate | null = solarToLunar(today);
  const baseLunarYear: number = lunarToday ? lunarToday.year : today.year;
  for (const fest of LUNAR_FESTIVALS) {
    let chosen: SolarDate | null = null;
    let resolvedDay: number = fest.day;
    for (let yOff: number = 0; yOff < 3; yOff++) {
      const ly: number = baseLunarYear + yOff;
      const dayInMonth: number = fest.day === 0 ? lunarMonthDays(ly, 11) : fest.day;
      if (dayInMonth <= 0) {
        continue;
      }
      const clamped: LunarDate = clampLunarDate({ year: ly, month: fest.month, day: dayInMonth, isLeap: false }, ly);
      const solar: SolarDate | null = lunarToSolar(clamped);
      if (solar && toDayNumber(solar) >= todayNum) {
        chosen = solar;
        resolvedDay = clamped.day;
        break;
      }
    }
    if (chosen) {
      const lTag: string = `传统节日 · ${lunarDateText({ year: baseLunarYear, month: fest.month, day: resolvedDay, isLeap: false })}`;
      out.push(makeEntry(
        fest.id, fest.name, 'lunarFestival', lTag, fest.coverId, chosen, todayNum, true, fest.month, resolvedDay
      ));
    }
  }

  // 3. 公历节日：取今年或明年的最近一次
  for (const sf of SOLAR_FESTIVALS) {
    let d: SolarDate = sf.nth > 0
      ? nthWeekday(today.year, sf.month, sf.weekday, sf.nth)
      : { year: today.year, month: sf.month, day: sf.day };
    if (toDayNumber(d) < todayNum) {
      d = sf.nth > 0
        ? nthWeekday(today.year + 1, sf.month, sf.weekday, sf.nth)
        : { year: today.year + 1, month: sf.month, day: sf.day };
    }
    out.push(makeEntry(sf.id, sf.name, 'solarFestival', '公历节日', sf.coverId, d, todayNum, false, 0, 0));
  }

  out.sort((a: AlmanacEntry, b: AlmanacEntry) => {
    if (a.daysUntil !== b.daysUntil) {
      return a.daysUntil - b.daysUntil;
    }
    return a.id < b.id ? -1 : 1;
  });
  return out;
}

const YEAR_SPECIAL_CACHE: Record<number, Record<string, string>> = {};

function shortFestName(name: string): string {
  if (name === '国庆节') return '国庆';
  if (name === '劳动节') return '劳动节';
  if (name === '中秋节') return '中秋';
  if (name === '端午节') return '端午';
  if (name === '元宵节') return '元宵';
  if (name === '重阳节') return '重阳';
  if (name === '腊八节') return '腊八';
  if (name === '圣诞节') return '圣诞';
  return name;
}

function buildSpecialMapForSolarYear(year: number): Record<string, string> {
  if (YEAR_SPECIAL_CACHE[year]) {
    return YEAR_SPECIAL_CACHE[year];
  }
  const map: Record<string, string> = {};
  if (year < 1901 || year > 2099) {
    return map;
  }
  // 1. 二十四节气（最低优先级，若与节日同日则节日覆盖）
  for (let i: number = 0; i < SOLAR_TERM_DEFS.length; i++) {
    const d: SolarDate = solarTermDateOfYear(year, i);
    map[formatDate(d)] = SOLAR_TERM_DEFS[i].name;
  }
  // 2. 公历主要节日
  for (const sf of SOLAR_FESTIVALS) {
    const d: SolarDate = sf.nth > 0
      ? nthWeekday(year, sf.month, sf.weekday, sf.nth)
      : { year: year, month: sf.month, day: sf.day };
    map[formatDate(d)] = shortFestName(sf.name);
  }
  // 3. 传统农历主要节日（最高优先级：同一公历年可能跨越农历 year-1 腊月与农历 year 全年）
  for (let ly: number = year - 1; ly <= year; ly++) {
    if (ly < 1900 || ly > 2100) {
      continue;
    }
    for (const lf of LUNAR_FESTIVALS) {
      const dayInMonth: number = lf.day === 0 ? lunarMonthDays(ly, 11) : lf.day;
      if (dayInMonth <= 0) {
        continue;
      }
      const clamped: LunarDate = clampLunarDate({ year: ly, month: lf.month, day: dayInMonth, isLeap: false }, ly);
      const solar: SolarDate | null = lunarToSolar(clamped);
      if (solar && solar.year === year) {
        map[formatDate(solar)] = shortFestName(lf.name);
      }
    }
  }
  YEAR_SPECIAL_CACHE[year] = map;
  return map;
}

/** 返回某公历日在月历格里的节气 / 节日简短标签（无则返回空串）。 */
export function calendarSpecialLabel(solar: SolarDate): string {
  const map: Record<string, string> = buildSpecialMapForSolarYear(solar.year);
  return map[formatDate(solar)] || '';
}
