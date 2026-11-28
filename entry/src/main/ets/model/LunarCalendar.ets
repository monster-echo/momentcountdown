/**
 * 农历 1900–2100：纯离线查表，无任何依赖，飞行模式可用。
 *
 * 历表由香港天文台《公历与农历对照表》数据（lunar-python）生成，并用天文历算库 sxtwl 逐日交叉验证：
 * 73412 天里只有 2057-09-28 一天不同（朔时刻落在午夜前后几秒，历法界公认的边界日），这里采用天文台口径。
 * 重新生成历表：design/assets/tools/gen_lunar_table.py
 *
 * 压缩格式（每个农历年一个 16 位整数）：
 *   低 13 位 = 大月位图，第 i 位为 1 表示第 i 个月是 30 天。
 *             i = 0..11 依次是正月..腊月，i = 12 固定代表闰月。
 *   第 13–16 位 = 闰哪个月（0 = 当年无闰月）。
 *   例：0xAB2A = 闰八月，且正月、二月、闰八月、十月、冬月为大月。
 *
 * 注意「农历年」以正月初一为界，不是以立春或元旦为界。
 */

export interface SolarDate {
  year: number;
  month: number;
  day: number;
}

export interface LunarDate {
  /** 农历年（以正月初一为界） */
  year: number;
  /** 农历月 1–12 */
  month: number;
  /** 农历日 1–30 */
  day: number;
  /** 是否闰月 */
  isLeap: boolean;
}

/** 农历年里的一个可选月份（供农历选择 / 校验使用）。 */
export interface LunarMonthInfo {
  month: number;
  isLeap: boolean;
  days: number;
  /** 在该农历年里的先后序号，0 起 */
  order: number;
}

export const LUNAR_FIRST_YEAR: number = 1900;
export const LUNAR_LAST_YEAR: number = 2100;

const MS_PER_DAY: number = 86400000;
/** 1900 年正月初一 = 公历 1900-01-31。所有换算都从这个基准日累加天数。 */
const BASE_DAY_NUMBER: number = Date.UTC(1900, 0, 31) / MS_PER_DAY;

const LUNAR_INFO: number[] = [
  0x10BD2, 0x0752, 0x0EA5, 0xAB2A, 0x064B, 0x0A9B, 0x9AA6, 0x056A, 0x0B59, 0x4BAA, // 1900-1909
  0x0752, 0xCDA5, 0x0B25, 0x0A4B, 0xBA4B, 0x02AD, 0x056B, 0x45B5, 0x0DA9, 0xFE92, // 1910-1919
  0x0E92, 0x0D25, 0xAD2D, 0x0A56, 0x02B6, 0x9AD5, 0x06D4, 0x0EA9, 0x4F4A, 0x0E92, // 1920-1929
  0xC6A6, 0x052B, 0x0A57, 0xB956, 0x0B5A, 0x06D4, 0x7761, 0x0749, 0xFB13, 0x0A93, // 1930-1939
  0x052B, 0xD51B, 0x0AAD, 0x056A, 0x9DA5, 0x0BA4, 0x0B49, 0x4D4B, 0x0A95, 0xEAAD, // 1940-1949
  0x0536, 0x0AAD, 0xBACA, 0x05B2, 0x0DA5, 0x7EA2, 0x0D4A, 0x10595, 0x0A97, 0x0556, // 1950-1959
  0xC575, 0x0AD5, 0x06D2, 0x8755, 0x0EA5, 0x064A, 0x664F, 0x0A9B, 0xEADA, 0x056A, // 1960-1969
  0x0B69, 0xABB2, 0x0B52, 0x0B25, 0x8B2B, 0x0A4B, 0x10AAB, 0x02AD, 0x056D, 0xD5A9, // 1970-1979
  0x0DA9, 0x0D92, 0x8E95, 0x0D25, 0x14E4D, 0x0A56, 0x02B6, 0xC2F5, 0x06D5, 0x0EA9, // 1980-1989
  0xAF52, 0x0E92, 0x0D26, 0x652E, 0x0A57, 0x10AD6, 0x035A, 0x06D5, 0xAB69, 0x0749, // 1990-1999
  0x0693, 0x8A9B, 0x052B, 0x0A5B, 0x4AAE, 0x056A, 0xEDD5, 0x0BA4, 0x0B49, 0xAD53, // 2000-2009
  0x0A95, 0x052D, 0x855D, 0x0AB5, 0x12BAA, 0x05D2, 0x0DA5, 0xDE8A, 0x0D4A, 0x0C95, // 2010-2019
  0x8A9E, 0x0556, 0x0AB5, 0x4ADA, 0x06D2, 0xC765, 0x0725, 0x064B, 0xA657, 0x0CAB, // 2020-2029
  0x055A, 0x656E, 0x0B69, 0x16F52, 0x0B52, 0x0B25, 0xDD0B, 0x0A4B, 0x04AB, 0xA2BB, // 2030-2039
  0x05AD, 0x0B6A, 0x4DAA, 0x0D92, 0xEEA5, 0x0D25, 0x0A55, 0xBA4D, 0x04B6, 0x05B5, // 2040-2049
  0x76D2, 0x0EC9, 0x10F92, 0x0E92, 0x0D26, 0xD516, 0x0A57, 0x04D6, 0x9365, 0x0755, // 2050-2059
  0x0749, 0x674B, 0x0693, 0xEAAB, 0x052B, 0x0A5B, 0xAABA, 0x056A, 0x0B65, 0x8BAA, // 2060-2069
  0x0B4A, 0x10D95, 0x0A95, 0x052D, 0xC56D, 0x0AB5, 0x05AA, 0x85D5, 0x0DA5, 0x0D4A, // 2070-2079
  0x6E4D, 0x0C96, 0xECCE, 0x0556, 0x0AB5, 0xBAD2, 0x06D2, 0x0EA5, 0x872A, 0x068B, // 2080-2089
  0x10697, 0x04AB, 0x055B, 0xD556, 0x0B6A, 0x0752, 0x8B95, 0x0B45, 0x0A8B, 0x4A4F, // 2090-2099
  0x04AB // 2100
];

const MONTH_NAMES: string[] = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
const DAY_NAMES: string[] = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'
];

function infoOf(lunarYear: number): number {
  const index: number = lunarYear - LUNAR_FIRST_YEAR;
  if (index < 0 || index >= LUNAR_INFO.length) {
    return 0;
  }
  return LUNAR_INFO[index];
}

/** 公历日期 → 自 1970-01-01 起的天数。全部走 UTC，避免夏令时 / 时区把一天算成 23 或 25 小时。 */
export function toDayNumber(date: SolarDate): number {
  return Date.UTC(date.year, date.month - 1, date.day) / MS_PER_DAY;
}

export function dayNumberOf(year: number, month: number, day: number): number {
  return Date.UTC(year, month - 1, day) / MS_PER_DAY;
}

export function fromDayNumber(dayNumber: number): SolarDate {
  const date: Date = new Date(dayNumber * MS_PER_DAY);
  const out: SolarDate = { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
  return out;
}

/** 某农历年的闰月（0 = 无闰月）。 */
export function leapMonthOf(lunarYear: number): number {
  return (infoOf(lunarYear) >> 13) & 0xF;
}

/**
 * 某农历年某月的天数。monthIndex 0..11 = 正月..腊月，12 = 闰月（当年没有闰月时返回 0）。
 */
export function lunarMonthDays(lunarYear: number, monthIndex: number): number {
  const info: number = infoOf(lunarYear);
  if (info === 0) {
    return 0;
  }
  if (monthIndex === 12) {
    return leapMonthOf(lunarYear) === 0 ? 0 : ((info >> 12) & 1) === 1 ? 30 : 29;
  }
  return ((info >> monthIndex) & 1) === 1 ? 30 : 29;
}

/** 某农历年全年的天数（含闰月）。 */
export function lunarYearDays(lunarYear: number): number {
  let total: number = 0;
  for (let i: number = 0; i < 13; i++) {
    total += lunarMonthDays(lunarYear, i);
  }
  return total;
}

/** 公历日期 → 农历；超出 1900-01-31 ～ 2101-01-28 返回 null。 */
export function solarToLunar(date: SolarDate): LunarDate | null {
  let offset: number = toDayNumber(date) - BASE_DAY_NUMBER;
  if (offset < 0) {
    return null;
  }
  let lunarYear: number = LUNAR_FIRST_YEAR;
  while (lunarYear <= LUNAR_LAST_YEAR) {
    const yearLength: number = lunarYearDays(lunarYear);
    if (yearLength === 0 || offset < yearLength) {
      break;
    }
    offset -= yearLength;
    lunarYear++;
  }
  if (lunarYear > LUNAR_LAST_YEAR) {
    return null;
  }
  const leap: number = leapMonthOf(lunarYear);
  for (let m: number = 0; m < 12; m++) {
    const regularDays: number = lunarMonthDays(lunarYear, m);
    if (offset < regularDays) {
      const regular: LunarDate = { year: lunarYear, month: m + 1, day: offset + 1, isLeap: false };
      return regular;
    }
    offset -= regularDays;
    if (leap === m + 1) {
      const leapDays: number = lunarMonthDays(lunarYear, 12);
      if (offset < leapDays) {
        const inLeap: LunarDate = { year: lunarYear, month: leap, day: offset + 1, isLeap: true };
        return inLeap;
      }
      offset -= leapDays;
    }
  }
  return null;
}

/** 农历日期是否真实存在（当年有这个闰月、当月有这一天）。 */
export function isLunarDateValid(date: LunarDate): boolean {
  if (date.year < LUNAR_FIRST_YEAR || date.year > LUNAR_LAST_YEAR) {
    return false;
  }
  if (date.month < 1 || date.month > 12 || date.day < 1) {
    return false;
  }
  if (date.isLeap && leapMonthOf(date.year) !== date.month) {
    return false;
  }
  const days: number = lunarMonthDays(date.year, date.isLeap ? 12 : date.month - 1);
  return days > 0 && date.day <= days;
}

/** 农历日期 → 公历；无效日期返回 null。 */
export function lunarToSolar(date: LunarDate): SolarDate | null {
  if (!isLunarDateValid(date)) {
    return null;
  }
  let days: number = 0;
  for (let y: number = LUNAR_FIRST_YEAR; y < date.year; y++) {
    days += lunarYearDays(y);
  }
  const leap: number = leapMonthOf(date.year);
  for (let m: number = 0; m < 12; m++) {
    if (!date.isLeap && m + 1 === date.month) {
      break;
    }
    days += lunarMonthDays(date.year, m);
    if (leap === m + 1) {
      if (date.isLeap) {
        break;
      }
      days += lunarMonthDays(date.year, 12);
    }
  }
  return fromDayNumber(BASE_DAY_NUMBER + days + date.day - 1);
}

/** 某农历年的全部月份（含闰月，按先后排序）。 */
export function lunarMonthsOfYear(lunarYear: number): LunarMonthInfo[] {
  const out: LunarMonthInfo[] = [];
  if (lunarYear < LUNAR_FIRST_YEAR || lunarYear > LUNAR_LAST_YEAR) {
    return out;
  }
  const leap: number = leapMonthOf(lunarYear);
  let order: number = 0;
  for (let m: number = 1; m <= 12; m++) {
    const regular: LunarMonthInfo = { month: m, isLeap: false, days: lunarMonthDays(lunarYear, m - 1), order: order };
    out.push(regular);
    order++;
    if (leap === m) {
      const leapInfo: LunarMonthInfo = { month: m, isLeap: true, days: lunarMonthDays(lunarYear, 12), order: order };
      out.push(leapInfo);
      order++;
    }
  }
  return out;
}

/**
 * 把可能不存在的农历日兜底成真实日期：
 * 闰月生日在非闰年 → 按正常月份过；三十遇小月 → 取当月最后一天。
 */
export function clampLunarDate(date: LunarDate, targetYear: number): LunarDate {
  const leap: number = leapMonthOf(targetYear);
  const useLeap: boolean = date.isLeap && leap === date.month;
  const monthDays: number = lunarMonthDays(targetYear, useLeap ? 12 : date.month - 1);
  const out: LunarDate = {
    year: targetYear,
    month: date.month,
    day: monthDays > 0 ? Math.min(date.day, monthDays) : date.day,
    isLeap: useLeap
  };
  return out;
}

export function lunarMonthName(date: LunarDate): string {
  return (date.isLeap ? '闰' : '') + MONTH_NAMES[date.month - 1];
}

export function lunarDayName(day: number): string {
  return DAY_NAMES[day - 1] || '';
}

/** 例：腊月十八 / 闰六月初一 */
export function lunarDateText(date: LunarDate): string {
  return lunarMonthName(date) + lunarDayName(date.day);
}

/** 从公历日期取农历文本；超范围返回空串。 */
export function lunarTextOfSolar(date: SolarDate): string {
  const lunar: LunarDate | null = solarToLunar(date);
  return lunar ? lunarDateText(lunar) : '';
}
