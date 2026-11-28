import relationalStore from "@ohos:data.relationalStore";
import type common from "@ohos:app.ability.common";
import hilog from "@ohos:hilog";
import { AppConstants } from "@normalized:N&&&entry/src/main/ets/common/Constants&";
import type { AppSettings, CardBinding, Category, CountdownEvent } from '../common/Types';
import { BUILTIN_CATEGORIES } from "@normalized:N&&&entry/src/main/ets/model/Covers&";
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
let bjccovmwzrwrbm = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/data/EventDatabase.ets", hash: "1e21d1afc7ac26571b5ee48dca29e2c2d93a71e711a1f26798e7779e315eea9c", lineCnt: 479, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "defaultSettings", count: 0, regions: { 0: { startLoc: { line: 11, col: 1 }, endLoc: { line: 28, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 12, col: 3 }, endLoc: { line: 28, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 0 }, 1: { name: "newEventId", count: 0, regions: { 0: { startLoc: { line: 30, col: 1 }, endLoc: { line: 32, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 31, col: 3 }, endLoc: { line: 32, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 }, 2: { name: "emptyEvent", count: 0, regions: { 0: { startLoc: { line: 34, col: 1 }, endLoc: { line: 60, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 35, col: 3 }, endLoc: { line: 60, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "EventDatabase.open", count: 0, regions: { 0: { startLoc: { line: 71, col: 3 }, endLoc: { line: 84, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 72, col: 19 }, endLoc: { line: 74, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 75, col: 23 }, endLoc: { line: 77, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 79, col: 9 }, endLoc: { line: 81, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 81, col: 15 }, endLoc: { line: 83, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 72, col: 9 }, endLoc: { line: 72, col: 17 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 75, col: 9 }, endLoc: { line: 75, col: 21 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 3 }, 4: { name: "EventDatabase.doOpen", count: 0, regions: { 0: { startLoc: { line: 86, col: 3 }, endLoc: { line: 94, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 87, col: 5 }, endLoc: { line: 94, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 4 }, 5: { name: "EventDatabase.createTables", count: 0, regions: { 0: { startLoc: { line: 96, col: 3 }, endLoc: { line: 151, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 97, col: 20 }, endLoc: { line: 99, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 100, col: 5 }, endLoc: { line: 151, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 97, col: 9 }, endLoc: { line: 97, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 5 }, 6: { name: "EventDatabase.seedCategories", count: 0, regions: { 0: { startLoc: { line: 153, col: 3 }, endLoc: { line: 165, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 155, col: 26 }, endLoc: { line: 157, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 158, col: 5 }, endLoc: { line: 164, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 155, col: 9 }, endLoc: { line: 155, col: 24 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 6 }, 7: { name: "EventDatabase.rowToEvent", count: 0, regions: { 0: { startLoc: { line: 169, col: 3 }, endLoc: { line: 203, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 171, col: 9 }, endLoc: { line: 176, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 176, col: 7 }, endLoc: { line: 178, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 173, col: 41 }, endLoc: { line: 175, col: 8 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 179, col: 5 }, endLoc: { line: 203, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 173, col: 11 }, endLoc: { line: 173, col: 39 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 188, col: 18 }, endLoc: { line: 188, col: 87 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 7 }, 8: { name: "EventDatabase.repeatOf", count: 0, regions: { 0: { startLoc: { line: 205, col: 3 }, endLoc: { line: 210, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 206, col: 74 }, endLoc: { line: 208, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 209, col: 5 }, endLoc: { line: 210, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 206, col: 9 }, endLoc: { line: 206, col: 72 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 8 }, 9: { name: "EventDatabase.listEvents", count: 0, regions: { 0: { startLoc: { line: 212, col: 3 }, endLoc: { line: 231, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 213, col: 20 }, endLoc: { line: 215, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 217, col: 27 }, endLoc: { line: 219, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 223, col: 9 }, endLoc: { line: 227, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 227, col: 15 }, endLoc: { line: 229, col: 6 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 224, col: 7 }, endLoc: { line: 226, col: 8 }, count: 0, ignored: 0 }, 6: { startLoc: { line: 230, col: 5 }, endLoc: { line: 231, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 213, col: 9 }, endLoc: { line: 213, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 217, col: 9 }, endLoc: { line: 217, col: 25 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 9 }, 10: { name: "EventDatabase.getEvent", count: 0, regions: { 0: { startLoc: { line: 233, col: 3 }, endLoc: { line: 249, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 234, col: 27 }, endLoc: { line: 236, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 241, col: 9 }, endLoc: { line: 245, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 245, col: 15 }, endLoc: { line: 247, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 242, col: 30 }, endLoc: { line: 244, col: 8 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 248, col: 5 }, endLoc: { line: 249, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 234, col: 9 }, endLoc: { line: 234, col: 25 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 242, col: 11 }, endLoc: { line: 242, col: 28 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 10 }, 11: { name: "EventDatabase.upsertEvent", count: 0, regions: { 0: { startLoc: { line: 251, col: 3 }, endLoc: { line: 279, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 252, col: 20 }, endLoc: { line: 254, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 255, col: 5 }, endLoc: { line: 279, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 252, col: 9 }, endLoc: { line: 252, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 259, col: 17 }, endLoc: { line: 259, col: 38 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 263, col: 22 }, endLoc: { line: 263, col: 47 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 267, col: 15 }, endLoc: { line: 267, col: 35 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 4: { startLoc: { line: 268, col: 17 }, endLoc: { line: 268, col: 39 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 11 }, 12: { name: "EventDatabase.deleteEvent", count: 0, regions: { 0: { startLoc: { line: 281, col: 3 }, endLoc: { line: 288, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 282, col: 20 }, endLoc: { line: 284, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 285, col: 5 }, endLoc: { line: 288, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 282, col: 9 }, endLoc: { line: 282, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 12 }, 13: { name: "EventDatabase.listCategories", count: 0, regions: { 0: { startLoc: { line: 292, col: 3 }, endLoc: { line: 315, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 293, col: 20 }, endLoc: { line: 295, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 300, col: 9 }, endLoc: { line: 311, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 311, col: 15 }, endLoc: { line: 313, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 301, col: 7 }, endLoc: { line: 310, col: 8 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 314, col: 5 }, endLoc: { line: 315, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 293, col: 9 }, endLoc: { line: 293, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 13 }, 14: { name: "EventDatabase.upsertCategory", count: 0, regions: { 0: { startLoc: { line: 317, col: 3 }, endLoc: { line: 329, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 318, col: 20 }, endLoc: { line: 320, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 321, col: 5 }, endLoc: { line: 329, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 318, col: 9 }, endLoc: { line: 318, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 325, col: 16 }, endLoc: { line: 325, col: 40 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 14 }, 15: { name: "EventDatabase.deleteCategory", count: 0, regions: { 0: { startLoc: { line: 331, col: 3 }, endLoc: { line: 338, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 332, col: 20 }, endLoc: { line: 334, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 335, col: 5 }, endLoc: { line: 338, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 332, col: 9 }, endLoc: { line: 332, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 15 }, 16: { name: "EventDatabase.rowToBinding", count: 0, regions: { 0: { startLoc: { line: 342, col: 3 }, endLoc: { line: 353, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 343, col: 5 }, endLoc: { line: 353, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 16 }, 17: { name: "EventDatabase.listBindings", count: 0, regions: { 0: { startLoc: { line: 355, col: 3 }, endLoc: { line: 370, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 356, col: 20 }, endLoc: { line: 358, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 362, col: 9 }, endLoc: { line: 366, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 366, col: 15 }, endLoc: { line: 368, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 363, col: 7 }, endLoc: { line: 365, col: 8 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 369, col: 5 }, endLoc: { line: 370, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 356, col: 9 }, endLoc: { line: 356, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 17 }, 18: { name: "EventDatabase.getBinding", count: 0, regions: { 0: { startLoc: { line: 372, col: 3 }, endLoc: { line: 388, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 373, col: 31 }, endLoc: { line: 375, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 380, col: 9 }, endLoc: { line: 384, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 384, col: 15 }, endLoc: { line: 386, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 381, col: 30 }, endLoc: { line: 383, col: 8 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 387, col: 5 }, endLoc: { line: 388, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 373, col: 9 }, endLoc: { line: 373, col: 29 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 381, col: 11 }, endLoc: { line: 381, col: 28 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 18 }, 19: { name: "EventDatabase.upsertBinding", count: 0, regions: { 0: { startLoc: { line: 390, col: 3 }, endLoc: { line: 404, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 391, col: 20 }, endLoc: { line: 393, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 394, col: 5 }, endLoc: { line: 404, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 391, col: 9 }, endLoc: { line: 391, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 19 }, 20: { name: "EventDatabase.deleteBinding", count: 0, regions: { 0: { startLoc: { line: 406, col: 3 }, endLoc: { line: 413, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 407, col: 20 }, endLoc: { line: 409, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 410, col: 5 }, endLoc: { line: 413, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 407, col: 9 }, endLoc: { line: 407, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 20 }, 21: { name: "EventDatabase.getPref", count: 0, regions: { 0: { startLoc: { line: 417, col: 3 }, endLoc: { line: 433, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 418, col: 20 }, endLoc: { line: 420, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 425, col: 9 }, endLoc: { line: 429, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 429, col: 15 }, endLoc: { line: 431, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 426, col: 30 }, endLoc: { line: 428, col: 8 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 432, col: 5 }, endLoc: { line: 433, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 418, col: 9 }, endLoc: { line: 418, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 426, col: 11 }, endLoc: { line: 426, col: 28 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 21 }, 22: { name: "EventDatabase.setPref", count: 0, regions: { 0: { startLoc: { line: 435, col: 3 }, endLoc: { line: 441, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 436, col: 20 }, endLoc: { line: 438, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 439, col: 5 }, endLoc: { line: 441, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 436, col: 9 }, endLoc: { line: 436, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 22 }, 23: { name: "EventDatabase.loadSettings", count: 0, regions: { 0: { startLoc: { line: 445, col: 3 }, endLoc: { line: 473, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 448, col: 15 }, endLoc: { line: 450, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 451, col: 9 }, endLoc: { line: 469, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 469, col: 7 }, endLoc: { line: 472, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 448, col: 9 }, endLoc: { line: 448, col: 13 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 455, col: 20 }, endLoc: { line: 455, col: 65 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 456, col: 22 }, endLoc: { line: 456, col: 70 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 466, col: 25 }, endLoc: { line: 466, col: 95 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 23 }, 24: { name: "EventDatabase.saveSettings", count: 0, regions: { 0: { startLoc: { line: 475, col: 3 }, endLoc: { line: 477, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 476, col: 5 }, endLoc: { line: 477, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 24 } }, exeLine: { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 8, 7: 9, 8: 11, 9: 12, 10: 13, 11: 14, 12: 15, 13: 16, 14: 17, 15: 18, 16: 19, 17: 20, 18: 21, 19: 22, 20: 23, 21: 24, 22: 25, 23: 27, 24: 30, 25: 31, 26: 34, 27: 35, 28: 36, 29: 37, 30: 38, 31: 39, 32: 40, 33: 41, 34: 42, 35: 43, 36: 44, 37: 45, 38: 46, 39: 47, 40: 48, 41: 49, 42: 50, 43: 51, 44: 52, 45: 53, 46: 54, 47: 55, 48: 56, 49: 57, 50: 59, 51: 67, 52: 68, 53: 69, 54: 71, 55: 72, 56: 73, 57: 75, 58: 76, 59: 78, 60: 79, 61: 80, 62: 81, 63: 82, 64: 86, 65: 87, 66: 88, 67: 89, 68: 91, 69: 92, 70: 93, 71: 96, 72: 97, 73: 98, 74: 100, 75: 125, 76: 134, 77: 145, 78: 153, 79: 154, 80: 155, 81: 156, 82: 158, 83: 159, 84: 160, 85: 161, 86: 163, 87: 169, 88: 170, 89: 171, 90: 172, 91: 173, 92: 174, 93: 176, 94: 177, 95: 179, 96: 180, 97: 181, 98: 182, 99: 183, 100: 184, 101: 185, 102: 186, 103: 187, 104: 188, 105: 189, 106: 190, 107: 191, 108: 192, 109: 193, 110: 194, 111: 195, 112: 196, 113: 197, 114: 198, 115: 199, 116: 200, 117: 202, 118: 205, 119: 206, 120: 207, 121: 209, 122: 212, 123: 213, 124: 214, 125: 216, 126: 217, 127: 218, 128: 220, 129: 221, 130: 222, 131: 223, 132: 224, 133: 225, 134: 227, 135: 228, 136: 230, 137: 233, 138: 234, 139: 235, 140: 237, 141: 238, 142: 239, 143: 240, 144: 241, 145: 242, 146: 243, 147: 245, 148: 246, 149: 248, 150: 251, 151: 252, 152: 253, 153: 255, 154: 256, 155: 257, 156: 258, 157: 259, 158: 260, 159: 261, 160: 262, 161: 263, 162: 264, 163: 265, 164: 266, 165: 267, 166: 268, 167: 269, 168: 270, 169: 271, 170: 272, 171: 273, 172: 274, 173: 275, 174: 276, 175: 278, 176: 281, 177: 282, 178: 283, 179: 285, 180: 286, 181: 287, 182: 292, 183: 293, 184: 294, 185: 296, 186: 297, 187: 298, 188: 299, 189: 300, 190: 301, 191: 302, 192: 303, 193: 304, 194: 305, 195: 306, 196: 307, 197: 309, 198: 311, 199: 312, 200: 314, 201: 317, 202: 318, 203: 319, 204: 321, 205: 322, 206: 323, 207: 324, 208: 325, 209: 326, 210: 328, 211: 331, 212: 332, 213: 333, 214: 335, 215: 336, 216: 337, 217: 342, 218: 343, 219: 344, 220: 345, 221: 346, 222: 347, 223: 348, 224: 349, 225: 350, 226: 352, 227: 355, 228: 356, 229: 357, 230: 359, 231: 360, 232: 361, 233: 362, 234: 363, 235: 364, 236: 366, 237: 367, 238: 369, 239: 372, 240: 373, 241: 374, 242: 376, 243: 377, 244: 378, 245: 379, 246: 380, 247: 381, 248: 382, 249: 384, 250: 385, 251: 387, 252: 390, 253: 391, 254: 392, 255: 394, 256: 395, 257: 396, 258: 397, 259: 398, 260: 399, 261: 400, 262: 401, 263: 403, 264: 406, 265: 407, 266: 408, 267: 410, 268: 411, 269: 412, 270: 417, 271: 418, 272: 419, 273: 421, 274: 422, 275: 423, 276: 424, 277: 425, 278: 426, 279: 427, 280: 429, 281: 430, 282: 432, 283: 435, 284: 436, 285: 437, 286: 439, 287: 440, 288: 445, 289: 446, 290: 447, 291: 448, 292: 449, 293: 451, 294: 452, 295: 453, 296: 454, 297: 455, 298: 456, 299: 457, 300: 458, 301: 459, 302: 460, 303: 461, 304: 462, 305: 463, 306: 464, 307: 465, 308: 466, 309: 468, 310: 469, 311: 470, 312: 471, 313: 475, 314: 476 } });
const TAG: string = 'MomentDb';
const SETTINGS_KEY: string = 'settings';
export function defaultSettings(): AppSettings {
    bjccovmwzrwrbm.instrumentFunction(0);
    bjccovmwzrwrbm.instrumentRegion(0, 1);
    const settings: AppSettings = {
        defaultRemindTime: '09:00',
        countFrom: 'day1',
        leapDayRule: 'feb28',
        accent: 'orange',
        themeMode: 'system',
        pro: false,
        privacyAccepted: false,
        guideDismissed: false,
        guideShownOnce: false,
        cardSkin1x2: 'skin_cover',
        cardSkin2x2: 'skin_cover',
        cardSkin2x4: 'skin_night',
        defaultCoverId: ''
    };
    return settings;
}
export function newEventId(): string {
    bjccovmwzrwrbm.instrumentFunction(1);
    bjccovmwzrwrbm.instrumentRegion(1, 1);
    return `e${Date.now().toString(36)}${Math.floor(Math.random() * 1679616).toString(36).padStart(4, '0')}`;
}
export function emptyEvent(): CountdownEvent {
    bjccovmwzrwrbm.instrumentFunction(2);
    bjccovmwzrwrbm.instrumentRegion(2, 1);
    const now: number = Date.now();
    const event: CountdownEvent = {
        id: newEventId(),
        title: '',
        targetDate: '',
        isLunar: false,
        lunarYear: 0,
        lunarMonth: 0,
        lunarDay: 0,
        isLeapMonth: false,
        direction: 'down',
        repeat: 'none',
        categoryId: 'life',
        pinned: false,
        archived: false,
        coverId: 'b_life_sage',
        customBgPath: '',
        remindDays: [0],
        remindTime: '09:00',
        note: '',
        createdAt: now,
        updatedAt: now,
        sortOrder: 0
    };
    return event;
}
/**
 * 本地库（RelationalStore / SQLite）。主进程与卡片进程都会打开它：
 * 卡片进程每次 onUpdateForm 直接读库重算天数，不依赖主进程写快照，
 * 所以改完日子只要让卡片刷新就一定是最新的。
 */
export class EventDatabase {
    private rdb: relationalStore.RdbStore | null = null;
    private opening: Promise<void> | null = null;
    async open(context: common.Context): Promise<void> {
        bjccovmwzrwrbm.instrumentFunction(3);
        if (this.rdb) {
            bjccovmwzrwrbm.instrumentBranch(3, 0, true);
            bjccovmwzrwrbm.instrumentRegion(3, 1);
            return;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(3, 0, false);
        }
        if (this.opening) {
            bjccovmwzrwrbm.instrumentBranch(3, 1, true);
            bjccovmwzrwrbm.instrumentRegion(3, 2);
            return this.opening;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(3, 1, false);
        }
        this.opening = this.doOpen(context);
        try {
            bjccovmwzrwrbm.instrumentRegion(3, 3);
            await this.opening;
        }
        finally {
            bjccovmwzrwrbm.instrumentRegion(3, 4);
            this.opening = null;
        }
    }
    private async doOpen(context: common.Context): Promise<void> {
        bjccovmwzrwrbm.instrumentFunction(4);
        bjccovmwzrwrbm.instrumentRegion(4, 1);
        const config: relationalStore.StoreConfig = {
            name: AppConstants.DB_NAME,
            securityLevel: relationalStore.SecurityLevel.S1
        };
        this.rdb = await relationalStore.getRdbStore(context, config);
        await this.createTables();
        await this.seedCategories();
    }
    private async createTables(): Promise<void> {
        bjccovmwzrwrbm.instrumentFunction(5);
        if (!this.rdb) {
            bjccovmwzrwrbm.instrumentBranch(5, 0, true);
            bjccovmwzrwrbm.instrumentRegion(5, 1);
            return;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(5, 0, false);
        }
        bjccovmwzrwrbm.instrumentRegion(5, 2);
        await this.rdb.executeSql(`
      CREATE TABLE IF NOT EXISTS event (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        target_date TEXT NOT NULL,
        is_lunar INTEGER NOT NULL DEFAULT 0,
        lunar_year INTEGER NOT NULL DEFAULT 0,
        lunar_month INTEGER NOT NULL DEFAULT 0,
        lunar_day INTEGER NOT NULL DEFAULT 0,
        is_leap_month INTEGER NOT NULL DEFAULT 0,
        direction TEXT NOT NULL,
        repeat_rule TEXT NOT NULL,
        category_id TEXT NOT NULL,
        pinned INTEGER NOT NULL DEFAULT 0,
        archived INTEGER NOT NULL DEFAULT 0,
        cover_id TEXT NOT NULL,
        custom_bg_path TEXT NOT NULL DEFAULT '',
        remind_days TEXT NOT NULL DEFAULT '[]',
        remind_time TEXT NOT NULL DEFAULT '09:00',
        note TEXT NOT NULL DEFAULT '',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      )
    `);
        await this.rdb.executeSql(`
      CREATE TABLE IF NOT EXISTS category (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        emoji TEXT NOT NULL,
        builtin INTEGER NOT NULL DEFAULT 0,
        sort_order INTEGER NOT NULL DEFAULT 0
      )
    `);
        await this.rdb.executeSql(`
      CREATE TABLE IF NOT EXISTS form_binding (
        form_id TEXT PRIMARY KEY,
        form_name TEXT NOT NULL,
        dimension INTEGER NOT NULL,
        primary_event_id TEXT NOT NULL DEFAULT '',
        secondary_event_id TEXT NOT NULL DEFAULT '',
        skin_id TEXT NOT NULL DEFAULT 'skin_cover',
        updated_at INTEGER NOT NULL DEFAULT 0
      )
    `);
        await this.rdb.executeSql(`
      CREATE TABLE IF NOT EXISTS pref (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )
    `);
    }
    private async seedCategories(): Promise<void> {
        bjccovmwzrwrbm.instrumentFunction(6);
        const rows: Category[] = await this.listCategories();
        if (rows.length > 0) {
            bjccovmwzrwrbm.instrumentBranch(6, 0, true);
            bjccovmwzrwrbm.instrumentRegion(6, 1);
            return;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(6, 0, false);
        }
        for (let i: number = 0; i < BUILTIN_CATEGORIES.length; i++) {
            bjccovmwzrwrbm.instrumentRegion(6, 2);
            const def = BUILTIN_CATEGORIES[i];
            const category: Category = {
                id: def.id, name: def.name, emoji: def.emoji, builtin: true, sortOrder: i
            };
            await this.upsertCategory(category);
        }
    }
    // ------------------------------------------------------------------ 事件
    private rowToEvent(rs: relationalStore.ResultSet): CountdownEvent {
        bjccovmwzrwrbm.instrumentFunction(7);
        let remindDays: number[] = [0];
        try {
            bjccovmwzrwrbm.instrumentRegion(7, 1);
            const parsed: number[] = JSON.parse(rs.getString(rs.getColumnIndex('remind_days'))) as number[];
            if (parsed && parsed.length >= 0) {
                bjccovmwzrwrbm.instrumentBranch(7, 0, true);
                bjccovmwzrwrbm.instrumentRegion(7, 3);
                remindDays = parsed;
            }
            else {
                bjccovmwzrwrbm.instrumentBranch(7, 0, false);
            }
        }
        catch (_e) {
            bjccovmwzrwrbm.instrumentRegion(7, 2);
            remindDays = [0];
        }
        bjccovmwzrwrbm.instrumentRegion(7, 4);
        const event: CountdownEvent = {
            id: rs.getString(rs.getColumnIndex('id')),
            title: rs.getString(rs.getColumnIndex('title')),
            targetDate: rs.getString(rs.getColumnIndex('target_date')),
            isLunar: rs.getLong(rs.getColumnIndex('is_lunar')) === 1,
            lunarYear: rs.getLong(rs.getColumnIndex('lunar_year')),
            lunarMonth: rs.getLong(rs.getColumnIndex('lunar_month')),
            lunarDay: rs.getLong(rs.getColumnIndex('lunar_day')),
            isLeapMonth: rs.getLong(rs.getColumnIndex('is_leap_month')) === 1,
            direction: rs.getString(rs.getColumnIndex('direction')) === 'up' ? (bjccovmwzrwrbm.instrumentBranch(7, 1, true), 'up') : (bjccovmwzrwrbm.instrumentBranch(7, 1, false), 'down'),
            repeat: this.repeatOf(rs.getString(rs.getColumnIndex('repeat_rule'))),
            categoryId: rs.getString(rs.getColumnIndex('category_id')),
            pinned: rs.getLong(rs.getColumnIndex('pinned')) === 1,
            archived: rs.getLong(rs.getColumnIndex('archived')) === 1,
            coverId: rs.getString(rs.getColumnIndex('cover_id')),
            customBgPath: rs.getString(rs.getColumnIndex('custom_bg_path')),
            remindDays: remindDays,
            remindTime: rs.getString(rs.getColumnIndex('remind_time')),
            note: rs.getString(rs.getColumnIndex('note')),
            createdAt: rs.getLong(rs.getColumnIndex('created_at')),
            updatedAt: rs.getLong(rs.getColumnIndex('updated_at')),
            sortOrder: rs.getLong(rs.getColumnIndex('sort_order'))
        };
        return event;
    }
    private repeatOf(value: string): 'none' | 'weekly' | 'monthly' | 'yearly' {
        bjccovmwzrwrbm.instrumentFunction(8);
        if (value === 'weekly' || value === 'monthly' || value === 'yearly') {
            bjccovmwzrwrbm.instrumentBranch(8, 0, true);
            bjccovmwzrwrbm.instrumentRegion(8, 1);
            return value;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(8, 0, false);
        }
        bjccovmwzrwrbm.instrumentRegion(8, 2);
        return 'none';
    }
    async listEvents(includeArchived: boolean): Promise<CountdownEvent[]> {
        bjccovmwzrwrbm.instrumentFunction(9);
        if (!this.rdb) {
            bjccovmwzrwrbm.instrumentBranch(9, 0, true);
            bjccovmwzrwrbm.instrumentRegion(9, 1);
            return [];
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(9, 0, false);
        }
        const predicates = new relationalStore.RdbPredicates('event');
        if (!includeArchived) {
            bjccovmwzrwrbm.instrumentBranch(9, 1, true);
            bjccovmwzrwrbm.instrumentRegion(9, 2);
            predicates.equalTo('archived', 0);
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(9, 1, false);
        }
        predicates.orderByAsc('created_at');
        const rs: relationalStore.ResultSet = await this.rdb.query(predicates);
        const out: CountdownEvent[] = [];
        try {
            bjccovmwzrwrbm.instrumentRegion(9, 3);
            while (rs.goToNextRow()) {
                bjccovmwzrwrbm.instrumentRegion(9, 5);
                out.push(this.rowToEvent(rs));
            }
        }
        finally {
            bjccovmwzrwrbm.instrumentRegion(9, 4);
            rs.close();
        }
        bjccovmwzrwrbm.instrumentRegion(9, 6);
        return out;
    }
    async getEvent(id: string): Promise<CountdownEvent | null> {
        bjccovmwzrwrbm.instrumentFunction(10);
        if (!this.rdb || !id) {
            bjccovmwzrwrbm.instrumentBranch(10, 0, true);
            bjccovmwzrwrbm.instrumentRegion(10, 1);
            return null;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(10, 0, false);
        }
        const predicates = new relationalStore.RdbPredicates('event');
        predicates.equalTo('id', id);
        const rs: relationalStore.ResultSet = await this.rdb.query(predicates);
        let out: CountdownEvent | null = null;
        try {
            bjccovmwzrwrbm.instrumentRegion(10, 2);
            if (rs.goToFirstRow()) {
                bjccovmwzrwrbm.instrumentBranch(10, 1, true);
                bjccovmwzrwrbm.instrumentRegion(10, 4);
                out = this.rowToEvent(rs);
            }
            else {
                bjccovmwzrwrbm.instrumentBranch(10, 1, false);
            }
        }
        finally {
            bjccovmwzrwrbm.instrumentRegion(10, 3);
            rs.close();
        }
        bjccovmwzrwrbm.instrumentRegion(10, 5);
        return out;
    }
    async upsertEvent(event: CountdownEvent): Promise<void> {
        bjccovmwzrwrbm.instrumentFunction(11);
        if (!this.rdb) {
            bjccovmwzrwrbm.instrumentBranch(11, 0, true);
            bjccovmwzrwrbm.instrumentRegion(11, 1);
            return;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(11, 0, false);
        }
        bjccovmwzrwrbm.instrumentRegion(11, 2);
        const bucket: relationalStore.ValuesBucket = {
            id: event.id,
            title: event.title,
            target_date: event.targetDate,
            is_lunar: event.isLunar ? (bjccovmwzrwrbm.instrumentBranch(11, 1, true), 1) : (bjccovmwzrwrbm.instrumentBranch(11, 1, false), 0),
            lunar_year: event.lunarYear,
            lunar_month: event.lunarMonth,
            lunar_day: event.lunarDay,
            is_leap_month: event.isLeapMonth ? (bjccovmwzrwrbm.instrumentBranch(11, 2, true), 1) : (bjccovmwzrwrbm.instrumentBranch(11, 2, false), 0),
            direction: event.direction,
            repeat_rule: event.repeat,
            category_id: event.categoryId,
            pinned: event.pinned ? (bjccovmwzrwrbm.instrumentBranch(11, 3, true), 1) : (bjccovmwzrwrbm.instrumentBranch(11, 3, false), 0),
            archived: event.archived ? (bjccovmwzrwrbm.instrumentBranch(11, 4, true), 1) : (bjccovmwzrwrbm.instrumentBranch(11, 4, false), 0),
            cover_id: event.coverId,
            custom_bg_path: event.customBgPath,
            remind_days: JSON.stringify(event.remindDays),
            remind_time: event.remindTime,
            note: event.note,
            created_at: event.createdAt,
            updated_at: event.updatedAt,
            sort_order: event.sortOrder
        };
        await this.rdb.insert('event', bucket, relationalStore.ConflictResolution.ON_CONFLICT_REPLACE);
    }
    async deleteEvent(id: string): Promise<void> {
        bjccovmwzrwrbm.instrumentFunction(12);
        if (!this.rdb) {
            bjccovmwzrwrbm.instrumentBranch(12, 0, true);
            bjccovmwzrwrbm.instrumentRegion(12, 1);
            return;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(12, 0, false);
        }
        bjccovmwzrwrbm.instrumentRegion(12, 2);
        const predicates = new relationalStore.RdbPredicates('event');
        predicates.equalTo('id', id);
        await this.rdb.delete(predicates);
    }
    // ------------------------------------------------------------------ 分类
    async listCategories(): Promise<Category[]> {
        bjccovmwzrwrbm.instrumentFunction(13);
        if (!this.rdb) {
            bjccovmwzrwrbm.instrumentBranch(13, 0, true);
            bjccovmwzrwrbm.instrumentRegion(13, 1);
            return [];
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(13, 0, false);
        }
        const predicates = new relationalStore.RdbPredicates('category');
        predicates.orderByAsc('sort_order');
        const rs: relationalStore.ResultSet = await this.rdb.query(predicates);
        const out: Category[] = [];
        try {
            bjccovmwzrwrbm.instrumentRegion(13, 2);
            while (rs.goToNextRow()) {
                bjccovmwzrwrbm.instrumentRegion(13, 4);
                const category: Category = {
                    id: rs.getString(rs.getColumnIndex('id')),
                    name: rs.getString(rs.getColumnIndex('name')),
                    emoji: rs.getString(rs.getColumnIndex('emoji')),
                    builtin: rs.getLong(rs.getColumnIndex('builtin')) === 1,
                    sortOrder: rs.getLong(rs.getColumnIndex('sort_order'))
                };
                out.push(category);
            }
        }
        finally {
            bjccovmwzrwrbm.instrumentRegion(13, 3);
            rs.close();
        }
        bjccovmwzrwrbm.instrumentRegion(13, 5);
        return out;
    }
    async upsertCategory(category: Category): Promise<void> {
        bjccovmwzrwrbm.instrumentFunction(14);
        if (!this.rdb) {
            bjccovmwzrwrbm.instrumentBranch(14, 0, true);
            bjccovmwzrwrbm.instrumentRegion(14, 1);
            return;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(14, 0, false);
        }
        bjccovmwzrwrbm.instrumentRegion(14, 2);
        const bucket: relationalStore.ValuesBucket = {
            id: category.id,
            name: category.name,
            emoji: category.emoji,
            builtin: category.builtin ? (bjccovmwzrwrbm.instrumentBranch(14, 1, true), 1) : (bjccovmwzrwrbm.instrumentBranch(14, 1, false), 0),
            sort_order: category.sortOrder
        };
        await this.rdb.insert('category', bucket, relationalStore.ConflictResolution.ON_CONFLICT_REPLACE);
    }
    async deleteCategory(id: string): Promise<void> {
        bjccovmwzrwrbm.instrumentFunction(15);
        if (!this.rdb) {
            bjccovmwzrwrbm.instrumentBranch(15, 0, true);
            bjccovmwzrwrbm.instrumentRegion(15, 1);
            return;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(15, 0, false);
        }
        bjccovmwzrwrbm.instrumentRegion(15, 2);
        const predicates = new relationalStore.RdbPredicates('category');
        predicates.equalTo('id', id);
        await this.rdb.delete(predicates);
    }
    // ------------------------------------------------------------------ 桌面卡片绑定
    private rowToBinding(rs: relationalStore.ResultSet): CardBinding {
        bjccovmwzrwrbm.instrumentFunction(16);
        bjccovmwzrwrbm.instrumentRegion(16, 1);
        const binding: CardBinding = {
            formId: rs.getString(rs.getColumnIndex('form_id')),
            formName: rs.getString(rs.getColumnIndex('form_name')),
            dimension: rs.getLong(rs.getColumnIndex('dimension')),
            primaryEventId: rs.getString(rs.getColumnIndex('primary_event_id')),
            secondaryEventId: rs.getString(rs.getColumnIndex('secondary_event_id')),
            skinId: rs.getString(rs.getColumnIndex('skin_id')),
            updatedAt: rs.getLong(rs.getColumnIndex('updated_at'))
        };
        return binding;
    }
    async listBindings(): Promise<CardBinding[]> {
        bjccovmwzrwrbm.instrumentFunction(17);
        if (!this.rdb) {
            bjccovmwzrwrbm.instrumentBranch(17, 0, true);
            bjccovmwzrwrbm.instrumentRegion(17, 1);
            return [];
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(17, 0, false);
        }
        const predicates = new relationalStore.RdbPredicates('form_binding');
        const rs: relationalStore.ResultSet = await this.rdb.query(predicates);
        const out: CardBinding[] = [];
        try {
            bjccovmwzrwrbm.instrumentRegion(17, 2);
            while (rs.goToNextRow()) {
                bjccovmwzrwrbm.instrumentRegion(17, 4);
                out.push(this.rowToBinding(rs));
            }
        }
        finally {
            bjccovmwzrwrbm.instrumentRegion(17, 3);
            rs.close();
        }
        bjccovmwzrwrbm.instrumentRegion(17, 5);
        return out;
    }
    async getBinding(formId: string): Promise<CardBinding | null> {
        bjccovmwzrwrbm.instrumentFunction(18);
        if (!this.rdb || !formId) {
            bjccovmwzrwrbm.instrumentBranch(18, 0, true);
            bjccovmwzrwrbm.instrumentRegion(18, 1);
            return null;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(18, 0, false);
        }
        const predicates = new relationalStore.RdbPredicates('form_binding');
        predicates.equalTo('form_id', formId);
        const rs: relationalStore.ResultSet = await this.rdb.query(predicates);
        let out: CardBinding | null = null;
        try {
            bjccovmwzrwrbm.instrumentRegion(18, 2);
            if (rs.goToFirstRow()) {
                bjccovmwzrwrbm.instrumentBranch(18, 1, true);
                bjccovmwzrwrbm.instrumentRegion(18, 4);
                out = this.rowToBinding(rs);
            }
            else {
                bjccovmwzrwrbm.instrumentBranch(18, 1, false);
            }
        }
        finally {
            bjccovmwzrwrbm.instrumentRegion(18, 3);
            rs.close();
        }
        bjccovmwzrwrbm.instrumentRegion(18, 5);
        return out;
    }
    async upsertBinding(binding: CardBinding): Promise<void> {
        bjccovmwzrwrbm.instrumentFunction(19);
        if (!this.rdb) {
            bjccovmwzrwrbm.instrumentBranch(19, 0, true);
            bjccovmwzrwrbm.instrumentRegion(19, 1);
            return;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(19, 0, false);
        }
        bjccovmwzrwrbm.instrumentRegion(19, 2);
        const bucket: relationalStore.ValuesBucket = {
            form_id: binding.formId,
            form_name: binding.formName,
            dimension: binding.dimension,
            primary_event_id: binding.primaryEventId,
            secondary_event_id: binding.secondaryEventId,
            skin_id: binding.skinId,
            updated_at: binding.updatedAt
        };
        await this.rdb.insert('form_binding', bucket, relationalStore.ConflictResolution.ON_CONFLICT_REPLACE);
    }
    async deleteBinding(formId: string): Promise<void> {
        bjccovmwzrwrbm.instrumentFunction(20);
        if (!this.rdb) {
            bjccovmwzrwrbm.instrumentBranch(20, 0, true);
            bjccovmwzrwrbm.instrumentRegion(20, 1);
            return;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(20, 0, false);
        }
        bjccovmwzrwrbm.instrumentRegion(20, 2);
        const predicates = new relationalStore.RdbPredicates('form_binding');
        predicates.equalTo('form_id', formId);
        await this.rdb.delete(predicates);
    }
    // ------------------------------------------------------------------ 键值偏好
    async getPref(key: string, fallback: string): Promise<string> {
        bjccovmwzrwrbm.instrumentFunction(21);
        if (!this.rdb) {
            bjccovmwzrwrbm.instrumentBranch(21, 0, true);
            bjccovmwzrwrbm.instrumentRegion(21, 1);
            return fallback;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(21, 0, false);
        }
        const predicates = new relationalStore.RdbPredicates('pref');
        predicates.equalTo('key', key);
        const rs: relationalStore.ResultSet = await this.rdb.query(predicates);
        let out: string = fallback;
        try {
            bjccovmwzrwrbm.instrumentRegion(21, 2);
            if (rs.goToFirstRow()) {
                bjccovmwzrwrbm.instrumentBranch(21, 1, true);
                bjccovmwzrwrbm.instrumentRegion(21, 4);
                out = rs.getString(rs.getColumnIndex('value'));
            }
            else {
                bjccovmwzrwrbm.instrumentBranch(21, 1, false);
            }
        }
        finally {
            bjccovmwzrwrbm.instrumentRegion(21, 3);
            rs.close();
        }
        bjccovmwzrwrbm.instrumentRegion(21, 5);
        return out;
    }
    async setPref(key: string, value: string): Promise<void> {
        bjccovmwzrwrbm.instrumentFunction(22);
        if (!this.rdb) {
            bjccovmwzrwrbm.instrumentBranch(22, 0, true);
            bjccovmwzrwrbm.instrumentRegion(22, 1);
            return;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(22, 0, false);
        }
        bjccovmwzrwrbm.instrumentRegion(22, 2);
        const bucket: relationalStore.ValuesBucket = { key: key, value: value };
        await this.rdb.insert('pref', bucket, relationalStore.ConflictResolution.ON_CONFLICT_REPLACE);
    }
    // ------------------------------------------------------------------ 设置
    async loadSettings(): Promise<AppSettings> {
        bjccovmwzrwrbm.instrumentFunction(23);
        const raw: string = await this.getPref(SETTINGS_KEY, '');
        const defaults: AppSettings = defaultSettings();
        if (!raw) {
            bjccovmwzrwrbm.instrumentBranch(23, 0, true);
            bjccovmwzrwrbm.instrumentRegion(23, 1);
            return defaults;
        }
        else {
            bjccovmwzrwrbm.instrumentBranch(23, 0, false);
        }
        try {
            bjccovmwzrwrbm.instrumentRegion(23, 2);
            const parsed = JSON.parse(raw) as AppSettings;
            const merged: AppSettings = {
                defaultRemindTime: parsed.defaultRemindTime || defaults.defaultRemindTime,
                countFrom: parsed.countFrom === 'day0' ? (bjccovmwzrwrbm.instrumentBranch(23, 1, true), 'day0') : (bjccovmwzrwrbm.instrumentBranch(23, 1, false), 'day1'),
                leapDayRule: parsed.leapDayRule === 'mar1' ? (bjccovmwzrwrbm.instrumentBranch(23, 2, true), 'mar1') : (bjccovmwzrwrbm.instrumentBranch(23, 2, false), 'feb28'),
                accent: parsed.accent || defaults.accent,
                themeMode: parsed.themeMode || defaults.themeMode,
                pro: parsed.pro === true,
                privacyAccepted: parsed.privacyAccepted === true,
                guideDismissed: parsed.guideDismissed === true,
                guideShownOnce: parsed.guideShownOnce === true,
                cardSkin1x2: parsed.cardSkin1x2 || defaults.cardSkin1x2,
                cardSkin2x2: parsed.cardSkin2x2 || defaults.cardSkin2x2,
                cardSkin2x4: parsed.cardSkin2x4 || defaults.cardSkin2x4,
                defaultCoverId: typeof parsed.defaultCoverId === 'string' ? (bjccovmwzrwrbm.instrumentBranch(23, 3, true), parsed.defaultCoverId) : (bjccovmwzrwrbm.instrumentBranch(23, 3, false), '')
            };
            return merged;
        }
        catch (e) {
            bjccovmwzrwrbm.instrumentRegion(23, 3);
            hilog.warn(0x0001, TAG, 'settings broken, reset: %{public}s', JSON.stringify(e));
            return defaults;
        }
    }
    async saveSettings(settings: AppSettings): Promise<void> {
        bjccovmwzrwrbm.instrumentFunction(24);
        bjccovmwzrwrbm.instrumentRegion(24, 1);
        await this.setPref(SETTINGS_KEY, JSON.stringify(settings));
    }
}
