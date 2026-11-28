import type common from "@ohos:app.ability.common";
import type Want from "@ohos:app.ability.Want";
import formBindingData from "@ohos:app.form.formBindingData";
import formInfo from "@ohos:app.form.formInfo";
import formProvider from "@ohos:app.form.formProvider";
import preferences from "@ohos:data.preferences";
import hilog from "@ohos:hilog";
import { AppConstants } from "@normalized:N&&&entry/src/main/ets/common/Constants&";
import type { AppSettings, CardBinding, CountdownEvent, EventView } from '../common/Types';
import { compareEvents, computeView, formatShortDate, todayLocal } from "@normalized:N&&&entry/src/main/ets/model/DateCalc&";
import type { SolarDate } from '../model/LunarCalendar';
import { cardSkinById, coverById, emojiOfCategory } from "@normalized:N&&&entry/src/main/ets/model/Covers&";
import { defaultSettings, EventDatabase } from "@normalized:N&&&entry/src/main/ets/data/EventDatabase&";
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
                if (r 
                /** 封面上的文字色 */
                !== branch) {
                    this.coverage.functions[func].branches[r as number].falseCount++;
                }
            }
        }
        else {
            this.coverage.functions[func].branches[branch].falseCount++;
        }
    }
}
let bjccovmwzrwr8z = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/services/CardService.ets", hash: "53142ae2f1671618321e207a88afff10072d97eaa32b1531afb61d1303847030", lineCnt: 425, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "categoryColor", count: 0, regions: { 0: { startLoc: { line: 51, col: 1 }, endLoc: { line: 74, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 52, col: 30 }, endLoc: { line: 54, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 55, col: 30 }, endLoc: { line: 57, col: 4 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 58, col: 30 }, endLoc: { line: 60, col: 4 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 61, col: 30 }, endLoc: { line: 63, col: 4 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 64, col: 30 }, endLoc: { line: 66, col: 4 }, count: 0, ignored: 0 }, 6: { startLoc: { line: 67, col: 30 }, endLoc: { line: 69, col: 4 }, count: 0, ignored: 0 }, 7: { startLoc: { line: 70, col: 30 }, endLoc: { line: 72, col: 4 }, count: 0, ignored: 0 }, 8: { startLoc: { line: 73, col: 3 }, endLoc: { line: 74, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 52, col: 7 }, endLoc: { line: 52, col: 28 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 55, col: 7 }, endLoc: { line: 55, col: 28 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 58, col: 7 }, endLoc: { line: 58, col: 28 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 61, col: 7 }, endLoc: { line: 61, col: 28 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 4: { startLoc: { line: 64, col: 7 }, endLoc: { line: 64, col: 28 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 5: { startLoc: { line: 67, col: 7 }, endLoc: { line: 67, col: 28 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 6: { startLoc: { line: 70, col: 7 }, endLoc: { line: 70, col: 28 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 0 }, 1: { name: "emptyPayload", count: 0, regions: { 0: { startLoc: { line: 76, col: 1 }, endLoc: { line: 85, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 77, col: 3 }, endLoc: { line: 85, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 }, 2: { name: "inkOf", count: 0, regions: { 0: { startLoc: { line: 87, col: 1 }, endLoc: { line: 89, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 88, col: 3 }, endLoc: { line: 89, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 88, col: 10 }, endLoc: { line: 88, col: 66 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 2 }, 3: { name: "subLine", count: 0, regions: { 0: { startLoc: { line: 91, col: 1 }, endLoc: { line: 102, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 92, col: 31 }, endLoc: { line: 94, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 95, col: 30 }, endLoc: { line: 97, col: 4 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 98, col: 28 }, endLoc: { line: 100, col: 4 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 101, col: 3 }, endLoc: { line: 102, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 92, col: 7 }, endLoc: { line: 92, col: 29 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 95, col: 7 }, endLoc: { line: 95, col: 28 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 98, col: 7 }, endLoc: { line: 98, col: 26 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 99, col: 12 }, endLoc: { line: 99, col: 59 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 4: { startLoc: { line: 101, col: 10 }, endLoc: { line: 101, col: 79 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 3 }, 4: { name: "CardService.database", count: 0, regions: { 0: { startLoc: { line: 108, col: 3 }, endLoc: { line: 111, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 109, col: 5 }, endLoc: { line: 111, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 4 }, 5: { name: "CardService.viewsOf", count: 0, regions: { 0: { startLoc: { line: 113, col: 3 }, endLoc: { line: 122, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 115, col: 5 }, endLoc: { line: 120, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 116, col: 27 }, endLoc: { line: 118, col: 8 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 121, col: 5 }, endLoc: { line: 122, col: 4 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 119, col: 7 }, endLoc: { line: 120, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 116, col: 11 }, endLoc: { line: 116, col: 25 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 5 }, 6: { name: "CardService.orderedViews", count: 0, regions: { 0: { startLoc: { line: 125, col: 3 }, endLoc: { line: 140, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 129, col: 5 }, endLoc: { line: 133, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 130, col: 34 }, endLoc: { line: 132, col: 8 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 134, col: 5 }, endLoc: { line: 138, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 135, col: 34 }, endLoc: { line: 137, col: 8 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 139, col: 5 }, endLoc: { line: 140, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 130, col: 11 }, endLoc: { line: 130, col: 32 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 135, col: 11 }, endLoc: { line: 135, col: 32 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 6 }, 7: { name: "CardService.formDimensionOf", count: 0, regions: { 0: { startLoc: { line: 142, col: 3 }, endLoc: { line: 147, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 143, col: 50 }, endLoc: { line: 145, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 146, col: 5 }, endLoc: { line: 147, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 143, col: 9 }, endLoc: { line: 143, col: 48 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 146, col: 12 }, endLoc: { line: 146, col: 59 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 7 }, 8: { name: "CardService.newBinding", count: 0, regions: { 0: { startLoc: { line: 149, col: 3 }, endLoc: { line: 160, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 150, col: 5 }, endLoc: { line: 160, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 8 }, 9: { name: "CardService.buildPayload", count: 0, regions: { 0: { startLoc: { line: 163, col: 3 }, endLoc: { line: 240, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 170, col: 44 }, endLoc: { line: 176, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 171, col: 7 }, endLoc: { line: 175, col: 8 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 172, col: 55 }, endLoc: { line: 174, col: 10 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 177, col: 41 }, endLoc: { line: 179, col: 6 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 180, col: 26 }, endLoc: { line: 196, col: 6 }, count: 0, ignored: 0 }, 6: { startLoc: { line: 181, col: 103 }, endLoc: { line: 187, col: 8 }, count: 0, ignored: 0 }, 7: { startLoc: { line: 182, col: 9 }, endLoc: { line: 186, col: 10 }, count: 0, ignored: 0 }, 8: { startLoc: { line: 183, col: 59 }, endLoc: { line: 185, col: 12 }, count: 0, ignored: 0 }, 9: { startLoc: { line: 188, col: 23 }, endLoc: { line: 195, col: 8 }, count: 0, ignored: 0 }, 10: { startLoc: { line: 189, col: 9 }, endLoc: { line: 194, col: 10 }, count: 0, ignored: 0 }, 11: { startLoc: { line: 190, col: 63 }, endLoc: { line: 193, col: 12 }, count: 0, ignored: 0 }, 12: { startLoc: { line: 198, col: 18 }, endLoc: { line: 213, col: 6 }, count: 0, ignored: 0 }, 13: { startLoc: { line: 213, col: 12 }, endLoc: { line: 216, col: 6 }, count: 0, ignored: 0 }, 14: { startLoc: { line: 217, col: 20 }, endLoc: { line: 225, col: 6 }, count: 0, ignored: 0 }, 15: { startLoc: { line: 227, col: 18 }, endLoc: { line: 229, col: 6 }, count: 0, ignored: 0 }, 16: { startLoc: { line: 230, col: 5 }, endLoc: { line: 240, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 170, col: 9 }, endLoc: { line: 170, col: 42 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 172, col: 13 }, endLoc: { line: 172, col: 53 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 177, col: 9 }, endLoc: { line: 177, col: 39 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 180, col: 9 }, endLoc: { line: 180, col: 24 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 4: { startLoc: { line: 181, col: 11 }, endLoc: { line: 181, col: 101 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 5: { startLoc: { line: 183, col: 15 }, endLoc: { line: 183, col: 57 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 6: { startLoc: { line: 188, col: 11 }, endLoc: { line: 188, col: 21 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 7: { startLoc: { line: 190, col: 15 }, endLoc: { line: 190, col: 61 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 8: { startLoc: { line: 198, col: 9 }, endLoc: { line: 198, col: 16 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 9: { startLoc: { line: 201, col: 25 }, endLoc: { line: 201, col: 60 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 10: { startLoc: { line: 203, col: 26 }, endLoc: { line: 203, col: 75 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 11: { startLoc: { line: 217, col: 9 }, endLoc: { line: 217, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 12: { startLoc: { line: 226, col: 26 }, endLoc: { line: 226, col: 73 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 13: { startLoc: { line: 227, col: 9 }, endLoc: { line: 227, col: 16 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 14: { startLoc: { line: 228, col: 16 }, endLoc: { line: 228, col: 120 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 15: { startLoc: { line: 228, col: 58 }, endLoc: { line: 228, col: 119 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 16: { startLoc: { line: 234, col: 26 }, endLoc: { line: 234, col: 70 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 17: { startLoc: { line: 235, col: 26 }, endLoc: { line: 235, col: 70 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 18: { startLoc: { line: 237, col: 23 }, endLoc: { line: 238, col: 53 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 19: { startLoc: { line: 237, col: 53 }, endLoc: { line: 237, col: 105 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 20: { startLoc: { line: 238, col: 10 }, endLoc: { line: 238, col: 52 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 9 }, 10: { name: "CardService.bindingData", count: 0, regions: { 0: { startLoc: { line: 242, col: 3 }, endLoc: { line: 244, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 243, col: 5 }, endLoc: { line: 244, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 10 }, 11: { name: "CardService.renderForm", count: 0, regions: { 0: { startLoc: { line: 247, col: 3 }, endLoc: { line: 271, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 251, col: 9 }, endLoc: { line: 266, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 266, col: 7 }, endLoc: { line: 270, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 254, col: 21 }, endLoc: { line: 257, col: 8 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 259, col: 7 }, endLoc: { line: 266, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 254, col: 11 }, endLoc: { line: 254, col: 19 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 268, col: 27 }, endLoc: { line: 268, col: 88 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 11 }, 12: { name: "CardService.renderFormById", count: 0, regions: { 0: { startLoc: { line: 274, col: 3 }, endLoc: { line: 280, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 275, col: 5 }, endLoc: { line: 280, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 277, col: 30 }, endLoc: { line: 277, col: 105 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 278, col: 31 }, endLoc: { line: 278, col: 98 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 12 }, 13: { name: "CardService.applySelection", count: 0, regions: { 0: { startLoc: { line: 286, col: 3 }, endLoc: { line: 306, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 289, col: 5 }, endLoc: { line: 305, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 290, col: 20 }, endLoc: { line: 292, col: 8 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 293, col: 7 }, endLoc: { line: 305, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 290, col: 11 }, endLoc: { line: 290, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 13 }, 14: { name: "CardService.cycleEvent", count: 0, regions: { 0: { startLoc: { line: 309, col: 3 }, endLoc: { line: 341, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 312, col: 19 }, endLoc: { line: 314, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 318, col: 31 }, endLoc: { line: 320, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 324, col: 5 }, endLoc: { line: 328, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 325, col: 46 }, endLoc: { line: 327, col: 8 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 329, col: 5 }, endLoc: { line: 341, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 312, col: 9 }, endLoc: { line: 312, col: 17 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 318, col: 9 }, endLoc: { line: 318, col: 29 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 322, col: 31 }, endLoc: { line: 322, col: 95 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 325, col: 11 }, endLoc: { line: 325, col: 44 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 4: { startLoc: { line: 334, col: 23 }, endLoc: { line: 334, col: 76 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 5: { startLoc: { line: 335, col: 25 }, endLoc: { line: 335, col: 80 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 14 }, 15: { name: "CardService.removeForm", count: 0, regions: { 0: { startLoc: { line: 343, col: 3 }, endLoc: { line: 346, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 344, col: 5 }, endLoc: { line: 346, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 15 }, 16: { name: "CardService.syncFromApp", count: 0, regions: { 0: { startLoc: { line: 352, col: 3 }, endLoc: { line: 370, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 353, col: 9 }, endLoc: { line: 361, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 361, col: 7 }, endLoc: { line: 363, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 364, col: 9 }, endLoc: { line: 367, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 367, col: 7 }, endLoc: { line: 369, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 16 }, 17: { name: "anonymous_0", count: 0, regions: { 0: { startLoc: { line: 358, col: 27 }, endLoc: { line: 360, col: 8 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 359, col: 9 }, endLoc: { line: 360, col: 8 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 17 }, 18: { name: "CardService.readDefaultsSnapshot", count: 0, regions: { 0: { startLoc: { line: 372, col: 3 }, endLoc: { line: 410, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 373, col: 9 }, endLoc: { line: 407, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 407, col: 7 }, endLoc: { line: 409, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 377, col: 17 }, endLoc: { line: 379, col: 8 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 381, col: 56 }, endLoc: { line: 383, col: 8 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 384, col: 7 }, endLoc: { line: 407, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 377, col: 11 }, endLoc: { line: 377, col: 15 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 381, col: 11 }, endLoc: { line: 381, col: 54 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 18 }, 19: { name: "CardService.formNameOf", count: 0, regions: { 0: { startLoc: { line: 413, col: 3 }, endLoc: { line: 417, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 414, col: 5 }, endLoc: { line: 417, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 414, col: 38 }, endLoc: { line: 415, col: 65 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 416, col: 12 }, endLoc: { line: 416, col: 72 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 19 }, 20: { name: "CardService.formIdOf", count: 0, regions: { 0: { startLoc: { line: 419, col: 3 }, endLoc: { line: 423, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 420, col: 5 }, endLoc: { line: 423, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 420, col: 36 }, endLoc: { line: 421, col: 69 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 422, col: 12 }, endLoc: { line: 422, col: 44 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 20 } }, exeLine: { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 9, 9: 10, 10: 12, 11: 15, 12: 16, 13: 17, 14: 18, 15: 20, 16: 21, 17: 22, 18: 23, 19: 24, 20: 25, 21: 27, 22: 28, 23: 29, 24: 31, 25: 32, 26: 33, 27: 34, 28: 35, 29: 36, 30: 37, 31: 38, 32: 39, 33: 40, 34: 41, 35: 42, 36: 44, 37: 45, 38: 46, 39: 47, 40: 51, 41: 52, 42: 53, 43: 55, 44: 56, 45: 58, 46: 59, 47: 61, 48: 62, 49: 64, 50: 65, 51: 67, 52: 68, 53: 70, 54: 71, 55: 73, 56: 76, 57: 77, 58: 78, 59: 79, 60: 80, 61: 81, 62: 82, 63: 84, 64: 87, 65: 88, 66: 91, 67: 92, 68: 93, 69: 95, 70: 96, 71: 98, 72: 99, 73: 101, 74: 104, 75: 105, 76: 108, 77: 109, 78: 110, 79: 113, 80: 114, 81: 115, 82: 116, 83: 117, 84: 119, 85: 121, 86: 125, 87: 126, 88: 127, 89: 128, 90: 129, 91: 130, 92: 131, 93: 134, 94: 135, 95: 136, 96: 139, 97: 142, 98: 143, 99: 144, 100: 146, 101: 149, 102: 150, 103: 151, 104: 152, 105: 153, 106: 154, 107: 155, 108: 156, 109: 157, 110: 159, 111: 163, 112: 164, 113: 165, 114: 166, 115: 167, 116: 168, 117: 169, 118: 170, 119: 171, 120: 172, 121: 173, 122: 177, 123: 178, 124: 180, 125: 181, 126: 182, 127: 183, 128: 184, 129: 188, 130: 189, 131: 190, 132: 191, 133: 192, 134: 197, 135: 198, 136: 199, 137: 200, 138: 201, 139: 202, 140: 203, 141: 204, 142: 205, 143: 206, 144: 207, 145: 208, 146: 209, 147: 210, 148: 211, 149: 212, 150: 213, 151: 214, 152: 215, 153: 217, 154: 218, 155: 219, 156: 220, 157: 221, 158: 222, 159: 223, 160: 224, 161: 226, 162: 227, 163: 228, 164: 230, 165: 231, 166: 232, 167: 233, 168: 234, 169: 235, 170: 237, 171: 238, 172: 239, 173: 242, 174: 243, 175: 247, 176: 248, 177: 249, 178: 250, 179: 251, 180: 252, 181: 253, 182: 254, 183: 255, 184: 256, 185: 259, 186: 260, 187: 261, 188: 262, 189: 263, 190: 264, 191: 265, 192: 266, 193: 267, 194: 268, 195: 269, 196: 274, 197: 275, 198: 276, 199: 277, 200: 278, 201: 279, 202: 286, 203: 287, 204: 288, 205: 289, 206: 290, 207: 291, 208: 293, 209: 294, 210: 295, 211: 296, 212: 297, 213: 298, 214: 299, 215: 300, 216: 302, 217: 303, 218: 304, 219: 309, 220: 310, 221: 311, 222: 312, 223: 313, 224: 315, 225: 316, 226: 317, 227: 318, 228: 319, 229: 321, 230: 322, 231: 323, 232: 324, 233: 325, 234: 326, 235: 329, 236: 330, 237: 331, 238: 332, 239: 333, 240: 334, 241: 335, 242: 336, 243: 337, 244: 339, 245: 340, 246: 343, 247: 344, 248: 345, 249: 352, 250: 353, 251: 354, 252: 355, 253: 356, 254: 357, 255: 358, 256: 359, 257: 361, 258: 362, 259: 364, 260: 365, 261: 366, 262: 367, 263: 368, 264: 372, 265: 373, 266: 374, 267: 375, 268: 376, 269: 377, 270: 378, 271: 380, 272: 381, 273: 382, 274: 384, 275: 385, 276: 386, 277: 387, 278: 388, 279: 389, 280: 390, 281: 391, 282: 392, 283: 393, 284: 394, 285: 395, 286: 396, 287: 397, 288: 398, 289: 399, 290: 400, 291: 401, 292: 402, 293: 403, 294: 404, 295: 405, 296: 406, 297: 407, 298: 408, 299: 413, 300: 414, 301: 415, 302: 416, 303: 419, 304: 420, 305: 421, 306: 422 } });
const TAG: string = 'MomentCard';
/** 注入卡片页面的数据。全部是基础类型：卡片侧用 @LocalStorageProp 逐个接收。 */
export interface CardPayload {
    loading: boolean;
    hasData: boolean;
    title: string;
    /** 标题前的动词：距 / 空 */
    caption: string;
    numberText: string;
    unitText: string;
    dateText: string;
    subText: string;
    coverId: string;
    /** 封面上的文字色 */
    ink: string;
    muted: boolean;
    isToday: boolean;
    /** 1×2 卡的数字色，按分类取 */
    accentHex: string;
    emoji: string;
    eventId: string;
    hasSecond: boolean;
    title2: string;
    number2: string;
    date2: string;
    sub2: string;
    eventId2: string;
    muted2: boolean;
    skinId: string;
    skinKind: string;
    /** 皮肤固定指定的封面（如「星夜」）；「跟随封面」时为空 */
    skinCoverId: string;
    skinColorA: string;
    skinColorB: string;
    skinInk: string;
}
/** 1×2 卡的数字色：按分类取一个在白底上对比度 ≥ 4.5 的深色。 */
function categoryColor(categoryId: string): string {
    bjccovmwzrwr8z.instrumentFunction(0);
    if (categoryId === 'exam') {
        bjccovmwzrwr8z.instrumentBranch(0, 0, true);
        bjccovmwzrwr8z.instrumentRegion(0, 1);
        return '#4361EE';
    }
    else {
        bjccovmwzrwr8z.instrumentBranch(0, 0, false);
    }
    if (categoryId === 'love') {
        bjccovmwzrwr8z.instrumentBranch(0, 1, true);
        bjccovmwzrwr8z.instrumentRegion(0, 2);
        return '#C22B5A';
    }
    else {
        bjccovmwzrwr8z.instrumentBranch(0, 1, false);
    }
    if (categoryId === 'bday') {
        bjccovmwzrwr8z.instrumentBranch(0, 2, true);
        bjccovmwzrwr8z.instrumentRegion(0, 3);
        return '#C2417A';
    }
    else {
        bjccovmwzrwr8z.instrumentBranch(0, 2, false);
    }
    if (categoryId === 'fest') {
        bjccovmwzrwr8z.instrumentBranch(0, 3, true);
        bjccovmwzrwr8z.instrumentRegion(0, 4);
        return '#C21F26';
    }
    else {
        bjccovmwzrwr8z.instrumentBranch(0, 3, false);
    }
    if (categoryId === 'work') {
        bjccovmwzrwr8z.instrumentBranch(0, 4, true);
        bjccovmwzrwr8z.instrumentRegion(0, 5);
        return '#B86E00';
    }
    else {
        bjccovmwzrwr8z.instrumentBranch(0, 4, false);
    }
    if (categoryId === 'trip') {
        bjccovmwzrwr8z.instrumentBranch(0, 5, true);
        bjccovmwzrwr8z.instrumentRegion(0, 6);
        return '#1F6FB8';
    }
    else {
        bjccovmwzrwr8z.instrumentBranch(0, 5, false);
    }
    if (categoryId === 'goal') {
        bjccovmwzrwr8z.instrumentBranch(0, 6, true);
        bjccovmwzrwr8z.instrumentRegion(0, 7);
        return '#1F7A4D';
    }
    else {
        bjccovmwzrwr8z.instrumentBranch(0, 6, false);
    }
    bjccovmwzrwr8z.instrumentRegion(0, 8);
    return '#4F7D3A';
}
export function emptyPayload(): CardPayload {
    bjccovmwzrwr8z.instrumentFunction(1);
    bjccovmwzrwr8z.instrumentRegion(1, 1);
    const payload: CardPayload = {
        loading: true, hasData: false, title: '', caption: '', numberText: '', unitText: '', dateText: '', subText: '',
        coverId: 'b_exam_night', ink: '#FFFFFF', muted: false, isToday: false, accentHex: '#4361EE', emoji: '', eventId: '',
        hasSecond: false, title2: '', number2: '', date2: '', sub2: '', eventId2: '', muted2: false,
        skinId: 'skin_cover', skinKind: 'cover', skinCoverId: '', skinColorA: '#FFFFFF', skinColorB: '#FFFFFF',
        skinInk: '#FFFFFF'
    };
    return payload;
}
function inkOf(coverId: string): string {
    bjccovmwzrwr8z.instrumentFunction(2);
    bjccovmwzrwr8z.instrumentRegion(2, 1);
    return coverById(coverId).fg === 'dark' ? (bjccovmwzrwr8z.instrumentBranch(2, 0, true), '#3A2A1E') : (bjccovmwzrwr8z.instrumentBranch(2, 0, false), '#FFFFFF');
}
function subLine(view: EventView): string {
    bjccovmwzrwr8z.instrumentFunction(3);
    if (view.state === 'today') {
        bjccovmwzrwr8z.instrumentBranch(3, 0, true);
        bjccovmwzrwr8z.instrumentRegion(3, 1);
        return '就是今天';
    }
    else {
        bjccovmwzrwr8z.instrumentBranch(3, 0, false);
    }
    if (view.state === 'past') {
        bjccovmwzrwr8z.instrumentBranch(3, 1, true);
        bjccovmwzrwr8z.instrumentRegion(3, 2);
        return `已过 ${view.days} 天`;
    }
    else {
        bjccovmwzrwr8z.instrumentBranch(3, 1, false);
    }
    if (view.state === 'up') {
        bjccovmwzrwr8z.instrumentBranch(3, 2, true);
        bjccovmwzrwr8z.instrumentRegion(3, 3);
        return view.lunarText ? (bjccovmwzrwr8z.instrumentBranch(3, 3, true), `农历 ${view.lunarText}`) : (bjccovmwzrwr8z.instrumentBranch(3, 3, false), '正数日');
    }
    else {
        bjccovmwzrwr8z.instrumentBranch(3, 2, false);
    }
    bjccovmwzrwr8z.instrumentRegion(3, 4);
    return view.lunarText ? (bjccovmwzrwr8z.instrumentBranch(3, 4, true), `农历 ${view.lunarText}`) : (bjccovmwzrwr8z.instrumentBranch(3, 4, false), view.dateText.substring(11));
}
export class CardService {
    private static db: EventDatabase = new EventDatabase();
    /** 卡片进程与主进程共用同一个库；谁先到谁打开。 */
    static async database(context: common.Context): Promise<EventDatabase> {
        bjccovmwzrwr8z.instrumentFunction(4);
        bjccovmwzrwr8z.instrumentRegion(4, 1);
        await CardService.db.open(context);
        return CardService.db;
    }
    static viewsOf(events: CountdownEvent[], settings: AppSettings, today: SolarDate): EventView[] {
        bjccovmwzrwr8z.instrumentFunction(5);
        const out: EventView[] = [];
        for (const event of events) {
            bjccovmwzrwr8z.instrumentRegion(5, 1);
            if (event.archived) {
                bjccovmwzrwr8z.instrumentBranch(5, 0, true);
                bjccovmwzrwr8z.instrumentRegion(5, 2);
                continue;
            }
            else {
                bjccovmwzrwr8z.instrumentBranch(5, 0, false);
            }
            bjccovmwzrwr8z.instrumentRegion(5, 4);
            out.push(computeView(event, today, settings.countFrom, settings.leapDayRule));
        }
        bjccovmwzrwr8z.instrumentRegion(5, 3);
        return out;
    }
    /** 卡片默认展示的日子：置顶优先，其后按生效日期由近到远，跳过已过期。 */
    static orderedViews(views: EventView[]): EventView[] {
        bjccovmwzrwr8z.instrumentFunction(6);
        const sorted: EventView[] = views.slice();
        sorted.sort(compareEvents);
        const out: EventView[] = [];
        for (const view of sorted) {
            bjccovmwzrwr8z.instrumentRegion(6, 1);
            if (view.state !== 'past') {
                bjccovmwzrwr8z.instrumentBranch(6, 0, true);
                bjccovmwzrwr8z.instrumentRegion(6, 2);
                out.push(view);
            }
            else {
                bjccovmwzrwr8z.instrumentBranch(6, 0, false);
            }
        }
        for (const view of sorted) {
            bjccovmwzrwr8z.instrumentRegion(6, 3);
            if (view.state === 'past') {
                bjccovmwzrwr8z.instrumentBranch(6, 1, true);
                bjccovmwzrwr8z.instrumentRegion(6, 4);
                out.push(view);
            }
            else {
                bjccovmwzrwr8z.instrumentBranch(6, 1, false);
            }
        }
        bjccovmwzrwr8z.instrumentRegion(6, 5);
        return out;
    }
    static formDimensionOf(formName: string): number {
        bjccovmwzrwr8z.instrumentFunction(7);
        if (formName === AppConstants.FORM_NAME_1X2) {
            bjccovmwzrwr8z.instrumentBranch(7, 0, true);
            bjccovmwzrwr8z.instrumentRegion(7, 1);
            return 1;
        }
        else {
            bjccovmwzrwr8z.instrumentBranch(7, 0, false);
        }
        bjccovmwzrwr8z.instrumentRegion(7, 2);
        return formName === AppConstants.FORM_NAME_2X4 ? (bjccovmwzrwr8z.instrumentBranch(7, 1, true), 3) : (bjccovmwzrwr8z.instrumentBranch(7, 1, false), 2);
    }
    static newBinding(formId: string, formName: string, dimension: number): CardBinding {
        bjccovmwzrwr8z.instrumentFunction(8);
        bjccovmwzrwr8z.instrumentRegion(8, 1);
        const binding: CardBinding = {
            formId: formId,
            formName: formName,
            dimension: dimension,
            primaryEventId: '',
            secondaryEventId: '',
            skinId: '',
            updatedAt: Date.now()
        };
        return binding;
    }
    /** 把绑定解析成要下发的数据。绑定指向的日子被删 / 被归档时，回落到最近的日子。 */
    static buildPayload(binding: CardBinding | null, formName: string, dimension: number, events: CountdownEvent[], settings: AppSettings, today: SolarDate): CardPayload {
        bjccovmwzrwr8z.instrumentFunction(9);
        const payload: CardPayload = emptyPayload();
        payload.loading = false;
        const ordered: EventView[] = CardService.orderedViews(CardService.viewsOf(events, settings, today));
        let primary: EventView | null = null;
        let secondary: EventView | null = null;
        if (binding && binding.primaryEventId) {
            bjccovmwzrwr8z.instrumentBranch(9, 0, true);
            bjccovmwzrwr8z.instrumentRegion(9, 1);
            for (const view of ordered) {
                bjccovmwzrwr8z.instrumentRegion(9, 2);
                if (view.event.id === binding.primaryEventId) {
                    bjccovmwzrwr8z.instrumentBranch(9, 1, true);
                    bjccovmwzrwr8z.instrumentRegion(9, 3);
                    primary = view;
                }
                else {
                    bjccovmwzrwr8z.instrumentBranch(9, 1, false);
                }
            }
        }
        else {
            bjccovmwzrwr8z.instrumentBranch(9, 0, false);
        }
        if (!primary && ordered.length > 0) {
            bjccovmwzrwr8z.instrumentBranch(9, 2, true);
            bjccovmwzrwr8z.instrumentRegion(9, 4);
            primary = ordered[0];
        }
        else {
            bjccovmwzrwr8z.instrumentBranch(9, 2, false);
        }
        if (dimension === 3) {
            bjccovmwzrwr8z.instrumentBranch(9, 3, true);
            bjccovmwzrwr8z.instrumentRegion(9, 5);
            if (binding && binding.secondaryEventId && binding.secondaryEventId !== binding.primaryEventId) {
                bjccovmwzrwr8z.instrumentBranch(9, 4, true);
                bjccovmwzrwr8z.instrumentRegion(9, 6);
                for (const view of ordered) {
                    bjccovmwzrwr8z.instrumentRegion(9, 7);
                    if (view.event.id === binding.secondaryEventId) {
                        bjccovmwzrwr8z.instrumentBranch(9, 5, true);
                        bjccovmwzrwr8z.instrumentRegion(9, 8);
                        secondary = view;
                    }
                    else {
                        bjccovmwzrwr8z.instrumentBranch(9, 5, false);
                    }
                }
            }
            else {
                bjccovmwzrwr8z.instrumentBranch(9, 4, false);
            }
            if (!secondary) {
                bjccovmwzrwr8z.instrumentBranch(9, 6, true);
                bjccovmwzrwr8z.instrumentRegion(9, 9);
                for (const view of ordered) {
                    bjccovmwzrwr8z.instrumentRegion(9, 10);
                    if (!primary || view.event.id !== primary.event.id) {
                        bjccovmwzrwr8z.instrumentBranch(9, 7, true);
                        bjccovmwzrwr8z.instrumentRegion(9, 11);
                        secondary = view;
                        break;
                    }
                    else {
                        bjccovmwzrwr8z.instrumentBranch(9, 7, false);
                    }
                }
            }
            else {
                bjccovmwzrwr8z.instrumentBranch(9, 6, false);
            }
        }
        else {
            bjccovmwzrwr8z.instrumentBranch(9, 3, false);
        }
        payload.hasData = primary !== null;
        if (primary) {
            bjccovmwzrwr8z.instrumentBranch(9, 8, true);
            bjccovmwzrwr8z.instrumentRegion(9, 12);
            const event: CountdownEvent = primary.event;
            payload.title = event.title;
            payload.caption = event.direction === 'up' ? (bjccovmwzrwr8z.instrumentBranch(9, 9, true), '') : (bjccovmwzrwr8z.instrumentBranch(9, 9, false), '距');
            payload.numberText = primary.numberText;
            payload.unitText = primary.state === 'today' ? (bjccovmwzrwr8z.instrumentBranch(9, 10, true), '') : (bjccovmwzrwr8z.instrumentBranch(9, 10, false), primary.unitText);
            payload.dateText = formatShortDate(primary.occurrence);
            payload.subText = subLine(primary);
            payload.coverId = event.coverId;
            payload.ink = inkOf(event.coverId);
            payload.muted = primary.state === 'past';
            payload.isToday = primary.state === 'today';
            payload.accentHex = categoryColor(event.categoryId);
            payload.emoji = emojiOfCategory(event.categoryId, '');
            payload.eventId = event.id;
        }
        else {
            bjccovmwzrwr8z.instrumentBranch(9, 8, false);
            bjccovmwzrwr8z.instrumentRegion(9, 13);
            payload.title = '还没有日子';
            payload.subText = '点这里新建一个';
        }
        if (secondary) {
            bjccovmwzrwr8z.instrumentBranch(9, 11, true);
            bjccovmwzrwr8z.instrumentRegion(9, 14);
            payload.hasSecond = true;
            payload.title2 = secondary.event.title;
            payload.number2 = secondary.numberText;
            payload.date2 = formatShortDate(secondary.occurrence);
            payload.sub2 = subLine(secondary);
            payload.eventId2 = secondary.event.id;
            payload.muted2 = secondary.state === 'past';
        }
        else {
            bjccovmwzrwr8z.instrumentBranch(9, 11, false);
        }
        let skinId: string = binding && binding.skinId ? (bjccovmwzrwr8z.instrumentBranch(9, 12, true), binding.skinId) : (bjccovmwzrwr8z.instrumentBranch(9, 12, false), '');
        if (!skinId) {
            bjccovmwzrwr8z.instrumentBranch(9, 13, true);
            bjccovmwzrwr8z.instrumentRegion(9, 15);
            skinId = dimension === 1 ? (bjccovmwzrwr8z.instrumentBranch(9, 14, true), settings.cardSkin1x2) : (bjccovmwzrwr8z.instrumentBranch(9, 14, false), (dimension === 3 ? (bjccovmwzrwr8z.instrumentBranch(9, 15, true), settings.cardSkin2x4) : (bjccovmwzrwr8z.instrumentBranch(9, 15, false), settings.cardSkin2x2)));
        }
        else {
            bjccovmwzrwr8z.instrumentBranch(9, 13, false);
        }
        bjccovmwzrwr8z.instrumentRegion(9, 16);
        const skin = cardSkinById(skinId);
        payload.skinId = skin.id;
        payload.skinKind = skin.kind;
        payload.skinCoverId = skin.coverId;
        payload.skinColorA = skin.colors.length > 0 ? (bjccovmwzrwr8z.instrumentBranch(9, 16, true), skin.colors[0]) : (bjccovmwzrwr8z.instrumentBranch(9, 16, false), '');
        payload.skinColorB = skin.colors.length > 1 ? (bjccovmwzrwr8z.instrumentBranch(9, 17, true), skin.colors[1]) : (bjccovmwzrwr8z.instrumentBranch(9, 17, false), '');
        // 「跟随封面」时文字色跟着事件封面走，否则按皮肤声明
        payload.skinInk = skin.kind === 'cover' ? (bjccovmwzrwr8z.instrumentBranch(9, 18, true), inkOf(skin.coverId !== '' ? (bjccovmwzrwr8z.instrumentBranch(9, 19, true), skin.coverId) : (bjccovmwzrwr8z.instrumentBranch(9, 19, false), payload.coverId))) : (bjccovmwzrwr8z.instrumentBranch(9, 18, false), (skin.fg === 'dark' ? (bjccovmwzrwr8z.instrumentBranch(9, 20, true), '#3A2A1E') : (bjccovmwzrwr8z.instrumentBranch(9, 20, false), '#FFFFFF')));
        return payload;
    }
    static bindingData(payload: CardPayload): formBindingData.FormBindingData {
        bjccovmwzrwr8z.instrumentFunction(10);
        bjccovmwzrwr8z.instrumentRegion(10, 1);
        return formBindingData.createFormBindingData(payload);
    }
    /** 读库 → 重算 → 推给指定卡片。卡片进程的 onAddForm / onUpdateForm / 主进程改完日子都走这里。 */
    static async renderForm(context: common.Context, formId: string, formName: string, dimension: number): Promise<void> {
        bjccovmwzrwr8z.instrumentFunction(11);
        let binding: CardBinding | null = null;
        let events: CountdownEvent[] = [];
        let settings: AppSettings = defaultSettings();
        try {
            bjccovmwzrwr8z.instrumentRegion(11, 1);
            const db: EventDatabase = await CardService.database(context);
            binding = await db.getBinding(formId);
            if (!binding) {
                bjccovmwzrwr8z.instrumentBranch(11, 0, true);
                bjccovmwzrwr8z.instrumentRegion(11, 3);
                binding = CardService.newBinding(formId, formName, dimension);
                await db.upsertBinding(binding);
            }
            // 绑定里记着这张卡片当初添加时的尺寸，以它为准（onUpdateForm 只给 formId）
            else {
                bjccovmwzrwr8z.instrumentBranch(11, 0, false);
            }
            bjccovmwzrwr8z.instrumentRegion(11, 4);
            // 绑定里记着这张卡片当初添加时的尺寸，以它为准（onUpdateForm 只给 formId）
            const boundName: string = binding.formName;
            const boundDimension: number = binding.dimension;
            events = await db.listEvents(false);
            settings = await db.loadSettings();
            const payload: CardPayload = CardService.buildPayload(binding, boundName, boundDimension, events, settings, todayLocal());
            await formProvider.updateForm(formId, CardService.bindingData(payload));
        }
        catch (e) {
            bjccovmwzrwr8z.instrumentRegion(11, 2);
            hilog.warn(0x0001, TAG, 'render failed id=%{public}s name=%{public}s bound=%{public}s: %{public}s', formId, formName, binding ? (bjccovmwzrwr8z.instrumentBranch(11, 1, true), `${binding.formName}/${binding.dimension}`) : (bjccovmwzrwr8z.instrumentBranch(11, 1, false), 'none'), JSON.stringify(e));
            throw e as Error;
        }
    }
    /** 只知道 formId 时（onUpdateForm）：先查绑定拿卡片名，没有绑定就按默认 2×2 处理。 */
    static async renderFormById(context: common.Context, formId: string): Promise<void> {
        bjccovmwzrwr8z.instrumentFunction(12);
        bjccovmwzrwr8z.instrumentRegion(12, 1);
        const db: EventDatabase = await CardService.database(context);
        const binding: CardBinding | null = await db.getBinding(formId);
        const formName: string = binding && binding.formName ? (bjccovmwzrwr8z.instrumentBranch(12, 0, true), binding.formName) : (bjccovmwzrwr8z.instrumentBranch(12, 0, false), AppConstants.FORM_NAME_2X2);
        const dimension: number = binding ? (bjccovmwzrwr8z.instrumentBranch(12, 1, true), binding.dimension) : (bjccovmwzrwr8z.instrumentBranch(12, 1, false), CardService.formDimensionOf(formName));
        await CardService.renderForm(context, formId, formName, dimension);
    }
    /**
     * 卡片编辑页保存：绑定写库后立刻刷新被编辑的卡片和预览区的卡片。
     * 预览卡片的 id 是临时的，给它写一份同样的绑定，预览才能跟着变。
     */
    static async applySelection(context: common.Context, formIds: string[], binding: CardBinding, events: CountdownEvent[], settings: AppSettings): Promise<void> {
        bjccovmwzrwr8z.instrumentFunction(13);
        const db: EventDatabase = await CardService.database(context);
        for (const formId of formIds) {
            bjccovmwzrwr8z.instrumentRegion(13, 1);
            if (!formId) {
                bjccovmwzrwr8z.instrumentBranch(13, 0, true);
                bjccovmwzrwr8z.instrumentRegion(13, 2);
                continue;
            }
            else {
                bjccovmwzrwr8z.instrumentBranch(13, 0, false);
            }
            bjccovmwzrwr8z.instrumentRegion(13, 3);
            const copy: CardBinding = {
                formId: formId,
                formName: binding.formName,
                dimension: binding.dimension,
                primaryEventId: binding.primaryEventId,
                secondaryEventId: binding.secondaryEventId,
                skinId: binding.skinId,
                updatedAt: binding.updatedAt
            };
            await db.upsertBinding(copy);
            const payload: CardPayload = CardService.buildPayload(copy, copy.formName, copy.dimension, events, settings, todayLocal());
            await formProvider.updateForm(formId, CardService.bindingData(payload));
        }
    }
    /** 卡片上的 ⇄：换到列表里的下一个日子并记住。 */
    static async cycleEvent(context: common.Context, formId: string, slot: string, step: number): Promise<void> {
        bjccovmwzrwr8z.instrumentFunction(14);
        const db: EventDatabase = await CardService.database(context);
        const binding: CardBinding | null = await db.getBinding(formId);
        if (!binding) {
            bjccovmwzrwr8z.instrumentBranch(14, 0, true);
            bjccovmwzrwr8z.instrumentRegion(14, 1);
            return;
        }
        else {
            bjccovmwzrwr8z.instrumentBranch(14, 0, false);
        }
        const events: CountdownEvent[] = await db.listEvents(false);
        const settings: AppSettings = await db.loadSettings();
        const ordered: EventView[] = CardService.orderedViews(CardService.viewsOf(events, settings, todayLocal()));
        if (ordered.length === 0) {
            bjccovmwzrwr8z.instrumentBranch(14, 1, true);
            bjccovmwzrwr8z.instrumentRegion(14, 2);
            return;
        }
        else {
            bjccovmwzrwr8z.instrumentBranch(14, 1, false);
        }
        const useSecondary: boolean = slot === 'secondary' && binding.dimension === 3;
        const currentId: string = useSecondary ? (bjccovmwzrwr8z.instrumentBranch(14, 2, true), binding.secondaryEventId) : (bjccovmwzrwr8z.instrumentBranch(14, 2, false), binding.primaryEventId);
        let index: number = 0;
        for (let i: number = 0; i < ordered.length; i++) {
            bjccovmwzrwr8z.instrumentRegion(14, 3);
            if (ordered[i].event.id === currentId) {
                bjccovmwzrwr8z.instrumentBranch(14, 3, true);
                bjccovmwzrwr8z.instrumentRegion(14, 4);
                index = i;
            }
            else {
                bjccovmwzrwr8z.instrumentBranch(14, 3, false);
            }
        }
        bjccovmwzrwr8z.instrumentRegion(14, 5);
        const next: EventView = ordered[(index + step + ordered.length * 2) % ordered.length];
        const updated: CardBinding = {
            formId: binding.formId,
            formName: binding.formName,
            dimension: binding.dimension,
            primaryEventId: useSecondary ? (bjccovmwzrwr8z.instrumentBranch(14, 4, true), binding.primaryEventId) : (bjccovmwzrwr8z.instrumentBranch(14, 4, false), next.event.id),
            secondaryEventId: useSecondary ? (bjccovmwzrwr8z.instrumentBranch(14, 5, true), next.event.id) : (bjccovmwzrwr8z.instrumentBranch(14, 5, false), binding.secondaryEventId),
            skinId: binding.skinId,
            updatedAt: Date.now()
        };
        await db.upsertBinding(updated);
        await CardService.renderForm(context, formId, binding.formName, binding.dimension);
    }
    static async removeForm(context: common.Context, formId: string): Promise<void> {
        bjccovmwzrwr8z.instrumentFunction(15);
        bjccovmwzrwr8z.instrumentRegion(15, 1);
        const db: EventDatabase = await CardService.database(context);
        await db.deleteBinding(formId);
    }
    /**
     * 主进程每次改动日子后调用：把「最近的日子」写进 Preferences 供新卡片首帧立刻有内容，
     * 再让卡片进程把桌面上所有卡片重算一遍。任何一步失败都不影响主流程。
     */
    static async syncFromApp(context: common.UIAbilityContext, events: CountdownEvent[], settings: AppSettings): Promise<void> {
        bjccovmwzrwr8z.instrumentFunction(16);
        try {
            bjccovmwzrwr8z.instrumentRegion(16, 1);
            const snapshot: CardPayload = CardService.buildPayload(null, AppConstants.FORM_NAME_2X2, 2, events, settings, todayLocal());
            const prefs: preferences.Preferences = preferences.getPreferencesSync(context, { name: AppConstants.PREFS_NAME });
            prefs.putSync(AppConstants.CARD_DEFAULTS_KEY, JSON.stringify(snapshot));
            prefs.flush().catch((e: Error) => {
                bjccovmwzrwr8z.instrumentFunction(17);
                bjccovmwzrwr8z.instrumentRegion(17, 1);
                hilog.warn(0x0001, TAG, 'flush snapshot failed: %{public}s', e.message);
            });
        }
        catch (e) {
            bjccovmwzrwr8z.instrumentRegion(16, 2);
            hilog.warn(0x0001, TAG, 'write snapshot failed: %{public}s', JSON.stringify(e));
        }
        try {
            bjccovmwzrwr8z.instrumentRegion(16, 3);
            const count: number = await formProvider.reloadAllForms(context);
            hilog.info(0x0001, TAG, 'reload forms: %{public}d', count);
        }
        catch (e) {
            bjccovmwzrwr8z.instrumentRegion(16, 4);
            hilog.warn(0x0001, TAG, 'reloadAllForms failed (no card yet?): %{public}s', JSON.stringify(e));
        }
    }
    static readDefaultsSnapshot(context: common.Context): CardPayload {
        bjccovmwzrwr8z.instrumentFunction(18);
        try {
            bjccovmwzrwr8z.instrumentRegion(18, 1);
            const prefs: preferences.Preferences = preferences.getPreferencesSync(context, { name: AppConstants.PREFS_NAME });
            const raw: string = prefs.getSync(AppConstants.CARD_DEFAULTS_KEY, '') as string;
            if (!raw) {
                bjccovmwzrwr8z.instrumentBranch(18, 0, true);
                bjccovmwzrwr8z.instrumentRegion(18, 3);
                return emptyPayload();
            }
            else {
                bjccovmwzrwr8z.instrumentBranch(18, 0, false);
            }
            const parsed = JSON.parse(raw) as CardPayload;
            if (!parsed || typeof parsed.title !== 'string') {
                bjccovmwzrwr8z.instrumentBranch(18, 1, true);
                bjccovmwzrwr8z.instrumentRegion(18, 4);
                return emptyPayload();
            }
            else {
                bjccovmwzrwr8z.instrumentBranch(18, 1, false);
            }
            bjccovmwzrwr8z.instrumentRegion(18, 5);
            const payload: CardPayload = emptyPayload();
            payload.loading = false;
            payload.hasData = parsed.hasData === true;
            payload.title = parsed.title;
            payload.caption = parsed.caption || '';
            payload.numberText = parsed.numberText || '';
            payload.unitText = parsed.unitText || '';
            payload.dateText = parsed.dateText || '';
            payload.subText = parsed.subText || '';
            payload.coverId = parsed.coverId || 'b_exam_night';
            payload.ink = parsed.ink || '#FFFFFF';
            payload.muted = parsed.muted === true;
            payload.isToday = parsed.isToday === true;
            payload.accentHex = parsed.accentHex || '#4361EE';
            payload.emoji = parsed.emoji || '';
            payload.eventId = parsed.eventId || '';
            payload.skinId = parsed.skinId || 'skin_cover';
            payload.skinKind = parsed.skinKind || 'cover';
            payload.skinCoverId = parsed.skinCoverId || '';
            payload.skinColorA = parsed.skinColorA || '';
            payload.skinColorB = parsed.skinColorB || '';
            payload.skinInk = parsed.skinInk || '#FFFFFF';
            return payload;
        }
        catch (_e) {
            bjccovmwzrwr8z.instrumentRegion(18, 2);
            return emptyPayload();
        }
    }
    /** 从 onAddForm 的 want 里取卡片名与规格；取不到时按默认 2×2 处理。 */
    static formNameOf(want: Want): string {
        bjccovmwzrwr8z.instrumentFunction(19);
        bjccovmwzrwr8z.instrumentRegion(19, 1);
        const name: Object | undefined = want.parameters
            ? (bjccovmwzrwr8z.instrumentBranch(19, 0, true), want.parameters[formInfo.FormParam.NAME_KEY]) : (bjccovmwzrwr8z.instrumentBranch(19, 0, false), undefined);
        return typeof name === 'string' ? (bjccovmwzrwr8z.instrumentBranch(19, 1, true), name) : (bjccovmwzrwr8z.instrumentBranch(19, 1, false), AppConstants.FORM_NAME_2X2);
    }
    static formIdOf(want: Want): string {
        bjccovmwzrwr8z.instrumentFunction(20);
        bjccovmwzrwr8z.instrumentRegion(20, 1);
        const id: Object | undefined = want.parameters
            ? (bjccovmwzrwr8z.instrumentBranch(20, 0, true), want.parameters[formInfo.FormParam.IDENTITY_KEY]) : (bjccovmwzrwr8z.instrumentBranch(20, 0, false), undefined);
        return typeof id === 'string' ? (bjccovmwzrwr8z.instrumentBranch(20, 1, true), id) : (bjccovmwzrwr8z.instrumentBranch(20, 1, false), '');
    }
}
