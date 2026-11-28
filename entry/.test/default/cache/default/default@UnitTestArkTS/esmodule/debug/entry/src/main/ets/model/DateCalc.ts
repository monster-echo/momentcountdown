import type { CountFromMode, CountdownEvent, DurationBreakdown, EventState, EventView, LeapDayRule } from '../common/Types';
import { clampLunarDate, fromDayNumber, lunarDateText, lunarToSolar, solarToLunar, toDayNumber } from "@normalized:N&&&entry/src/main/ets/model/LunarCalendar&";
import type { SolarDate } from "@normalized:N&&&entry/src/main/ets/model/LunarCalendar&";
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
let bjccovmwzrwrar = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/model/DateCalc.ets", hash: "618ff0b0ca67a13ac5b0c6e48d0976fe07bc546dbadafe30637ec48e4e641b3e", lineCnt: 293, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "todayLocal", count: 0, regions: { 0: { startLoc: { line: 28, col: 1 }, endLoc: { line: 32, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 29, col: 3 }, endLoc: { line: 32, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 0 }, 1: { name: "parseDate", count: 0, regions: { 0: { startLoc: { line: 34, col: 1 }, endLoc: { line: 42, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 35, col: 3 }, endLoc: { line: 42, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 }, 2: { name: "formatDate", count: 0, regions: { 0: { startLoc: { line: 44, col: 1 }, endLoc: { line: 46, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 45, col: 3 }, endLoc: { line: 46, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "pad2", count: 0, regions: { 0: { startLoc: { line: 48, col: 1 }, endLoc: { line: 50, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 49, col: 3 }, endLoc: { line: 50, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 49, col: 10 }, endLoc: { line: 49, col: 47 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 3 }, 4: { name: "isLeapYear", count: 0, regions: { 0: { startLoc: { line: 52, col: 1 }, endLoc: { line: 54, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 53, col: 3 }, endLoc: { line: 54, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 4 }, 5: { name: "daysInMonth", count: 0, regions: { 0: { startLoc: { line: 56, col: 1 }, endLoc: { line: 61, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 57, col: 20 }, endLoc: { line: 59, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 60, col: 3 }, endLoc: { line: 61, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 57, col: 7 }, endLoc: { line: 57, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 58, col: 12 }, endLoc: { line: 58, col: 38 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 60, col: 10 }, endLoc: { line: 60, col: 77 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 5 }, 6: { name: "weekdayIndex", count: 0, regions: { 0: { startLoc: { line: 64, col: 1 }, endLoc: { line: 67, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 65, col: 3 }, endLoc: { line: 67, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 6 }, 7: { name: "formatDisplayDate", count: 0, regions: { 0: { startLoc: { line: 70, col: 1 }, endLoc: { line: 72, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 71, col: 3 }, endLoc: { line: 72, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 7 }, 8: { name: "formatShortDate", count: 0, regions: { 0: { startLoc: { line: 75, col: 1 }, endLoc: { line: 77, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 76, col: 3 }, endLoc: { line: 77, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 8 }, 9: { name: "addMonths", count: 0, regions: { 0: { startLoc: { line: 80, col: 1 }, endLoc: { line: 86, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 81, col: 3 }, endLoc: { line: 86, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 9 }, 10: { name: "diffDays", count: 0, regions: { 0: { startLoc: { line: 88, col: 1 }, endLoc: { line: 90, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 89, col: 3 }, endLoc: { line: 90, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 10 }, 11: { name: "dateOfTimestamp", count: 0, regions: { 0: { startLoc: { line: 93, col: 1 }, endLoc: { line: 97, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 94, col: 3 }, endLoc: { line: 97, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 11 }, 12: { name: "resolveOccurrence", count: 0, regions: { 0: { startLoc: { line: 106, col: 1 }, endLoc: { line: 172, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 108, col: 60 }, endLoc: { line: 110, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 113, col: 34 }, endLoc: { line: 115, col: 4 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 116, col: 34 }, endLoc: { line: 119, col: 4 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 120, col: 35 }, endLoc: { line: 139, col: 4 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 123, col: 5 }, endLoc: { line: 137, col: 6 }, count: 0, ignored: 0 }, 6: { startLoc: { line: 129, col: 50 }, endLoc: { line: 131, col: 8 }, count: 0, ignored: 0 }, 7: { startLoc: { line: 133, col: 23 }, endLoc: { line: 136, col: 8 }, count: 0, ignored: 0 }, 8: { startLoc: { line: 141, col: 22 }, endLoc: { line: 154, col: 4 }, count: 0, ignored: 0 }, 9: { startLoc: { line: 144, col: 5 }, endLoc: { line: 152, col: 6 }, count: 0, ignored: 0 }, 10: { startLoc: { line: 148, col: 55 }, endLoc: { line: 150, col: 8 }, count: 0, ignored: 0 }, 11: { startLoc: { line: 155, col: 3 }, endLoc: { line: 170, col: 4 }, count: 0, ignored: 0 }, 12: { startLoc: { line: 157, col: 67 }, endLoc: { line: 165, col: 6 }, count: 0, ignored: 0 }, 13: { startLoc: { line: 161, col: 50 }, endLoc: { line: 163, col: 8 }, count: 0, ignored: 0 }, 14: { startLoc: { line: 167, col: 48 }, endLoc: { line: 169, col: 6 }, count: 0, ignored: 0 }, 15: { startLoc: { line: 171, col: 3 }, endLoc: { line: 172, col: 2 }, count: 0, ignored: 0 }, 16: { startLoc: { line: 138, col: 5 }, endLoc: { line: 139, col: 4 }, count: 0, ignored: 0 }, 17: { startLoc: { line: 153, col: 5 }, endLoc: { line: 154, col: 4 }, count: 0, ignored: 0 }, 18: { startLoc: { line: 151, col: 7 }, endLoc: { line: 152, col: 6 }, count: 0, ignored: 0 }, 19: { startLoc: { line: 164, col: 7 }, endLoc: { line: 165, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 108, col: 7 }, endLoc: { line: 108, col: 58 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 113, col: 7 }, endLoc: { line: 113, col: 32 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 116, col: 7 }, endLoc: { line: 116, col: 32 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 120, col: 7 }, endLoc: { line: 120, col: 33 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 4: { startLoc: { line: 129, col: 11 }, endLoc: { line: 129, col: 48 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 5: { startLoc: { line: 133, col: 11 }, endLoc: { line: 133, col: 21 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 6: { startLoc: { line: 141, col: 7 }, endLoc: { line: 141, col: 20 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 7: { startLoc: { line: 143, col: 38 }, endLoc: { line: 143, col: 79 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 8: { startLoc: { line: 148, col: 11 }, endLoc: { line: 148, col: 53 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 9: { startLoc: { line: 157, col: 9 }, endLoc: { line: 157, col: 65 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 10: { startLoc: { line: 158, col: 36 }, endLoc: { line: 160, col: 44 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 11: { startLoc: { line: 161, col: 11 }, endLoc: { line: 161, col: 48 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 12: { startLoc: { line: 167, col: 9 }, endLoc: { line: 167, col: 46 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 12 }, 13: { name: "breakdownDuration", count: 0, regions: { 0: { startLoc: { line: 178, col: 1 }, endLoc: { line: 196, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 180, col: 3 }, endLoc: { line: 182, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 184, col: 3 }, endLoc: { line: 186, col: 4 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 187, col: 3 }, endLoc: { line: 196, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 13 }, 14: { name: "computeView", count: 0, regions: { 0: { startLoc: { line: 199, col: 1 }, endLoc: { line: 272, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 209, col: 33 }, endLoc: { line: 219, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 219, col: 10 }, endLoc: { line: 233, col: 4 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 210, col: 35 }, endLoc: { line: 214, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 214, col: 12 }, endLoc: { line: 218, col: 6 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 221, col: 19 }, endLoc: { line: 224, col: 6 }, count: 0, ignored: 0 }, 6: { startLoc: { line: 224, col: 12 }, endLoc: { line: 232, col: 6 }, count: 0, ignored: 0 }, 7: { startLoc: { line: 224, col: 28 }, endLoc: { line: 228, col: 6 }, count: 0, ignored: 0 }, 8: { startLoc: { line: 228, col: 12 }, endLoc: { line: 232, col: 6 }, count: 0, ignored: 0 }, 9: { startLoc: { line: 239, col: 34 }, endLoc: { line: 247, col: 4 }, count: 0, ignored: 0 }, 10: { startLoc: { line: 240, col: 35 }, endLoc: { line: 242, col: 6 }, count: 0, ignored: 0 }, 11: { startLoc: { line: 242, col: 12 }, endLoc: { line: 246, col: 6 }, count: 0, ignored: 0 }, 12: { startLoc: { line: 242, col: 31 }, endLoc: { line: 244, col: 6 }, count: 0, ignored: 0 }, 13: { startLoc: { line: 244, col: 12 }, endLoc: { line: 246, col: 6 }, count: 0, ignored: 0 }, 14: { startLoc: { line: 252, col: 49 }, endLoc: { line: 254, col: 4 }, count: 0, ignored: 0 }, 15: { startLoc: { line: 255, col: 3 }, endLoc: { line: 272, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 209, col: 7 }, endLoc: { line: 209, col: 31 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 210, col: 9 }, endLoc: { line: 210, col: 33 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 216, col: 42 }, endLoc: { line: 216, col: 70 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 221, col: 9 }, endLoc: { line: 221, col: 17 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 4: { startLoc: { line: 224, col: 16 }, endLoc: { line: 224, col: 26 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 5: { startLoc: { line: 234, col: 30 }, endLoc: { line: 234, col: 66 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 6: { startLoc: { line: 235, col: 29 }, endLoc: { line: 235, col: 76 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 7: { startLoc: { line: 236, col: 29 }, endLoc: { line: 236, col: 86 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 8: { startLoc: { line: 237, col: 61 }, endLoc: { line: 237, col: 95 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 9: { startLoc: { line: 239, col: 7 }, endLoc: { line: 239, col: 32 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 10: { startLoc: { line: 240, col: 9 }, endLoc: { line: 240, col: 33 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 11: { startLoc: { line: 242, col: 16 }, endLoc: { line: 242, col: 29 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 12: { startLoc: { line: 243, col: 26 }, endLoc: { line: 243, col: 86 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 13: { startLoc: { line: 252, col: 7 }, endLoc: { line: 252, col: 47 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 14 }, 15: { name: "compareEvents", count: 0, regions: { 0: { startLoc: { line: 275, col: 1 }, endLoc: { line: 292, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 278, col: 18 }, endLoc: { line: 280, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 281, col: 104 }, endLoc: { line: 285, col: 4 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 288, col: 18 }, endLoc: { line: 290, col: 4 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 291, col: 3 }, endLoc: { line: 292, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 276, col: 22 }, endLoc: { line: 276, col: 44 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 277, col: 22 }, endLoc: { line: 277, col: 44 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 278, col: 7 }, endLoc: { line: 278, col: 16 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 281, col: 7 }, endLoc: { line: 281, col: 102 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 4: { startLoc: { line: 282, col: 24 }, endLoc: { line: 282, col: 73 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 5: { startLoc: { line: 283, col: 24 }, endLoc: { line: 283, col: 73 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 6: { startLoc: { line: 286, col: 22 }, endLoc: { line: 286, col: 110 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 7: { startLoc: { line: 286, col: 58 }, endLoc: { line: 286, col: 110 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 8: { startLoc: { line: 287, col: 22 }, endLoc: { line: 287, col: 110 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 9: { startLoc: { line: 287, col: 58 }, endLoc: { line: 287, col: 110 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 10: { startLoc: { line: 288, col: 7 }, endLoc: { line: 288, col: 16 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 15 } }, exeLine: { 0: 2, 1: 3, 2: 4, 3: 5, 4: 6, 5: 7, 6: 8, 7: 9, 8: 10, 9: 11, 10: 12, 11: 13, 12: 14, 13: 15, 14: 16, 15: 17, 16: 26, 17: 28, 18: 29, 19: 30, 20: 31, 21: 34, 22: 35, 23: 36, 24: 37, 25: 38, 26: 39, 27: 41, 28: 44, 29: 45, 30: 48, 31: 49, 32: 52, 33: 53, 34: 56, 35: 57, 36: 58, 37: 60, 38: 64, 39: 65, 40: 66, 41: 70, 42: 71, 43: 75, 44: 76, 45: 80, 46: 81, 47: 82, 48: 83, 49: 84, 50: 85, 51: 88, 52: 89, 53: 93, 54: 94, 55: 95, 56: 96, 57: 106, 58: 107, 59: 108, 60: 109, 61: 111, 62: 112, 63: 113, 64: 114, 65: 116, 66: 117, 67: 118, 68: 120, 69: 121, 70: 122, 71: 123, 72: 124, 73: 125, 74: 126, 75: 127, 76: 129, 77: 130, 78: 132, 79: 133, 80: 134, 81: 135, 82: 138, 83: 141, 84: 142, 85: 143, 86: 144, 87: 145, 88: 146, 89: 147, 90: 148, 91: 149, 92: 151, 93: 153, 94: 155, 95: 156, 96: 157, 97: 158, 98: 159, 99: 160, 100: 161, 101: 162, 102: 164, 103: 166, 104: 167, 105: 168, 106: 171, 107: 178, 108: 179, 109: 180, 110: 181, 111: 183, 112: 184, 113: 185, 114: 187, 115: 188, 116: 189, 117: 190, 118: 191, 119: 192, 120: 193, 121: 195, 122: 199, 123: 200, 124: 201, 125: 202, 126: 203, 127: 204, 128: 205, 129: 206, 130: 207, 131: 208, 132: 209, 133: 210, 134: 211, 135: 212, 136: 213, 137: 214, 138: 215, 139: 216, 140: 217, 141: 219, 142: 220, 143: 221, 144: 222, 145: 223, 146: 224, 147: 225, 148: 226, 149: 227, 150: 228, 151: 229, 152: 230, 153: 231, 154: 234, 155: 235, 156: 236, 157: 237, 158: 238, 159: 239, 160: 240, 161: 241, 162: 242, 163: 243, 164: 244, 165: 245, 166: 248, 167: 249, 168: 250, 169: 251, 170: 252, 171: 253, 172: 255, 173: 256, 174: 257, 175: 258, 176: 259, 177: 260, 178: 261, 179: 262, 180: 263, 181: 264, 182: 265, 183: 266, 184: 267, 185: 268, 186: 269, 187: 271, 188: 275, 189: 276, 190: 277, 191: 278, 192: 279, 193: 281, 194: 282, 195: 283, 196: 284, 197: 286, 198: 287, 199: 288, 200: 289, 201: 291 } });
/**
 * 日期与重复规则：全部是纯函数，不依赖 ArkUI，页面、桌面卡片进程、代理提醒共用同一份口径。
 *
 * 天数一律用「本地自然日的公历日期 → UTC 日序」相减，不受时区、夏令时影响；
 * 「今天」由调用方按设备时区取好传入，方便测试与跨零点刷新。
 */
const WEEKDAY_NAMES: string[] = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
export function todayLocal(): SolarDate {
    bjccovmwzrwrar.instrumentFunction(0);
    bjccovmwzrwrar.instrumentRegion(0, 1);
    const now: Date = new Date();
    const out: SolarDate = { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
    return out;
}
export function parseDate(text: string): SolarDate {
    bjccovmwzrwrar.instrumentFunction(1);
    bjccovmwzrwrar.instrumentRegion(1, 1);
    const parts: string[] = text.split('-');
    const out: SolarDate = {
        year: Number(parts[0]) || 1970,
        month: Number(parts[1]) || 1,
        day: Number(parts[2]) || 1
    };
    return out;
}
export function formatDate(date: SolarDate): string {
    bjccovmwzrwrar.instrumentFunction(2);
    bjccovmwzrwrar.instrumentRegion(2, 1);
    return `${date.year}-${pad2(date.month)}-${pad2(date.day)}`;
}
function pad2(value: number): string {
    bjccovmwzrwrar.instrumentFunction(3);
    bjccovmwzrwrar.instrumentRegion(3, 1);
    return value < 10 ? (bjccovmwzrwrar.instrumentBranch(3, 0, true), `0${value}`) : (bjccovmwzrwrar.instrumentBranch(3, 0, false), `${value}`);
}
export function isLeapYear(year: number): boolean {
    bjccovmwzrwrar.instrumentFunction(4);
    bjccovmwzrwrar.instrumentRegion(4, 1);
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}
export function daysInMonth(year: number, month: number): number {
    bjccovmwzrwrar.instrumentFunction(5);
    if (month === 2) {
        bjccovmwzrwrar.instrumentBranch(5, 0, true);
        bjccovmwzrwrar.instrumentRegion(5, 1);
        return isLeapYear(year) ? (bjccovmwzrwrar.instrumentBranch(5, 1, true), 29) : (bjccovmwzrwrar.instrumentBranch(5, 1, false), 28);
    }
    else {
        bjccovmwzrwrar.instrumentBranch(5, 0, false);
    }
    bjccovmwzrwrar.instrumentRegion(5, 2);
    return month === 4 || month === 6 || month === 9 || month === 11 ? (bjccovmwzrwrar.instrumentBranch(5, 2, true), 30) : (bjccovmwzrwrar.instrumentBranch(5, 2, false), 31);
}
/** 0 = 周日 … 6 = 周六 */
export function weekdayIndex(date: SolarDate): number {
    bjccovmwzrwrar.instrumentFunction(6);
    bjccovmwzrwrar.instrumentRegion(6, 1);
    const dayNumber: number = toDayNumber(date);
    return ((dayNumber % 7) + 7 + 4) % 7;
}
/** 2026.12.20 周日 */
export function formatDisplayDate(date: SolarDate): string {
    bjccovmwzrwrar.instrumentFunction(7);
    bjccovmwzrwrar.instrumentRegion(7, 1);
    return `${date.year}.${pad2(date.month)}.${pad2(date.day)} ${WEEKDAY_NAMES[weekdayIndex(date)]}`;
}
/** 12月20日 周日（海报与卡片用，省去年份） */
export function formatShortDate(date: SolarDate): string {
    bjccovmwzrwrar.instrumentFunction(8);
    bjccovmwzrwrar.instrumentRegion(8, 1);
    return `${date.month}月${date.day}日 ${WEEKDAY_NAMES[weekdayIndex(date)]}`;
}
/** 给日期加 n 个月，日超出目标月时取该月最后一天。 */
export function addMonths(date: SolarDate, n: number): SolarDate {
    bjccovmwzrwrar.instrumentFunction(9);
    bjccovmwzrwrar.instrumentRegion(9, 1);
    const total: number = date.year * 12 + (date.month - 1) + n;
    const year: number = Math.floor(total / 12);
    const month: number = (total % 12) + 1;
    const out: SolarDate = { year: year, month: month, day: Math.min(date.day, daysInMonth(year, month)) };
    return out;
}
export function diffDays(from: SolarDate, to: SolarDate): number {
    bjccovmwzrwrar.instrumentFunction(10);
    bjccovmwzrwrar.instrumentRegion(10, 1);
    return toDayNumber(to) - toDayNumber(from);
}
/** 创建时间戳 → 当天零点的日期。 */
export function dateOfTimestamp(ms: number): SolarDate {
    bjccovmwzrwrar.instrumentFunction(11);
    bjccovmwzrwrar.instrumentRegion(11, 1);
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
    bjccovmwzrwrar.instrumentFunction(12);
    const base: SolarDate = parseDate(event.targetDate);
    if (event.direction === 'up' || event.repeat === 'none') {
        bjccovmwzrwrar.instrumentBranch(12, 0, true);
        bjccovmwzrwrar.instrumentRegion(12, 1);
        return base;
    }
    else {
        bjccovmwzrwrar.instrumentBranch(12, 0, false);
    }
    const todayNumber: number = toDayNumber(today);
    const baseNumber: number = toDayNumber(base);
    if (baseNumber >= todayNumber) {
        bjccovmwzrwrar.instrumentBranch(12, 1, true);
        bjccovmwzrwrar.instrumentRegion(12, 2);
        return base;
    }
    else {
        bjccovmwzrwrar.instrumentBranch(12, 1, false);
    }
    if (event.repeat === 'weekly') {
        bjccovmwzrwrar.instrumentBranch(12, 2, true);
        bjccovmwzrwrar.instrumentRegion(12, 3);
        const overdue: number = (todayNumber - baseNumber) % 7;
        return fromDayNumber(todayNumber + (7 - overdue) % 7);
    }
    else {
        bjccovmwzrwrar.instrumentBranch(12, 2, false);
    }
    if (event.repeat === 'monthly') {
        bjccovmwzrwrar.instrumentBranch(12, 3, true);
        bjccovmwzrwrar.instrumentRegion(12, 4);
        let year: number = today.year;
        let month: number = today.month;
        for (let i: number = 0; i < 24; i++) {
            bjccovmwzrwrar.instrumentRegion(12, 5);
            const candidate: SolarDate = {
                year: year,
                month: month,
                day: Math.min(base.day, daysInMonth(year, month))
            };
            if (toDayNumber(candidate) >= todayNumber) {
                bjccovmwzrwrar.instrumentBranch(12, 4, true);
                bjccovmwzrwrar.instrumentRegion(12, 6);
                return candidate;
            }
            else {
                bjccovmwzrwrar.instrumentBranch(12, 4, false);
            }
            month++;
            if (month > 12) {
                bjccovmwzrwrar.instrumentBranch(12, 5, true);
                bjccovmwzrwrar.instrumentRegion(12, 7);
                month = 1;
                year++;
            }
            else {
                bjccovmwzrwrar.instrumentBranch(12, 5, false);
            }
        }
        bjccovmwzrwrar.instrumentRegion(12, 16);
        return base;
    }
    // yearly
    else {
        bjccovmwzrwrar.instrumentBranch(12, 3, false);
    }
    // yearly
    if (event.isLunar) {
        bjccovmwzrwrar.instrumentBranch(12, 6, true);
        bjccovmwzrwrar.instrumentRegion(12, 8);
        const lunarToday = solarToLunar(today);
        let lunarYear: number = Math.max(lunarToday ? (bjccovmwzrwrar.instrumentBranch(12, 7, true), lunarToday.year) : (bjccovmwzrwrar.instrumentBranch(12, 7, false), today.year), event.lunarYear);
        for (let i: number = 0; i < 4; i++) {
            bjccovmwzrwrar.instrumentRegion(12, 9);
            const target = clampLunarDate({ year: lunarYear, month: event.lunarMonth, day: event.lunarDay, isLeap: event.isLeapMonth }, lunarYear);
            const solar = lunarToSolar(target);
            if (solar && toDayNumber(solar) >= todayNumber) {
                bjccovmwzrwrar.instrumentBranch(12, 8, true);
                bjccovmwzrwrar.instrumentRegion(12, 10);
                return solar;
            }
            else {
                bjccovmwzrwrar.instrumentBranch(12, 8, false);
            }
            bjccovmwzrwrar.instrumentRegion(12, 18);
            lunarYear++;
        }
        bjccovmwzrwrar.instrumentRegion(12, 17);
        return base;
    }
    else {
        bjccovmwzrwrar.instrumentBranch(12, 6, false);
    }
    for (let i: number = 0; i < 4; i++) {
        bjccovmwzrwrar.instrumentRegion(12, 11);
        const year: number = Math.max(today.year + i, base.year);
        if (base.month === 2 && base.day === 29 && !isLeapYear(year)) {
            bjccovmwzrwrar.instrumentBranch(12, 9, true);
            bjccovmwzrwrar.instrumentRegion(12, 12);
            const candidate: SolarDate = leapDayRule === 'mar1'
                ? (bjccovmwzrwrar.instrumentBranch(12, 10, true), { year: year, month: 3, day: 1 }) : (bjccovmwzrwrar.instrumentBranch(12, 10, false), { year: year, month: 2, day: 28 });
            if (toDayNumber(candidate) >= todayNumber) {
                bjccovmwzrwrar.instrumentBranch(12, 11, true);
                bjccovmwzrwrar.instrumentRegion(12, 13);
                return candidate;
            }
            else {
                bjccovmwzrwrar.instrumentBranch(12, 11, false);
            }
            bjccovmwzrwrar.instrumentRegion(12, 19);
            continue;
        }
        else {
            bjccovmwzrwrar.instrumentBranch(12, 9, false);
        }
        const candidate: SolarDate = { year: year, month: base.month, day: base.day };
        if (toDayNumber(candidate) >= todayNumber) {
            bjccovmwzrwrar.instrumentBranch(12, 12, true);
            bjccovmwzrwrar.instrumentRegion(12, 14);
            return candidate;
        }
        else {
            bjccovmwzrwrar.instrumentBranch(12, 12, false);
        }
    }
    bjccovmwzrwrar.instrumentRegion(12, 15);
    return base;
}
/**
 * 正数日的时间拆解（按日历算，不是 30.44 的近似值）。
 * 2025-07-05 → 2026-07-04 是 0 年 11 个月 29 天；→ 2026-07-05 才满 1 年。
 */
export function breakdownDuration(base: SolarDate, today: SolarDate, days: number): DurationBreakdown {
    bjccovmwzrwrar.instrumentFunction(13);
    let years: number = Math.max(0, today.year - base.year);
    while (years > 0 && diffDays(addMonths(base, years * 12), today) < 0) {
        bjccovmwzrwrar.instrumentRegion(13, 1);
        years--;
    }
    let months: number = 0;
    while (months < 11 && diffDays(addMonths(base, years * 12 + months + 1), today) >= 0) {
        bjccovmwzrwrar.instrumentRegion(13, 2);
        months++;
    }
    bjccovmwzrwrar.instrumentRegion(13, 3);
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
export function computeView(event: CountdownEvent, today: SolarDate, countFrom: CountFromMode, leapDayRule: LeapDayRule): EventView {
    bjccovmwzrwrar.instrumentFunction(14);
    const base: SolarDate = parseDate(event.targetDate);
    const occurrence: SolarDate = resolveOccurrence(event, today, leapDayRule);
    const todayNumber: number = toDayNumber(today);
    const baseNumber: number = toDayNumber(base);
    const occurrenceNumber: number = toDayNumber(occurrence);
    let state: EventState = 'future';
    let days: number = 0;
    let captionText: string = '';
    if (event.direction === 'up') {
        bjccovmwzrwrar.instrumentBranch(14, 0, true);
        bjccovmwzrwrar.instrumentRegion(14, 1);
        if (todayNumber < baseNumber) {
            bjccovmwzrwrar.instrumentBranch(14, 1, true);
            bjccovmwzrwrar.instrumentRegion(14, 3);
            state = 'upPending';
            days = baseNumber - todayNumber;
            captionText = '还有 · 天';
        }
        else {
            bjccovmwzrwrar.instrumentBranch(14, 1, false);
            bjccovmwzrwrar.instrumentRegion(14, 4);
            state = 'up';
            days = todayNumber - baseNumber + (countFrom === 'day1' ? (bjccovmwzrwrar.instrumentBranch(14, 2, true), 1) : (bjccovmwzrwrar.instrumentBranch(14, 2, false), 0));
            captionText = '已经 · 天';
        }
    }
    else {
        bjccovmwzrwrar.instrumentBranch(14, 0, false);
        bjccovmwzrwrar.instrumentRegion(14, 2);
        days = occurrenceNumber - todayNumber;
        if (days > 0) {
            bjccovmwzrwrar.instrumentBranch(14, 3, true);
            bjccovmwzrwrar.instrumentRegion(14, 5);
            state = 'future';
            captionText = '还有 · 天';
        }
        else {
            bjccovmwzrwrar.instrumentBranch(14, 3, false);
            bjccovmwzrwrar.instrumentRegion(14, 6);
            if (days === 0) {
                bjccovmwzrwrar.instrumentBranch(14, 4, true);
                bjccovmwzrwrar.instrumentRegion(14, 7);
                state = 'today';
                days = 0;
                captionText = '';
            }
            else {
                bjccovmwzrwrar.instrumentBranch(14, 4, false);
                bjccovmwzrwrar.instrumentRegion(14, 8);
                state = 'past';
                days = -days;
                captionText = '已过 · 可转正数';
            }
        }
    }
    const numberText: string = state === 'today' ? (bjccovmwzrwrar.instrumentBranch(14, 5, true), '今天') : (bjccovmwzrwrar.instrumentBranch(14, 5, false), `${days}`);
    const lunarOfOccurrence = event.isLunar ? (bjccovmwzrwrar.instrumentBranch(14, 6, true), solarToLunar(occurrence)) : (bjccovmwzrwrar.instrumentBranch(14, 6, false), null);
    const lunarText: string = lunarOfOccurrence ? (bjccovmwzrwrar.instrumentBranch(14, 7, true), lunarDateText(lunarOfOccurrence)) : (bjccovmwzrwrar.instrumentBranch(14, 7, false), '');
    const dateText: string = formatDisplayDate(occurrence) + (lunarText ? (bjccovmwzrwrar.instrumentBranch(14, 8, true), ` · ${lunarText}`) : (bjccovmwzrwrar.instrumentBranch(14, 8, false), ''));
    let occurrenceIndex: number = 0;
    if (event.repeat === 'yearly') {
        bjccovmwzrwrar.instrumentBranch(14, 9, true);
        bjccovmwzrwrar.instrumentRegion(14, 9);
        if (event.direction === 'up') {
            bjccovmwzrwrar.instrumentBranch(14, 10, true);
            bjccovmwzrwrar.instrumentRegion(14, 10);
            occurrenceIndex = breakdownDuration(base, today, Math.max(0, todayNumber - baseNumber)).years + 1;
        }
        else {
            bjccovmwzrwrar.instrumentBranch(14, 10, false);
            bjccovmwzrwrar.instrumentRegion(14, 11);
            if (event.isLunar) {
                bjccovmwzrwrar.instrumentBranch(14, 11, true);
                bjccovmwzrwrar.instrumentRegion(14, 12);
                occurrenceIndex = (lunarOfOccurrence ? (bjccovmwzrwrar.instrumentBranch(14, 12, true), lunarOfOccurrence.year) : (bjccovmwzrwrar.instrumentBranch(14, 12, false), event.lunarYear)) - event.lunarYear + 1;
            }
            else {
                bjccovmwzrwrar.instrumentBranch(14, 11, false);
                bjccovmwzrwrar.instrumentRegion(14, 13);
                occurrenceIndex = occurrence.year - base.year + 1;
            }
        }
    }
    else {
        bjccovmwzrwrar.instrumentBranch(14, 9, false);
    }
    const createdDate: SolarDate = dateOfTimestamp(event.createdAt);
    const totalDays: number = occurrenceNumber - toDayNumber(createdDate);
    const elapsedDays: number = todayNumber - toDayNumber(createdDate);
    let progressPercent: number = 0;
    if (event.repeat === 'none' && totalDays > 0) {
        bjccovmwzrwrar.instrumentBranch(14, 13, true);
        bjccovmwzrwrar.instrumentRegion(14, 14);
        progressPercent = Math.max(0, Math.min(100, Math.round(elapsedDays * 100 / totalDays)));
    }
    else {
        bjccovmwzrwrar.instrumentBranch(14, 13, false);
    }
    bjccovmwzrwrar.instrumentRegion(14, 15);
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
    bjccovmwzrwrar.instrumentFunction(15);
    const pa: number = a.event.pinned ? (bjccovmwzrwrar.instrumentBranch(15, 0, true), 0) : (bjccovmwzrwrar.instrumentBranch(15, 0, false), 1);
    const pb: number = b.event.pinned ? (bjccovmwzrwrar.instrumentBranch(15, 1, true), 0) : (bjccovmwzrwrar.instrumentBranch(15, 1, false), 1);
    if (pa !== pb) {
        bjccovmwzrwrar.instrumentBranch(15, 2, true);
        bjccovmwzrwrar.instrumentRegion(15, 1);
        return pa - pb;
    }
    else {
        bjccovmwzrwrar.instrumentBranch(15, 2, false);
    }
    if (a.event.sortOrder !== b.event.sortOrder && (a.event.sortOrder !== 0 || b.event.sortOrder !== 0)) {
        bjccovmwzrwrar.instrumentBranch(15, 3, true);
        bjccovmwzrwrar.instrumentRegion(15, 2);
        const sa: number = a.event.sortOrder === 0 ? (bjccovmwzrwrar.instrumentBranch(15, 4, true), 1e9) : (bjccovmwzrwrar.instrumentBranch(15, 4, false), a.event.sortOrder);
        const sb: number = b.event.sortOrder === 0 ? (bjccovmwzrwrar.instrumentBranch(15, 5, true), 1e9) : (bjccovmwzrwrar.instrumentBranch(15, 5, false), b.event.sortOrder);
        return sa - sb;
    }
    else {
        bjccovmwzrwrar.instrumentBranch(15, 3, false);
    }
    const wa: number = a.state === 'past' ? (bjccovmwzrwrar.instrumentBranch(15, 6, true), 1e9 + a.days) : (bjccovmwzrwrar.instrumentBranch(15, 6, false), a.state === 'today' ? (bjccovmwzrwrar.instrumentBranch(15, 7, true), -1) : (bjccovmwzrwrar.instrumentBranch(15, 7, false), toDayNumber(a.occurrence)));
    const wb: number = b.state === 'past' ? (bjccovmwzrwrar.instrumentBranch(15, 8, true), 1e9 + b.days) : (bjccovmwzrwrar.instrumentBranch(15, 8, false), b.state === 'today' ? (bjccovmwzrwrar.instrumentBranch(15, 9, true), -1) : (bjccovmwzrwrar.instrumentBranch(15, 9, false), toDayNumber(b.occurrence)));
    if (wa !== wb) {
        bjccovmwzrwrar.instrumentBranch(15, 10, true);
        bjccovmwzrwrar.instrumentRegion(15, 3);
        return wa - wb;
    }
    else {
        bjccovmwzrwrar.instrumentBranch(15, 10, false);
    }
    bjccovmwzrwrar.instrumentRegion(15, 4);
    return b.event.createdAt - a.event.createdAt;
}
