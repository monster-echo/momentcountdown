class BjcCov {
    coverage: {
        [key: string]: string | number;
    };
    constructor(covData: object) {
        const gcv = "__coverage__";
        let coverage = globalThis[gcv] || (globalThis[gcv] = {});
        if (!coverage[covData.path] && true) {
            coverage[covData.path] = covData;
        }
        this.coverage = coverage[covData.path];
    }
    instrumentFunction(func: number) {
        this.coverage.functions[func].count++;
        this.coverage.functions[func].regions[0].count++;
    }
    instrumentRegion(func: number, region: number) {
        this.coverage.functions[func].regions[region].count++;
    }
    instrumentReturn(func: number, retIdx: number) {
        this.coverage.functions[func].returnes[retIdx].count++;
    }
    instrumentBranch(func: number, branch: number, trueOrFalse: boolean) {
        if (trueOrFalse) {
            this.coverage.functions[func].branches[branch].trueCount++;
            for (let r of Object.values(this.coverage.functions[func].branches[branch].group)) {
                if (r !== branch) {
                    this.coverage.functions[func].branches[r as number].falseCount++;
                }
            }
        }
        else {
            this.coverage.functions[func].branches[branch].falseCount++;
        }
    }
}
let bjccovmwzrwrfz = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/model/LunarCalendar.ets", hash: "0397c11e575ca0d44910a23061c16648ec2229d8174407e9f0e9acbb57b7134f", lineCnt: 266, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "infoOf", count: 0, regions: { 0: { startLoc: { line: 81, col: 1 }, endLoc: { line: 87, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 83, col: 48 }, endLoc: { line: 85, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 86, col: 3 }, endLoc: { line: 87, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 83, col: 7 }, endLoc: { line: 83, col: 46 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 0 }, 1: { name: "toDayNumber", count: 0, regions: { 0: { startLoc: { line: 90, col: 1 }, endLoc: { line: 92, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 91, col: 3 }, endLoc: { line: 92, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 }, 2: { name: "dayNumberOf", count: 0, regions: { 0: { startLoc: { line: 94, col: 1 }, endLoc: { line: 96, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 95, col: 3 }, endLoc: { line: 96, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "fromDayNumber", count: 0, regions: { 0: { startLoc: { line: 98, col: 1 }, endLoc: { line: 102, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 99, col: 3 }, endLoc: { line: 102, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 3 }, 4: { name: "leapMonthOf", count: 0, regions: { 0: { startLoc: { line: 105, col: 1 }, endLoc: { line: 107, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 106, col: 3 }, endLoc: { line: 107, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 4 }, 5: { name: "lunarMonthDays", count: 0, regions: { 0: { startLoc: { line: 112, col: 1 }, endLoc: { line: 121, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 114, col: 19 }, endLoc: { line: 116, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 117, col: 26 }, endLoc: { line: 119, col: 4 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 120, col: 3 }, endLoc: { line: 121, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 114, col: 7 }, endLoc: { line: 114, col: 17 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 117, col: 7 }, endLoc: { line: 117, col: 24 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 118, col: 12 }, endLoc: { line: 118, col: 81 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 118, col: 47 }, endLoc: { line: 118, col: 81 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 4: { startLoc: { line: 120, col: 10 }, endLoc: { line: 120, col: 52 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 5 }, 6: { name: "lunarYearDays", count: 0, regions: { 0: { startLoc: { line: 124, col: 1 }, endLoc: { line: 130, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 126, col: 3 }, endLoc: { line: 128, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 129, col: 3 }, endLoc: { line: 130, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 6 }, 7: { name: "solarToLunar", count: 0, regions: { 0: { startLoc: { line: 133, col: 1 }, endLoc: { line: 168, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 135, col: 19 }, endLoc: { line: 137, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 139, col: 3 }, endLoc: { line: 146, col: 4 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 141, col: 50 }, endLoc: { line: 143, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 147, col: 36 }, endLoc: { line: 149, col: 4 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 151, col: 3 }, endLoc: { line: 166, col: 4 }, count: 0, ignored: 0 }, 6: { startLoc: { line: 153, col: 31 }, endLoc: { line: 156, col: 6 }, count: 0, ignored: 0 }, 7: { startLoc: { line: 158, col: 25 }, endLoc: { line: 165, col: 6 }, count: 0, ignored: 0 }, 8: { startLoc: { line: 160, col: 30 }, endLoc: { line: 163, col: 8 }, count: 0, ignored: 0 }, 9: { startLoc: { line: 167, col: 3 }, endLoc: { line: 168, col: 2 }, count: 0, ignored: 0 }, 10: { startLoc: { line: 144, col: 5 }, endLoc: { line: 146, col: 4 }, count: 0, ignored: 0 }, 11: { startLoc: { line: 164, col: 7 }, endLoc: { line: 165, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 135, col: 7 }, endLoc: { line: 135, col: 17 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 141, col: 9 }, endLoc: { line: 141, col: 48 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 147, col: 7 }, endLoc: { line: 147, col: 34 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 153, col: 9 }, endLoc: { line: 153, col: 29 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 4: { startLoc: { line: 158, col: 9 }, endLoc: { line: 158, col: 23 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 5: { startLoc: { line: 160, col: 11 }, endLoc: { line: 160, col: 28 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 7 }, 8: { name: "isLunarDateValid", count: 0, regions: { 0: { startLoc: { line: 171, col: 1 }, endLoc: { line: 183, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 172, col: 68 }, endLoc: { line: 174, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 175, col: 58 }, endLoc: { line: 177, col: 4 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 178, col: 61 }, endLoc: { line: 180, col: 4 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 181, col: 3 }, endLoc: { line: 183, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 172, col: 7 }, endLoc: { line: 172, col: 66 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 175, col: 7 }, endLoc: { line: 175, col: 56 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 178, col: 7 }, endLoc: { line: 178, col: 59 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 181, col: 50 }, endLoc: { line: 181, col: 83 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 8 }, 9: { name: "lunarToSolar", count: 0, regions: { 0: { startLoc: { line: 186, col: 1 }, endLoc: { line: 208, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 187, col: 32 }, endLoc: { line: 189, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 191, col: 3 }, endLoc: { line: 193, col: 4 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 195, col: 3 }, endLoc: { line: 206, col: 4 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 196, col: 47 }, endLoc: { line: 198, col: 6 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 200, col: 25 }, endLoc: { line: 205, col: 6 }, count: 0, ignored: 0 }, 6: { startLoc: { line: 201, col: 24 }, endLoc: { line: 203, col: 8 }, count: 0, ignored: 0 }, 7: { startLoc: { line: 207, col: 3 }, endLoc: { line: 208, col: 2 }, count: 0, ignored: 0 }, 8: { startLoc: { line: 204, col: 7 }, endLoc: { line: 205, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 187, col: 7 }, endLoc: { line: 187, col: 30 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 196, col: 9 }, endLoc: { line: 196, col: 45 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 200, col: 9 }, endLoc: { line: 200, col: 23 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 201, col: 11 }, endLoc: { line: 201, col: 22 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 9 }, 10: { name: "lunarMonthsOfYear", count: 0, regions: { 0: { startLoc: { line: 211, col: 1 }, endLoc: { line: 229, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 213, col: 68 }, endLoc: { line: 215, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 218, col: 3 }, endLoc: { line: 227, col: 4 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 222, col: 21 }, endLoc: { line: 226, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 228, col: 3 }, endLoc: { line: 229, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 213, col: 7 }, endLoc: { line: 213, col: 66 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 222, col: 9 }, endLoc: { line: 222, col: 19 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 10 }, 11: { name: "clampLunarDate", count: 0, regions: { 0: { startLoc: { line: 235, col: 1 }, endLoc: { line: 246, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 236, col: 3 }, endLoc: { line: 246, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 238, col: 56 }, endLoc: { line: 238, col: 85 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 242, col: 10 }, endLoc: { line: 242, col: 66 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 11 }, 12: { name: "lunarMonthName", count: 0, regions: { 0: { startLoc: { line: 248, col: 1 }, endLoc: { line: 250, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 249, col: 3 }, endLoc: { line: 250, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 249, col: 11 }, endLoc: { line: 249, col: 33 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 12 }, 13: { name: "lunarDayName", count: 0, regions: { 0: { startLoc: { line: 252, col: 1 }, endLoc: { line: 254, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 253, col: 3 }, endLoc: { line: 254, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 13 }, 14: { name: "lunarDateText", count: 0, regions: { 0: { startLoc: { line: 257, col: 1 }, endLoc: { line: 259, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 258, col: 3 }, endLoc: { line: 259, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 14 }, 15: { name: "lunarTextOfSolar", count: 0, regions: { 0: { startLoc: { line: 262, col: 1 }, endLoc: { line: 265, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 263, col: 3 }, endLoc: { line: 265, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 264, col: 10 }, endLoc: { line: 264, col: 43 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 15 } }, exeLine: { 0: 17, 1: 18, 2: 19, 3: 20, 4: 23, 5: 25, 6: 27, 7: 29, 8: 31, 9: 35, 10: 36, 11: 37, 12: 38, 13: 40, 14: 43, 15: 44, 16: 46, 17: 48, 18: 50, 19: 51, 20: 52, 21: 53, 22: 54, 23: 55, 24: 56, 25: 57, 26: 58, 27: 59, 28: 60, 29: 61, 30: 62, 31: 63, 32: 64, 33: 65, 34: 66, 35: 67, 36: 68, 37: 69, 38: 70, 39: 71, 40: 74, 41: 75, 42: 76, 43: 77, 44: 78, 45: 81, 46: 82, 47: 83, 48: 84, 49: 86, 50: 90, 51: 91, 52: 94, 53: 95, 54: 98, 55: 99, 56: 100, 57: 101, 58: 105, 59: 106, 60: 112, 61: 113, 62: 114, 63: 115, 64: 117, 65: 118, 66: 120, 67: 124, 68: 125, 69: 126, 70: 127, 71: 129, 72: 133, 73: 134, 74: 135, 75: 136, 76: 138, 77: 139, 78: 140, 79: 141, 80: 142, 81: 144, 82: 145, 83: 147, 84: 148, 85: 150, 86: 151, 87: 152, 88: 153, 89: 154, 90: 155, 91: 157, 92: 158, 93: 159, 94: 160, 95: 161, 96: 162, 97: 164, 98: 167, 99: 171, 100: 172, 101: 173, 102: 175, 103: 176, 104: 178, 105: 179, 106: 181, 107: 182, 108: 186, 109: 187, 110: 188, 111: 190, 112: 191, 113: 192, 114: 194, 115: 195, 116: 196, 117: 197, 118: 199, 119: 200, 120: 201, 121: 202, 122: 204, 123: 207, 124: 211, 125: 212, 126: 213, 127: 214, 128: 216, 129: 217, 130: 218, 131: 219, 132: 220, 133: 221, 134: 222, 135: 223, 136: 224, 137: 225, 138: 228, 139: 235, 140: 236, 141: 237, 142: 238, 143: 239, 144: 240, 145: 241, 146: 242, 147: 243, 148: 245, 149: 248, 150: 249, 151: 252, 152: 253, 153: 257, 154: 258, 155: 262, 156: 263, 157: 264 } });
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
    0x10BD2, 0x0752, 0x0EA5, 0xAB2A, 0x064B, 0x0A9B, 0x9AA6, 0x056A, 0x0B59, 0x4BAA,
    0x0752, 0xCDA5, 0x0B25, 0x0A4B, 0xBA4B, 0x02AD, 0x056B, 0x45B5, 0x0DA9, 0xFE92,
    0x0E92, 0x0D25, 0xAD2D, 0x0A56, 0x02B6, 0x9AD5, 0x06D4, 0x0EA9, 0x4F4A, 0x0E92,
    0xC6A6, 0x052B, 0x0A57, 0xB956, 0x0B5A, 0x06D4, 0x7761, 0x0749, 0xFB13, 0x0A93,
    0x052B, 0xD51B, 0x0AAD, 0x056A, 0x9DA5, 0x0BA4, 0x0B49, 0x4D4B, 0x0A95, 0xEAAD,
    0x0536, 0x0AAD, 0xBACA, 0x05B2, 0x0DA5, 0x7EA2, 0x0D4A, 0x10595, 0x0A97, 0x0556,
    0xC575, 0x0AD5, 0x06D2, 0x8755, 0x0EA5, 0x064A, 0x664F, 0x0A9B, 0xEADA, 0x056A,
    0x0B69, 0xABB2, 0x0B52, 0x0B25, 0x8B2B, 0x0A4B, 0x10AAB, 0x02AD, 0x056D, 0xD5A9,
    0x0DA9, 0x0D92, 0x8E95, 0x0D25, 0x14E4D, 0x0A56, 0x02B6, 0xC2F5, 0x06D5, 0x0EA9,
    0xAF52, 0x0E92, 0x0D26, 0x652E, 0x0A57, 0x10AD6, 0x035A, 0x06D5, 0xAB69, 0x0749,
    0x0693, 0x8A9B, 0x052B, 0x0A5B, 0x4AAE, 0x056A, 0xEDD5, 0x0BA4, 0x0B49, 0xAD53,
    0x0A95, 0x052D, 0x855D, 0x0AB5, 0x12BAA, 0x05D2, 0x0DA5, 0xDE8A, 0x0D4A, 0x0C95,
    0x8A9E, 0x0556, 0x0AB5, 0x4ADA, 0x06D2, 0xC765, 0x0725, 0x064B, 0xA657, 0x0CAB,
    0x055A, 0x656E, 0x0B69, 0x16F52, 0x0B52, 0x0B25, 0xDD0B, 0x0A4B, 0x04AB, 0xA2BB,
    0x05AD, 0x0B6A, 0x4DAA, 0x0D92, 0xEEA5, 0x0D25, 0x0A55, 0xBA4D, 0x04B6, 0x05B5,
    0x76D2, 0x0EC9, 0x10F92, 0x0E92, 0x0D26, 0xD516, 0x0A57, 0x04D6, 0x9365, 0x0755,
    0x0749, 0x674B, 0x0693, 0xEAAB, 0x052B, 0x0A5B, 0xAABA, 0x056A, 0x0B65, 0x8BAA,
    0x0B4A, 0x10D95, 0x0A95, 0x052D, 0xC56D, 0x0AB5, 0x05AA, 0x85D5, 0x0DA5, 0x0D4A,
    0x6E4D, 0x0C96, 0xECCE, 0x0556, 0x0AB5, 0xBAD2, 0x06D2, 0x0EA5, 0x872A, 0x068B,
    0x10697, 0x04AB, 0x055B, 0xD556, 0x0B6A, 0x0752, 0x8B95, 0x0B45, 0x0A8B, 0x4A4F,
    0x04AB // 2100
];
const MONTH_NAMES: string[] = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
const DAY_NAMES: string[] = [
    '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
    '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
    '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'
];
function infoOf(lunarYear: number): number {
    bjccovmwzrwrfz.instrumentFunction(0);
    const index: number = lunarYear - LUNAR_FIRST_YEAR;
    if (index < 0 || index >= LUNAR_INFO.length) {
        bjccovmwzrwrfz.instrumentBranch(0, 0, true);
        bjccovmwzrwrfz.instrumentRegion(0, 1);
        return 0;
    }
    else {
        bjccovmwzrwrfz.instrumentBranch(0, 0, false);
    }
    bjccovmwzrwrfz.instrumentRegion(0, 2);
    return LUNAR_INFO[index];
}
/** 公历日期 → 自 1970-01-01 起的天数。全部走 UTC，避免夏令时 / 时区把一天算成 23 或 25 小时。 */
export function toDayNumber(date: SolarDate): number {
    bjccovmwzrwrfz.instrumentFunction(1);
    bjccovmwzrwrfz.instrumentRegion(1, 1);
    return Date.UTC(date.year, date.month - 1, date.day) / MS_PER_DAY;
}
export function dayNumberOf(year: number, month: number, day: number): number {
    bjccovmwzrwrfz.instrumentFunction(2);
    bjccovmwzrwrfz.instrumentRegion(2, 1);
    return Date.UTC(year, month - 1, day) / MS_PER_DAY;
}
export function fromDayNumber(dayNumber: number): SolarDate {
    bjccovmwzrwrfz.instrumentFunction(3);
    bjccovmwzrwrfz.instrumentRegion(3, 1);
    const date: Date = new Date(dayNumber * MS_PER_DAY);
    const out: SolarDate = { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
    return out;
}
/** 某农历年的闰月（0 = 无闰月）。 */
export function leapMonthOf(lunarYear: number): number {
    bjccovmwzrwrfz.instrumentFunction(4);
    bjccovmwzrwrfz.instrumentRegion(4, 1);
    return (infoOf(lunarYear) >> 13) & 0xF;
}
/**
 * 某农历年某月的天数。monthIndex 0..11 = 正月..腊月，12 = 闰月（当年没有闰月时返回 0）。
 */
export function lunarMonthDays(lunarYear: number, monthIndex: number): number {
    bjccovmwzrwrfz.instrumentFunction(5);
    const info: number = infoOf(lunarYear);
    if (info === 0) {
        bjccovmwzrwrfz.instrumentBranch(5, 0, true);
        bjccovmwzrwrfz.instrumentRegion(5, 1);
        return 0;
    }
    else {
        bjccovmwzrwrfz.instrumentBranch(5, 0, false);
    }
    if (monthIndex === 12) {
        bjccovmwzrwrfz.instrumentBranch(5, 1, true);
        bjccovmwzrwrfz.instrumentRegion(5, 2);
        return leapMonthOf(lunarYear) === 0 ? (bjccovmwzrwrfz.instrumentBranch(5, 2, true), 0) : (bjccovmwzrwrfz.instrumentBranch(5, 2, false), ((info >> 12) & 1) === 1 ? (bjccovmwzrwrfz.instrumentBranch(5, 3, true), 30) : (bjccovmwzrwrfz.instrumentBranch(5, 3, false), 29));
    }
    else {
        bjccovmwzrwrfz.instrumentBranch(5, 1, false);
    }
    bjccovmwzrwrfz.instrumentRegion(5, 3);
    return ((info >> monthIndex) & 1) === 1 ? (bjccovmwzrwrfz.instrumentBranch(5, 4, true), 30) : (bjccovmwzrwrfz.instrumentBranch(5, 4, false), 29);
}
/** 某农历年全年的天数（含闰月）。 */
export function lunarYearDays(lunarYear: number): number {
    bjccovmwzrwrfz.instrumentFunction(6);
    let total: number = 0;
    for (let i: number = 0; i < 13; i++) {
        bjccovmwzrwrfz.instrumentRegion(6, 1);
        total += lunarMonthDays(lunarYear, i);
    }
    bjccovmwzrwrfz.instrumentRegion(6, 2);
    return total;
}
/** 公历日期 → 农历；超出 1900-01-31 ～ 2101-01-28 返回 null。 */
export function solarToLunar(date: SolarDate): LunarDate | null {
    bjccovmwzrwrfz.instrumentFunction(7);
    let offset: number = toDayNumber(date) - BASE_DAY_NUMBER;
    if (offset < 0) {
        bjccovmwzrwrfz.instrumentBranch(7, 0, true);
        bjccovmwzrwrfz.instrumentRegion(7, 1);
        return null;
    }
    else {
        bjccovmwzrwrfz.instrumentBranch(7, 0, false);
    }
    let lunarYear: number = LUNAR_FIRST_YEAR;
    while (lunarYear <= LUNAR_LAST_YEAR) {
        bjccovmwzrwrfz.instrumentRegion(7, 2);
        const yearLength: number = lunarYearDays(lunarYear);
        if (yearLength === 0 || offset < yearLength) {
            bjccovmwzrwrfz.instrumentBranch(7, 1, true);
            bjccovmwzrwrfz.instrumentRegion(7, 3);
            break;
        }
        else {
            bjccovmwzrwrfz.instrumentBranch(7, 1, false);
        }
        bjccovmwzrwrfz.instrumentRegion(7, 10);
        offset -= yearLength;
        lunarYear++;
    }
    if (lunarYear > LUNAR_LAST_YEAR) {
        bjccovmwzrwrfz.instrumentBranch(7, 2, true);
        bjccovmwzrwrfz.instrumentRegion(7, 4);
        return null;
    }
    else {
        bjccovmwzrwrfz.instrumentBranch(7, 2, false);
    }
    const leap: number = leapMonthOf(lunarYear);
    for (let m: number = 0; m < 12; m++) {
        bjccovmwzrwrfz.instrumentRegion(7, 5);
        const regularDays: number = lunarMonthDays(lunarYear, m);
        if (offset < regularDays) {
            bjccovmwzrwrfz.instrumentBranch(7, 3, true);
            bjccovmwzrwrfz.instrumentRegion(7, 6);
            const regular: LunarDate = { year: lunarYear, month: m + 1, day: offset + 1, isLeap: false };
            return regular;
        }
        else {
            bjccovmwzrwrfz.instrumentBranch(7, 3, false);
        }
        offset -= regularDays;
        if (leap === m + 1) {
            bjccovmwzrwrfz.instrumentBranch(7, 4, true);
            bjccovmwzrwrfz.instrumentRegion(7, 7);
            const leapDays: number = lunarMonthDays(lunarYear, 12);
            if (offset < leapDays) {
                bjccovmwzrwrfz.instrumentBranch(7, 5, true);
                bjccovmwzrwrfz.instrumentRegion(7, 8);
                const inLeap: LunarDate = { year: lunarYear, month: leap, day: offset + 1, isLeap: true };
                return inLeap;
            }
            else {
                bjccovmwzrwrfz.instrumentBranch(7, 5, false);
            }
            bjccovmwzrwrfz.instrumentRegion(7, 11);
            offset -= leapDays;
        }
        else {
            bjccovmwzrwrfz.instrumentBranch(7, 4, false);
        }
    }
    bjccovmwzrwrfz.instrumentRegion(7, 9);
    return null;
}
/** 农历日期是否真实存在（当年有这个闰月、当月有这一天）。 */
export function isLunarDateValid(date: LunarDate): boolean {
    bjccovmwzrwrfz.instrumentFunction(8);
    if (date.year < LUNAR_FIRST_YEAR || date.year > LUNAR_LAST_YEAR) {
        bjccovmwzrwrfz.instrumentBranch(8, 0, true);
        bjccovmwzrwrfz.instrumentRegion(8, 1);
        return false;
    }
    else {
        bjccovmwzrwrfz.instrumentBranch(8, 0, false);
    }
    if (date.month < 1 || date.month > 12 || date.day < 1) {
        bjccovmwzrwrfz.instrumentBranch(8, 1, true);
        bjccovmwzrwrfz.instrumentRegion(8, 2);
        return false;
    }
    else {
        bjccovmwzrwrfz.instrumentBranch(8, 1, false);
    }
    if (date.isLeap && leapMonthOf(date.year) !== date.month) {
        bjccovmwzrwrfz.instrumentBranch(8, 2, true);
        bjccovmwzrwrfz.instrumentRegion(8, 3);
        return false;
    }
    else {
        bjccovmwzrwrfz.instrumentBranch(8, 2, false);
    }
    bjccovmwzrwrfz.instrumentRegion(8, 4);
    const days: number = lunarMonthDays(date.year, date.isLeap ? (bjccovmwzrwrfz.instrumentBranch(8, 3, true), 12) : (bjccovmwzrwrfz.instrumentBranch(8, 3, false), date.month - 1));
    return days > 0 && date.day <= days;
}
/** 农历日期 → 公历；无效日期返回 null。 */
export function lunarToSolar(date: LunarDate): SolarDate | null {
    bjccovmwzrwrfz.instrumentFunction(9);
    if (!isLunarDateValid(date)) {
        bjccovmwzrwrfz.instrumentBranch(9, 0, true);
        bjccovmwzrwrfz.instrumentRegion(9, 1);
        return null;
    }
    else {
        bjccovmwzrwrfz.instrumentBranch(9, 0, false);
    }
    let days: number = 0;
    for (let y: number = LUNAR_FIRST_YEAR; y < date.year; y++) {
        bjccovmwzrwrfz.instrumentRegion(9, 2);
        days += lunarYearDays(y);
    }
    const leap: number = leapMonthOf(date.year);
    for (let m: number = 0; m < 12; m++) {
        bjccovmwzrwrfz.instrumentRegion(9, 3);
        if (!date.isLeap && m + 1 === date.month) {
            bjccovmwzrwrfz.instrumentBranch(9, 1, true);
            bjccovmwzrwrfz.instrumentRegion(9, 4);
            break;
        }
        else {
            bjccovmwzrwrfz.instrumentBranch(9, 1, false);
        }
        days += lunarMonthDays(date.year, m);
        if (leap === m + 1) {
            bjccovmwzrwrfz.instrumentBranch(9, 2, true);
            bjccovmwzrwrfz.instrumentRegion(9, 5);
            if (date.isLeap) {
                bjccovmwzrwrfz.instrumentBranch(9, 3, true);
                bjccovmwzrwrfz.instrumentRegion(9, 6);
                break;
            }
            else {
                bjccovmwzrwrfz.instrumentBranch(9, 3, false);
            }
            bjccovmwzrwrfz.instrumentRegion(9, 8);
            days += lunarMonthDays(date.year, 12);
        }
        else {
            bjccovmwzrwrfz.instrumentBranch(9, 2, false);
        }
    }
    bjccovmwzrwrfz.instrumentRegion(9, 7);
    return fromDayNumber(BASE_DAY_NUMBER + days + date.day - 1);
}
/** 某农历年的全部月份（含闰月，按先后排序）。 */
export function lunarMonthsOfYear(lunarYear: number): LunarMonthInfo[] {
    bjccovmwzrwrfz.instrumentFunction(10);
    const out: LunarMonthInfo[] = [];
    if (lunarYear < LUNAR_FIRST_YEAR || lunarYear > LUNAR_LAST_YEAR) {
        bjccovmwzrwrfz.instrumentBranch(10, 0, true);
        bjccovmwzrwrfz.instrumentRegion(10, 1);
        return out;
    }
    else {
        bjccovmwzrwrfz.instrumentBranch(10, 0, false);
    }
    const leap: number = leapMonthOf(lunarYear);
    let order: number = 0;
    for (let m: number = 1; m <= 12; m++) {
        bjccovmwzrwrfz.instrumentRegion(10, 2);
        const regular: LunarMonthInfo = { month: m, isLeap: false, days: lunarMonthDays(lunarYear, m - 1), order: order };
        out.push(regular);
        order++;
        if (leap === m) {
            bjccovmwzrwrfz.instrumentBranch(10, 1, true);
            bjccovmwzrwrfz.instrumentRegion(10, 3);
            const leapInfo: LunarMonthInfo = { month: m, isLeap: true, days: lunarMonthDays(lunarYear, 12), order: order };
            out.push(leapInfo);
            order++;
        }
        else {
            bjccovmwzrwrfz.instrumentBranch(10, 1, false);
        }
    }
    bjccovmwzrwrfz.instrumentRegion(10, 4);
    return out;
}
/**
 * 把可能不存在的农历日兜底成真实日期：
 * 闰月生日在非闰年 → 按正常月份过；三十遇小月 → 取当月最后一天。
 */
export function clampLunarDate(date: LunarDate, targetYear: number): LunarDate {
    bjccovmwzrwrfz.instrumentFunction(11);
    bjccovmwzrwrfz.instrumentRegion(11, 1);
    const leap: number = leapMonthOf(targetYear);
    const useLeap: boolean = date.isLeap && leap === date.month;
    const monthDays: number = lunarMonthDays(targetYear, useLeap ? (bjccovmwzrwrfz.instrumentBranch(11, 0, true), 12) : (bjccovmwzrwrfz.instrumentBranch(11, 0, false), date.month - 1));
    const out: LunarDate = {
        year: targetYear,
        month: date.month,
        day: monthDays > 0 ? (bjccovmwzrwrfz.instrumentBranch(11, 1, true), Math.min(date.day, monthDays)) : (bjccovmwzrwrfz.instrumentBranch(11, 1, false), date.day),
        isLeap: useLeap
    };
    return out;
}
export function lunarMonthName(date: LunarDate): string {
    bjccovmwzrwrfz.instrumentFunction(12);
    bjccovmwzrwrfz.instrumentRegion(12, 1);
    return (date.isLeap ? (bjccovmwzrwrfz.instrumentBranch(12, 0, true), '闰') : (bjccovmwzrwrfz.instrumentBranch(12, 0, false), '')) + MONTH_NAMES[date.month - 1];
}
export function lunarDayName(day: number): string {
    bjccovmwzrwrfz.instrumentFunction(13);
    bjccovmwzrwrfz.instrumentRegion(13, 1);
    return DAY_NAMES[day - 1] || '';
}
/** 例：腊月十八 / 闰六月初一 */
export function lunarDateText(date: LunarDate): string {
    bjccovmwzrwrfz.instrumentFunction(14);
    bjccovmwzrwrfz.instrumentRegion(14, 1);
    return lunarMonthName(date) + lunarDayName(date.day);
}
/** 从公历日期取农历文本；超范围返回空串。 */
export function lunarTextOfSolar(date: SolarDate): string {
    bjccovmwzrwrfz.instrumentFunction(15);
    bjccovmwzrwrfz.instrumentRegion(15, 1);
    const lunar: LunarDate | null = solarToLunar(date);
    return lunar ? (bjccovmwzrwrfz.instrumentBranch(15, 0, true), lunarDateText(lunar)) : (bjccovmwzrwrfz.instrumentBranch(15, 0, false), '');
}
