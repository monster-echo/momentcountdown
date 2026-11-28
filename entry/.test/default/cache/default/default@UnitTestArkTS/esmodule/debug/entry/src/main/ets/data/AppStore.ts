import type common from "@ohos:app.ability.common";
import promptAction from "@ohos:promptAction";
import hilog from "@ohos:hilog";
import { accentPalette } from "@normalized:N&&&entry/src/main/ets/common/Constants&";
import type { AccentPalette } from "@normalized:N&&&entry/src/main/ets/common/Constants&";
import { Layout } from "@normalized:N&&&entry/src/main/ets/common/Layout&";
import { ThemeManager } from "@normalized:N&&&entry/src/main/ets/common/ThemeManager&";
import type { AppSettings, BreakpointType, Category, CountdownEvent, EventView, NavRequest, NavTarget } from '../common/Types';
import { compareEvents, computeView, todayLocal } from "@normalized:N&&&entry/src/main/ets/model/DateCalc&";
import type { SolarDate } from '../model/LunarCalendar';
import { defaultSettings, emptyEvent, EventDatabase, newEventId } from "@normalized:N&&&entry/src/main/ets/data/EventDatabase&";
import type { BackupFile } from '../services/BackupService';
import { CardService } from "@normalized:N&&&entry/src/main/ets/services/CardService&";
import { ReminderService } from "@normalized:N&&&entry/src/main/ets/services/ReminderService&";
import { ReviewPrompt } from "@normalized:N&&&entry/src/main/ets/services/ReviewPrompt&";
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
let bjccovmwzrwr7s = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/data/AppStore.ets", hash: "253e0710df59802beb628b79459a262984a14f6ab30927621311a099ad5b266a", lineCnt: 514, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "anonymous_0", count: 0, regions: { 0: { startLoc: { line: 26, col: 19 }, endLoc: { line: 26, col: 44 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 0 }, 1: { name: "AppStore.getInstance", count: 0, regions: { 0: { startLoc: { line: 36, col: 3 }, endLoc: { line: 41, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 37, col: 29 }, endLoc: { line: 39, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 40, col: 5 }, endLoc: { line: 41, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 37, col: 9 }, endLoc: { line: 37, col: 27 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 1 }, 2: { name: "AppStore.isPro", count: 0, regions: { 0: { startLoc: { line: 79, col: 3 }, endLoc: { line: 81, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 80, col: 5 }, endLoc: { line: 81, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "AppStore.palette", count: 0, regions: { 0: { startLoc: { line: 83, col: 3 }, endLoc: { line: 85, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 84, col: 5 }, endLoc: { line: 85, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 3 }, 4: { name: "AppStore.viewOf", count: 0, regions: { 0: { startLoc: { line: 87, col: 3 }, endLoc: { line: 89, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 88, col: 5 }, endLoc: { line: 89, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 4 }, 5: { name: "AppStore.activeViews", count: 0, regions: { 0: { startLoc: { line: 92, col: 3 }, endLoc: { line: 101, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 94, col: 5 }, endLoc: { line: 98, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 95, col: 28 }, endLoc: { line: 97, col: 8 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 99, col: 5 }, endLoc: { line: 101, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 95, col: 11 }, endLoc: { line: 95, col: 26 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 5 }, 6: { name: "AppStore.archivedViews", count: 0, regions: { 0: { startLoc: { line: 103, col: 3 }, endLoc: { line: 111, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 105, col: 5 }, endLoc: { line: 109, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 106, col: 27 }, endLoc: { line: 108, col: 8 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 110, col: 5 }, endLoc: { line: 111, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 106, col: 11 }, endLoc: { line: 106, col: 25 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 6 }, 7: { name: "AppStore.createdCount", count: 0, regions: { 0: { startLoc: { line: 113, col: 3 }, endLoc: { line: 121, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 115, col: 5 }, endLoc: { line: 119, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 116, col: 28 }, endLoc: { line: 118, col: 8 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 120, col: 5 }, endLoc: { line: 121, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 116, col: 11 }, endLoc: { line: 116, col: 26 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 7 }, 8: { name: "AppStore.categoryOf", count: 0, regions: { 0: { startLoc: { line: 123, col: 3 }, endLoc: { line: 130, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 124, col: 5 }, endLoc: { line: 128, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 125, col: 31 }, endLoc: { line: 127, col: 8 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 129, col: 5 }, endLoc: { line: 130, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 125, col: 11 }, endLoc: { line: 125, col: 29 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 8 }, 9: { name: "AppStore.eventById", count: 0, regions: { 0: { startLoc: { line: 132, col: 3 }, endLoc: { line: 139, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 133, col: 5 }, endLoc: { line: 137, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 134, col: 28 }, endLoc: { line: 136, col: 8 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 138, col: 5 }, endLoc: { line: 139, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 134, col: 11 }, endLoc: { line: 134, col: 26 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 9 }, 10: { name: "AppStore.viewById", count: 0, regions: { 0: { startLoc: { line: 141, col: 3 }, endLoc: { line: 144, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 142, col: 5 }, endLoc: { line: 144, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 143, col: 12 }, endLoc: { line: 143, col: 45 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 10 }, 11: { name: "AppStore.newEvent", count: 0, regions: { 0: { startLoc: { line: 146, col: 3 }, endLoc: { line: 148, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 147, col: 5 }, endLoc: { line: 148, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 11 }, 12: { name: "AppStore.newId", count: 0, regions: { 0: { startLoc: { line: 150, col: 3 }, endLoc: { line: 152, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 151, col: 5 }, endLoc: { line: 152, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 12 }, 13: { name: "AppStore.getContext", count: 0, regions: { 0: { startLoc: { line: 154, col: 3 }, endLoc: { line: 156, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 155, col: 5 }, endLoc: { line: 156, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 13 }, 14: { name: "AppStore.init", count: 0, regions: { 0: { startLoc: { line: 158, col: 3 }, endLoc: { line: 176, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 160, col: 9 }, endLoc: { line: 172, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 172, col: 7 }, endLoc: { line: 175, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 167, col: 47 }, endLoc: { line: 171, col: 8 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 167, col: 11 }, endLoc: { line: 167, col: 45 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 14 }, 15: { name: "AppStore.acceptPrivacy", count: 0, regions: { 0: { startLoc: { line: 178, col: 3 }, endLoc: { line: 183, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 179, col: 5 }, endLoc: { line: 183, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 15 }, 16: { name: "AppStore.reload", count: 0, regions: { 0: { startLoc: { line: 185, col: 3 }, endLoc: { line: 189, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 186, col: 5 }, endLoc: { line: 189, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 16 }, 17: { name: "AppStore.afterChange", count: 0, regions: { 0: { startLoc: { line: 192, col: 3 }, endLoc: { line: 202, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 193, col: 24 }, endLoc: { line: 195, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 196, col: 5 }, endLoc: { line: 202, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 193, col: 9 }, endLoc: { line: 193, col: 22 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 17 }, 18: { name: "anonymous_1", count: 0, regions: { 0: { startLoc: { line: 196, col: 77 }, endLoc: { line: 198, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 197, col: 7 }, endLoc: { line: 198, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 18 }, 19: { name: "anonymous_2", count: 0, regions: { 0: { startLoc: { line: 199, col: 80 }, endLoc: { line: 201, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 200, col: 7 }, endLoc: { line: 201, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 19 }, 20: { name: "AppStore.saveEvent", count: 0, regions: { 0: { startLoc: { line: 205, col: 3 }, endLoc: { line: 227, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 207, col: 16 }, endLoc: { line: 209, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 211, col: 16 }, endLoc: { line: 213, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 213, col: 12 }, endLoc: { line: 220, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 214, col: 7 }, endLoc: { line: 219, col: 8 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 215, col: 45 }, endLoc: { line: 218, col: 10 }, count: 0, ignored: 0 }, 6: { startLoc: { line: 224, col: 32 }, endLoc: { line: 226, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 207, col: 9 }, endLoc: { line: 207, col: 14 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 211, col: 9 }, endLoc: { line: 211, col: 14 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 215, col: 13 }, endLoc: { line: 215, col: 43 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 224, col: 9 }, endLoc: { line: 224, col: 30 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 20 }, 21: { name: "anonymous_3", count: 0, regions: { 0: { startLoc: { line: 225, col: 71 }, endLoc: { line: 225, col: 79 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 21 }, 22: { name: "AppStore.replaceEvent", count: 0, regions: { 0: { startLoc: { line: 229, col: 3 }, endLoc: { line: 236, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 230, col: 5 }, endLoc: { line: 235, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 231, col: 42 }, endLoc: { line: 234, col: 8 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 231, col: 11 }, endLoc: { line: 231, col: 40 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 22 }, 23: { name: "AppStore.deleteEvent", count: 0, regions: { 0: { startLoc: { line: 238, col: 3 }, endLoc: { line: 248, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 241, col: 5 }, endLoc: { line: 245, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 242, col: 28 }, endLoc: { line: 244, col: 8 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 246, col: 5 }, endLoc: { line: 248, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 242, col: 11 }, endLoc: { line: 242, col: 26 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 23 }, 24: { name: "AppStore.togglePin", count: 0, regions: { 0: { startLoc: { line: 250, col: 3 }, endLoc: { line: 267, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 252, col: 17 }, endLoc: { line: 255, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 259, col: 9 }, endLoc: { line: 261, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 261, col: 7 }, endLoc: { line: 264, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 265, col: 5 }, endLoc: { line: 267, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 252, col: 9 }, endLoc: { line: 252, col: 15 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 266, col: 71 }, endLoc: { line: 266, col: 90 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 24 }, 25: { name: "AppStore.setArchived", count: 0, regions: { 0: { startLoc: { line: 269, col: 3 }, endLoc: { line: 281, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 271, col: 17 }, endLoc: { line: 273, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 274, col: 5 }, endLoc: { line: 281, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 271, col: 9 }, endLoc: { line: 271, col: 15 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 276, col: 19 }, endLoc: { line: 276, col: 49 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 25 }, 26: { name: "AppStore.convertToCountUp", count: 0, regions: { 0: { startLoc: { line: 284, col: 3 }, endLoc: { line: 296, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 286, col: 17 }, endLoc: { line: 288, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 289, col: 5 }, endLoc: { line: 296, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 286, col: 9 }, endLoc: { line: 286, col: 15 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 26 }, 27: { name: "AppStore.addCategory", count: 0, regions: { 0: { startLoc: { line: 298, col: 3 }, endLoc: { line: 309, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 300, col: 19 }, endLoc: { line: 302, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 303, col: 5 }, endLoc: { line: 309, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 300, col: 9 }, endLoc: { line: 300, col: 17 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 27 }, 28: { name: "AppStore.removeCategory", count: 0, regions: { 0: { startLoc: { line: 312, col: 3 }, endLoc: { line: 333, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 314, col: 40 }, endLoc: { line: 316, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 319, col: 5 }, endLoc: { line: 323, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 320, col: 27 }, endLoc: { line: 322, col: 8 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 325, col: 5 }, endLoc: { line: 332, col: 6 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 326, col: 36 }, endLoc: { line: 331, col: 8 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 314, col: 9 }, endLoc: { line: 314, col: 38 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 320, col: 11 }, endLoc: { line: 320, col: 25 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 326, col: 11 }, endLoc: { line: 326, col: 34 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 28 }, 29: { name: "AppStore.cloneSettings", count: 0, regions: { 0: { startLoc: { line: 335, col: 3 }, endLoc: { line: 353, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 336, col: 5 }, endLoc: { line: 353, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 29 }, 30: { name: "AppStore.cloneEvent", count: 0, regions: { 0: { startLoc: { line: 355, col: 3 }, endLoc: { line: 380, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 356, col: 5 }, endLoc: { line: 380, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 30 }, 31: { name: "AppStore.persistSettings", count: 0, regions: { 0: { startLoc: { line: 382, col: 3 }, endLoc: { line: 386, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 383, col: 5 }, endLoc: { line: 386, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 31 }, 32: { name: "AppStore.requestFirstSaveGuide", count: 0, regions: { 0: { startLoc: { line: 389, col: 3 }, endLoc: { line: 397, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 390, col: 39 }, endLoc: { line: 392, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 393, col: 5 }, endLoc: { line: 397, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 390, col: 9 }, endLoc: { line: 390, col: 37 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 32 }, 33: { name: "anonymous_4", count: 0, regions: { 0: { startLoc: { line: 395, col: 38 }, endLoc: { line: 395, col: 46 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 33 }, 34: { name: "AppStore.setPro", count: 0, regions: { 0: { startLoc: { line: 399, col: 3 }, endLoc: { line: 403, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 400, col: 5 }, endLoc: { line: 403, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 34 }, 35: { name: "AppStore.importBackup", count: 0, regions: { 0: { startLoc: { line: 409, col: 3 }, endLoc: { line: 447, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 410, col: 20 }, endLoc: { line: 415, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 411, col: 7 }, endLoc: { line: 413, col: 8 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 417, col: 5 }, endLoc: { line: 419, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 420, col: 5 }, endLoc: { line: 428, col: 6 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 421, col: 42 }, endLoc: { line: 427, col: 8 }, count: 0, ignored: 0 }, 6: { startLoc: { line: 430, col: 5 }, endLoc: { line: 444, col: 6 }, count: 0, ignored: 0 }, 7: { startLoc: { line: 431, col: 30 }, endLoc: { line: 433, col: 8 }, count: 0, ignored: 0 }, 8: { startLoc: { line: 438, col: 39 }, endLoc: { line: 441, col: 8 }, count: 0, ignored: 0 }, 9: { startLoc: { line: 441, col: 14 }, endLoc: { line: 443, col: 8 }, count: 0, ignored: 0 }, 10: { startLoc: { line: 445, col: 5 }, endLoc: { line: 447, col: 4 }, count: 0, ignored: 0 }, 11: { startLoc: { line: 414, col: 7 }, endLoc: { line: 415, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 410, col: 9 }, endLoc: { line: 410, col: 18 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 421, col: 11 }, endLoc: { line: 421, col: 40 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 431, col: 11 }, endLoc: { line: 431, col: 28 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 438, col: 11 }, endLoc: { line: 438, col: 37 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 35 }, 36: { name: "AppStore.registerNavHandler", count: 0, regions: { 0: { startLoc: { line: 451, col: 3 }, endLoc: { line: 460, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 453, col: 26 }, endLoc: { line: 459, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 453, col: 9 }, endLoc: { line: 453, col: 24 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 36 }, 37: { name: "anonymous_5", count: 0, regions: { 0: { startLoc: { line: 456, col: 18 }, endLoc: { line: 458, col: 8 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 457, col: 9 }, endLoc: { line: 458, col: 8 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 37 }, 38: { name: "AppStore.requestNav", count: 0, regions: { 0: { startLoc: { line: 463, col: 3 }, endLoc: { line: 470, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 465, col: 46 }, endLoc: { line: 467, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 467, col: 12 }, endLoc: { line: 469, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 465, col: 9 }, endLoc: { line: 465, col: 44 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 38 }, 39: { name: "AppStore.parseTarget", count: 0, regions: { 0: { startLoc: { line: 472, col: 3 }, endLoc: { line: 477, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 473, col: 76 }, endLoc: { line: 475, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 476, col: 5 }, endLoc: { line: 477, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 473, col: 9 }, endLoc: { line: 473, col: 74 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 39 }, 40: { name: "AppStore.updateWindow", count: 0, regions: { 0: { startLoc: { line: 479, col: 3 }, endLoc: { line: 486, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 481, col: 23 }, endLoc: { line: 483, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 484, col: 5 }, endLoc: { line: 486, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 481, col: 9 }, endLoc: { line: 481, col: 21 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 40 }, 41: { name: "AppStore.updateSafeArea", count: 0, regions: { 0: { startLoc: { line: 488, col: 3 }, endLoc: { line: 491, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 489, col: 5 }, endLoc: { line: 491, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 41 }, 42: { name: "AppStore.refreshToday", count: 0, regions: { 0: { startLoc: { line: 494, col: 3 }, endLoc: { line: 504, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 496, col: 103 }, endLoc: { line: 499, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 501, col: 29 }, endLoc: { line: 503, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 496, col: 9 }, endLoc: { line: 496, col: 101 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 501, col: 9 }, endLoc: { line: 501, col: 27 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 42 }, 43: { name: "anonymous_6", count: 0, regions: { 0: { startLoc: { line: 498, col: 32 }, endLoc: { line: 498, col: 40 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 43 }, 44: { name: "AppStore.showToast", count: 0, regions: { 0: { startLoc: { line: 506, col: 3 }, endLoc: { line: 512, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 507, col: 9 }, endLoc: { line: 509, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 509, col: 7 }, endLoc: { line: 511, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 44 } }, exeLine: { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 8, 7: 9, 8: 10, 9: 11, 10: 12, 11: 13, 12: 14, 13: 15, 14: 16, 15: 17, 16: 18, 17: 19, 18: 20, 19: 21, 20: 22, 21: 24, 22: 26, 23: 32, 24: 33, 25: 34, 26: 36, 27: 37, 28: 38, 29: 40, 30: 43, 31: 44, 32: 45, 33: 47, 34: 48, 35: 49, 36: 50, 37: 51, 38: 53, 39: 54, 40: 55, 41: 56, 42: 58, 43: 59, 44: 60, 45: 61, 46: 63, 47: 64, 48: 65, 49: 66, 50: 68, 51: 70, 52: 71, 53: 73, 54: 75, 55: 77, 56: 79, 57: 80, 58: 83, 59: 84, 60: 87, 61: 88, 62: 92, 63: 93, 64: 94, 65: 95, 66: 96, 67: 99, 68: 100, 69: 103, 70: 104, 71: 105, 72: 106, 73: 107, 74: 110, 75: 113, 76: 114, 77: 115, 78: 116, 79: 117, 80: 120, 81: 123, 82: 124, 83: 125, 84: 126, 85: 129, 86: 132, 87: 133, 88: 134, 89: 135, 90: 138, 91: 141, 92: 142, 93: 143, 94: 146, 95: 147, 96: 150, 97: 151, 98: 154, 99: 155, 100: 158, 101: 159, 102: 160, 103: 161, 104: 162, 105: 163, 106: 164, 107: 165, 108: 166, 109: 167, 110: 168, 111: 169, 112: 170, 113: 172, 114: 173, 115: 174, 116: 178, 117: 179, 118: 180, 119: 181, 120: 182, 121: 185, 122: 186, 123: 187, 124: 188, 125: 192, 126: 193, 127: 194, 128: 196, 129: 197, 130: 199, 131: 200, 132: 205, 133: 206, 134: 207, 135: 208, 136: 210, 137: 211, 138: 212, 139: 213, 140: 214, 141: 215, 142: 217, 143: 221, 144: 222, 145: 223, 146: 224, 147: 225, 148: 229, 149: 230, 150: 231, 151: 233, 152: 238, 153: 239, 154: 240, 155: 241, 156: 242, 157: 243, 158: 246, 159: 247, 160: 250, 161: 251, 162: 252, 163: 253, 164: 254, 165: 256, 166: 257, 167: 258, 168: 259, 169: 260, 170: 261, 171: 262, 172: 263, 173: 265, 174: 266, 175: 269, 176: 270, 177: 271, 178: 272, 179: 274, 180: 275, 181: 276, 182: 277, 183: 278, 184: 279, 185: 280, 186: 284, 187: 285, 188: 286, 189: 287, 190: 289, 191: 290, 192: 291, 193: 292, 194: 293, 195: 294, 196: 295, 197: 298, 198: 299, 199: 300, 200: 301, 201: 303, 202: 304, 203: 306, 204: 307, 205: 308, 206: 312, 207: 313, 208: 314, 209: 315, 210: 317, 211: 318, 212: 319, 213: 320, 214: 321, 215: 324, 216: 325, 217: 326, 218: 327, 219: 328, 220: 329, 221: 330, 222: 335, 223: 336, 224: 337, 225: 338, 226: 339, 227: 340, 228: 341, 229: 342, 230: 343, 231: 344, 232: 345, 233: 346, 234: 347, 235: 348, 236: 349, 237: 350, 238: 352, 239: 355, 240: 356, 241: 357, 242: 358, 243: 359, 244: 360, 245: 361, 246: 362, 247: 363, 248: 364, 249: 365, 250: 366, 251: 367, 252: 368, 253: 369, 254: 370, 255: 371, 256: 372, 257: 373, 258: 374, 259: 375, 260: 376, 261: 377, 262: 379, 263: 382, 264: 383, 265: 384, 266: 385, 267: 389, 268: 390, 269: 391, 270: 393, 271: 394, 272: 395, 273: 396, 274: 399, 275: 400, 276: 401, 277: 402, 278: 409, 279: 410, 280: 411, 281: 412, 282: 414, 283: 416, 284: 417, 285: 418, 286: 420, 287: 421, 288: 422, 289: 423, 290: 425, 291: 426, 292: 429, 293: 430, 294: 431, 295: 432, 296: 434, 297: 435, 298: 436, 299: 437, 300: 438, 301: 439, 302: 440, 303: 441, 304: 442, 305: 445, 306: 446, 307: 451, 308: 452, 309: 453, 310: 454, 311: 455, 312: 456, 313: 457, 314: 458, 315: 463, 316: 464, 317: 465, 318: 466, 319: 467, 320: 468, 321: 472, 322: 473, 323: 474, 324: 476, 325: 479, 326: 480, 327: 481, 328: 482, 329: 484, 330: 485, 331: 488, 332: 489, 333: 490, 334: 494, 335: 495, 336: 496, 337: 497, 338: 498, 339: 500, 340: 501, 341: 502, 342: 506, 343: 507, 344: 508, 345: 509 } });
const TAG: string = 'MomentStore';
type NavHandler = (req: NavRequest) => void;
/**
 * 应用级状态：唯一的数据入口。页面不直接碰数据库，增删改都走这里，
 * 这样「改完日子 → 刷新桌面卡片 → 重排提醒」永远一起发生，不会漏。
 */
@ObservedV2
export class AppStore {
    private static instance: AppStore | null = null;
    static getInstance(): AppStore {
        bjccovmwzrwr7s.instrumentFunction(1);
        if (!AppStore.instance) {
            bjccovmwzrwr7s.instrumentBranch(1, 0, true);
            bjccovmwzrwr7s.instrumentRegion(1, 1);
            AppStore.instance = new AppStore();
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(1, 0, false);
        }
        bjccovmwzrwr7s.instrumentRegion(1, 2);
        return AppStore.instance;
    }
    private db: EventDatabase = new EventDatabase();
    private context: common.UIAbilityContext | null = null;
    private navHandler: NavHandler | null = null;
    @Trace
    initialized: boolean = false;
    @Trace
    privacyAccepted: boolean = false;
    @Trace
    settings: AppSettings = defaultSettings();
    @Trace
    events: CountdownEvent[] = [];
    @Trace
    categories: Category[] = [];
    /** 「今天」。跨零点时由首页的轻量定时器推进，所有天数随之重算。 */
    @Trace
    today: SolarDate = todayLocal();
    @Trace
    currentBreakpoint: BreakpointType = 'sm';
    @Trace
    windowWidthVp: number = 360;
    @Trace
    windowHeightVp: number = 780;
    /** 系统状态栏 / 手势条高度（vp），沉浸式页面用它留白 */
    @Trace
    safeTopVp: number = 0;
    @Trace
    safeBottomVp: number = 0;
    @Trace
    dark: boolean = false;
    @Trace
    pendingNav: NavRequest | null = null;
    /** 三个 Tab 各自一条导航栈（lg 下首页那条是「列表 | 详情」分栏）。由 Index 创建并注入。 */
    homeStack: NavPathStack = new NavPathStack();
    skinsStack: NavPathStack = new NavPathStack();
    meStack: NavPathStack = new NavPathStack();
    @Trace
    activeTab: number = 0;
    /** 2in1 快捷键 Ctrl+F：加一让首页把焦点交给搜索框 */
    @Trace
    searchFocusTick: number = 0;
    /** 保存后让首页高亮那一张卡片并滚到可见 */
    @Trace
    highlightId: string = '';
    @Trace
    highlightTick: number = 0;
    /** 首次保存后弹一次「加到桌面」引导；加一让 Index 打开引导 */
    @Trace
    guideTick: number = 0;
    /** 引导面板是否展开（面板统一挂在 Index 根部，返回键由 Index 收口） */
    @Trace
    guideVisible: boolean = false;
    /** 当前展开的页内底部面板数量：> 0 时手机布局的底部标签栏先让位（面板画在标签栏下面） */
    @Trace
    tabSheetDepth: number = 0;
    get isPro(): boolean {
        bjccovmwzrwr7s.instrumentFunction(2);
        bjccovmwzrwr7s.instrumentRegion(2, 1);
        return this.settings.pro;
    }
    get palette(): AccentPalette {
        bjccovmwzrwr7s.instrumentFunction(3);
        bjccovmwzrwr7s.instrumentRegion(3, 1);
        return accentPalette(this.settings.accent, this.dark);
    }
    viewOf(event: CountdownEvent): EventView {
        bjccovmwzrwr7s.instrumentFunction(4);
        bjccovmwzrwr7s.instrumentRegion(4, 1);
        return computeView(event, this.today, this.settings.countFrom, this.settings.leapDayRule);
    }
    /** 未归档的日子，置顶在前、按生效日期由近到远。 */
    get activeViews(): EventView[] {
        bjccovmwzrwr7s.instrumentFunction(5);
        const out: EventView[] = [];
        for (const event of this.events) {
            bjccovmwzrwr7s.instrumentRegion(5, 1);
            if (!event.archived) {
                bjccovmwzrwr7s.instrumentBranch(5, 0, true);
                bjccovmwzrwr7s.instrumentRegion(5, 2);
                out.push(this.viewOf(event));
            }
            else {
                bjccovmwzrwr7s.instrumentBranch(5, 0, false);
            }
        }
        bjccovmwzrwr7s.instrumentRegion(5, 3);
        out.sort(compareEvents);
        return out;
    }
    get archivedViews(): EventView[] {
        bjccovmwzrwr7s.instrumentFunction(6);
        const out: EventView[] = [];
        for (const event of this.events) {
            bjccovmwzrwr7s.instrumentRegion(6, 1);
            if (event.archived) {
                bjccovmwzrwr7s.instrumentBranch(6, 0, true);
                bjccovmwzrwr7s.instrumentRegion(6, 2);
                out.push(this.viewOf(event));
            }
            else {
                bjccovmwzrwr7s.instrumentBranch(6, 0, false);
            }
        }
        bjccovmwzrwr7s.instrumentRegion(6, 3);
        return out;
    }
    get createdCount(): number {
        bjccovmwzrwr7s.instrumentFunction(7);
        let total: number = 0;
        for (const event of this.events) {
            bjccovmwzrwr7s.instrumentRegion(7, 1);
            if (!event.archived) {
                bjccovmwzrwr7s.instrumentBranch(7, 0, true);
                bjccovmwzrwr7s.instrumentRegion(7, 2);
                total++;
            }
            else {
                bjccovmwzrwr7s.instrumentBranch(7, 0, false);
            }
        }
        bjccovmwzrwr7s.instrumentRegion(7, 3);
        return total;
    }
    categoryOf(id: string): Category | null {
        bjccovmwzrwr7s.instrumentFunction(8);
        for (const category of this.categories) {
            bjccovmwzrwr7s.instrumentRegion(8, 1);
            if (category.id === id) {
                bjccovmwzrwr7s.instrumentBranch(8, 0, true);
                bjccovmwzrwr7s.instrumentRegion(8, 2);
                return category;
            }
            else {
                bjccovmwzrwr7s.instrumentBranch(8, 0, false);
            }
        }
        bjccovmwzrwr7s.instrumentRegion(8, 3);
        return null;
    }
    eventById(id: string): CountdownEvent | null {
        bjccovmwzrwr7s.instrumentFunction(9);
        for (const event of this.events) {
            bjccovmwzrwr7s.instrumentRegion(9, 1);
            if (event.id === id) {
                bjccovmwzrwr7s.instrumentBranch(9, 0, true);
                bjccovmwzrwr7s.instrumentRegion(9, 2);
                return event;
            }
            else {
                bjccovmwzrwr7s.instrumentBranch(9, 0, false);
            }
        }
        bjccovmwzrwr7s.instrumentRegion(9, 3);
        return null;
    }
    viewById(id: string): EventView | null {
        bjccovmwzrwr7s.instrumentFunction(10);
        bjccovmwzrwr7s.instrumentRegion(10, 1);
        const event: CountdownEvent | null = this.eventById(id);
        return event ? (bjccovmwzrwr7s.instrumentBranch(10, 0, true), this.viewOf(event)) : (bjccovmwzrwr7s.instrumentBranch(10, 0, false), null);
    }
    newEvent(): CountdownEvent {
        bjccovmwzrwr7s.instrumentFunction(11);
        bjccovmwzrwr7s.instrumentRegion(11, 1);
        return emptyEvent();
    }
    newId(): string {
        bjccovmwzrwr7s.instrumentFunction(12);
        bjccovmwzrwr7s.instrumentRegion(12, 1);
        return newEventId();
    }
    getContext(): common.UIAbilityContext | null {
        bjccovmwzrwr7s.instrumentFunction(13);
        bjccovmwzrwr7s.instrumentRegion(13, 1);
        return this.context;
    }
    async init(context: common.UIAbilityContext): Promise<void> {
        bjccovmwzrwr7s.instrumentFunction(14);
        this.context = context;
        try {
            bjccovmwzrwr7s.instrumentRegion(14, 1);
            await this.db.open(context);
            this.dark = ThemeManager.isDarkNow();
            await this.reload();
            this.privacyAccepted = this.settings.privacyAccepted;
            ThemeManager.applyMode(this.settings.themeMode);
            this.initialized = true;
            if (this.pendingNav && this.navHandler) {
                bjccovmwzrwr7s.instrumentBranch(14, 0, true);
                bjccovmwzrwr7s.instrumentRegion(14, 3);
                const req: NavRequest = this.pendingNav;
                this.pendingNav = null;
                this.navHandler(req);
            }
            else {
                bjccovmwzrwr7s.instrumentBranch(14, 0, false);
            }
        }
        catch (e) {
            bjccovmwzrwr7s.instrumentRegion(14, 2);
            hilog.error(0x0001, TAG, 'init failed: %{public}s', JSON.stringify(e));
            this.initialized = true;
        }
    }
    async acceptPrivacy(): Promise<void> {
        bjccovmwzrwr7s.instrumentFunction(15);
        bjccovmwzrwr7s.instrumentRegion(15, 1);
        this.privacyAccepted = true;
        const next: AppSettings = this.cloneSettings();
        next.privacyAccepted = true;
        await this.persistSettings(next);
    }
    private async reload(): Promise<void> {
        bjccovmwzrwr7s.instrumentFunction(16);
        bjccovmwzrwr7s.instrumentRegion(16, 1);
        this.events = await this.db.listEvents(true);
        this.categories = await this.db.listCategories();
        this.settings = await this.db.loadSettings();
    }
    /** 任何改动之后的收尾：刷新卡片快照与桌面卡片、重排提醒。失败都不影响已保存的数据。 */
    private async afterChange(): Promise<void> {
        bjccovmwzrwr7s.instrumentFunction(17);
        if (!this.context) {
            bjccovmwzrwr7s.instrumentBranch(17, 0, true);
            bjccovmwzrwr7s.instrumentRegion(17, 1);
            return;
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(17, 0, false);
        }
        bjccovmwzrwr7s.instrumentRegion(17, 2);
        CardService.syncFromApp(this.context, this.events, this.settings).catch((e: Error) => {
            bjccovmwzrwr7s.instrumentFunction(18);
            bjccovmwzrwr7s.instrumentRegion(18, 1);
            hilog.warn(0x0001, TAG, 'card sync failed: %{public}s', e.message);
        });
        ReminderService.reschedule(this.context, this.events, this.settings).catch((e: Error) => {
            bjccovmwzrwr7s.instrumentFunction(19);
            bjccovmwzrwr7s.instrumentRegion(19, 1);
            hilog.warn(0x0001, TAG, 'reminders failed: %{public}s', e.message);
        });
    }
    /** 新建或编辑。调用方先把表单填进一个完整的事件对象。 */
    async saveEvent(event: CountdownEvent, isNew: boolean): Promise<void> {
        bjccovmwzrwr7s.instrumentFunction(20);
        event.updatedAt = Date.now();
        if (isNew) {
            bjccovmwzrwr7s.instrumentBranch(20, 0, true);
            bjccovmwzrwr7s.instrumentRegion(20, 1);
            event.createdAt = Date.now();
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(20, 0, false);
        }
        await this.db.upsertEvent(event);
        if (isNew) {
            bjccovmwzrwr7s.instrumentBranch(20, 1, true);
            bjccovmwzrwr7s.instrumentRegion(20, 2);
            this.events.push(event);
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(20, 1, false);
            bjccovmwzrwr7s.instrumentRegion(20, 3);
            for (let i: number = 0; i < this.events.length; i++) {
                bjccovmwzrwr7s.instrumentRegion(20, 4);
                if (this.events[i].id === event.id) {
                    bjccovmwzrwr7s.instrumentBranch(20, 2, true);
                    bjccovmwzrwr7s.instrumentRegion(20, 5);
                    // 必须用 splice 换掉整项：按下标赋值（events[i] = x）不会触发 V2 的更新，界面会停在旧数据
                    this.events.splice(i, 1, event);
                }
                else {
                    bjccovmwzrwr7s.instrumentBranch(20, 2, false);
                }
            }
        }
        await this.afterChange();
        this.highlightId = event.id;
        this.highlightTick++;
        if (isNew && this.context) {
            bjccovmwzrwr7s.instrumentBranch(20, 3, true);
            bjccovmwzrwr7s.instrumentRegion(20, 6);
            ReviewPrompt.maybePrompt(this.context, this.createdCount).catch(() => { bjccovmwzrwr7s.instrumentFunction(21); });
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(20, 3, false);
        }
    }
    private replaceEvent(next: CountdownEvent): void {
        bjccovmwzrwr7s.instrumentFunction(22);
        for (let i: number = 0; i < this.events.length; i++) {
            bjccovmwzrwr7s.instrumentRegion(22, 1);
            if (this.events[i].id === next.id) {
                bjccovmwzrwr7s.instrumentBranch(22, 0, true);
                bjccovmwzrwr7s.instrumentRegion(22, 2);
                // 同上：用 splice 换项，下标赋值不会触发界面更新
                this.events.splice(i, 1, next);
            }
            else {
                bjccovmwzrwr7s.instrumentBranch(22, 0, false);
            }
        }
    }
    async deleteEvent(id: string): Promise<void> {
        bjccovmwzrwr7s.instrumentFunction(23);
        await this.db.deleteEvent(id);
        const kept: CountdownEvent[] = [];
        for (const event of this.events) {
            bjccovmwzrwr7s.instrumentRegion(23, 1);
            if (event.id !== id) {
                bjccovmwzrwr7s.instrumentBranch(23, 0, true);
                bjccovmwzrwr7s.instrumentRegion(23, 2);
                kept.push(event);
            }
            else {
                bjccovmwzrwr7s.instrumentBranch(23, 0, false);
            }
        }
        bjccovmwzrwr7s.instrumentRegion(23, 3);
        this.events = kept;
        await this.afterChange();
    }
    async togglePin(id: string): Promise<void> {
        bjccovmwzrwr7s.instrumentFunction(24);
        const event: CountdownEvent | null = this.eventById(id);
        if (!event) {
            bjccovmwzrwr7s.instrumentBranch(24, 0, true);
            bjccovmwzrwr7s.instrumentRegion(24, 1);
            hilog.warn(0x0001, TAG, 'togglePin: event not found %{public}s', id);
            return;
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(24, 0, false);
        }
        const next: CountdownEvent = this.cloneEvent(event);
        next.pinned = !next.pinned;
        next.updatedAt = Date.now();
        try {
            bjccovmwzrwr7s.instrumentRegion(24, 2);
            await this.db.upsertEvent(next);
        }
        catch (e) {
            bjccovmwzrwr7s.instrumentRegion(24, 3);
            hilog.error(0x0001, TAG, 'togglePin failed: %{public}s', JSON.stringify(e));
            return;
        }
        bjccovmwzrwr7s.instrumentRegion(24, 4);
        this.replaceEvent(next);
        hilog.info(0x0001, TAG, 'togglePin %{public}s -> %{public}d', id, next.pinned ? (bjccovmwzrwr7s.instrumentBranch(24, 1, true), 1) : (bjccovmwzrwr7s.instrumentBranch(24, 1, false), 0));
    }
    async setArchived(id: string, archived: boolean): Promise<void> {
        bjccovmwzrwr7s.instrumentFunction(25);
        const event: CountdownEvent | null = this.eventById(id);
        if (!event) {
            bjccovmwzrwr7s.instrumentBranch(25, 0, true);
            bjccovmwzrwr7s.instrumentRegion(25, 1);
            return;
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(25, 0, false);
        }
        bjccovmwzrwr7s.instrumentRegion(25, 2);
        const next: CountdownEvent = this.cloneEvent(event);
        next.archived = archived;
        next.pinned = archived ? (bjccovmwzrwr7s.instrumentBranch(25, 1, true), false) : (bjccovmwzrwr7s.instrumentBranch(25, 1, false), next.pinned);
        next.updatedAt = Date.now();
        await this.db.upsertEvent(next);
        this.replaceEvent(next);
        await this.afterChange();
    }
    /** 已过期的倒数日一键转成从那天开始数的正数日。 */
    async convertToCountUp(id: string): Promise<void> {
        bjccovmwzrwr7s.instrumentFunction(26);
        const event: CountdownEvent | null = this.eventById(id);
        if (!event) {
            bjccovmwzrwr7s.instrumentBranch(26, 0, true);
            bjccovmwzrwr7s.instrumentRegion(26, 1);
            return;
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(26, 0, false);
        }
        bjccovmwzrwr7s.instrumentRegion(26, 2);
        const next: CountdownEvent = this.cloneEvent(event);
        next.direction = 'up';
        next.repeat = 'none';
        next.updatedAt = Date.now();
        await this.db.upsertEvent(next);
        this.replaceEvent(next);
        await this.afterChange();
    }
    async addCategory(name: string, emoji: string): Promise<Category | null> {
        bjccovmwzrwr7s.instrumentFunction(27);
        const trimmed: string = name.trim().substring(0, 8);
        if (!trimmed) {
            bjccovmwzrwr7s.instrumentBranch(27, 0, true);
            bjccovmwzrwr7s.instrumentRegion(27, 1);
            return null;
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(27, 0, false);
        }
        bjccovmwzrwr7s.instrumentRegion(27, 2);
        const category: Category = {
            id: `c${newEventId()}`, name: trimmed, emoji: emoji || '✨', builtin: false, sortOrder: this.categories.length
        };
        await this.db.upsertCategory(category);
        this.categories.push(category);
        return category;
    }
    /** 自定义分类删除后，挂在它下面的日子归到「生活」。内置分类不可删。 */
    async removeCategory(id: string): Promise<void> {
        bjccovmwzrwr7s.instrumentFunction(28);
        const category: Category | null = this.categoryOf(id);
        if (!category || category.builtin) {
            bjccovmwzrwr7s.instrumentBranch(28, 0, true);
            bjccovmwzrwr7s.instrumentRegion(28, 1);
            return;
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(28, 0, false);
        }
        await this.db.deleteCategory(id);
        const kept: Category[] = [];
        for (const item of this.categories) {
            bjccovmwzrwr7s.instrumentRegion(28, 2);
            if (item.id !== id) {
                bjccovmwzrwr7s.instrumentBranch(28, 1, true);
                bjccovmwzrwr7s.instrumentRegion(28, 3);
                kept.push(item);
            }
            else {
                bjccovmwzrwr7s.instrumentBranch(28, 1, false);
            }
        }
        this.categories = kept;
        for (const event of this.events) {
            bjccovmwzrwr7s.instrumentRegion(28, 4);
            if (event.categoryId === id) {
                bjccovmwzrwr7s.instrumentBranch(28, 2, true);
                bjccovmwzrwr7s.instrumentRegion(28, 5);
                const next: CountdownEvent = this.cloneEvent(event);
                next.categoryId = 'life';
                await this.db.upsertEvent(next);
                this.replaceEvent(next);
            }
            else {
                bjccovmwzrwr7s.instrumentBranch(28, 2, false);
            }
        }
    }
    cloneSettings(): AppSettings {
        bjccovmwzrwr7s.instrumentFunction(29);
        bjccovmwzrwr7s.instrumentRegion(29, 1);
        const s: AppSettings = this.settings;
        const out: AppSettings = {
            defaultRemindTime: s.defaultRemindTime,
            countFrom: s.countFrom,
            leapDayRule: s.leapDayRule,
            accent: s.accent,
            themeMode: s.themeMode,
            pro: s.pro,
            privacyAccepted: s.privacyAccepted,
            guideDismissed: s.guideDismissed,
            guideShownOnce: s.guideShownOnce,
            cardSkin1x2: s.cardSkin1x2,
            cardSkin2x2: s.cardSkin2x2,
            cardSkin2x4: s.cardSkin2x4,
            defaultCoverId: s.defaultCoverId
        };
        return out;
    }
    cloneEvent(event: CountdownEvent): CountdownEvent {
        bjccovmwzrwr7s.instrumentFunction(30);
        bjccovmwzrwr7s.instrumentRegion(30, 1);
        const out: CountdownEvent = {
            id: event.id,
            title: event.title,
            targetDate: event.targetDate,
            isLunar: event.isLunar,
            lunarYear: event.lunarYear,
            lunarMonth: event.lunarMonth,
            lunarDay: event.lunarDay,
            isLeapMonth: event.isLeapMonth,
            direction: event.direction,
            repeat: event.repeat,
            categoryId: event.categoryId,
            pinned: event.pinned,
            archived: event.archived,
            coverId: event.coverId,
            customBgPath: event.customBgPath,
            remindDays: event.remindDays.slice(),
            remindTime: event.remindTime,
            note: event.note,
            createdAt: event.createdAt,
            updatedAt: event.updatedAt,
            sortOrder: event.sortOrder
        };
        return out;
    }
    async persistSettings(next: AppSettings): Promise<void> {
        bjccovmwzrwr7s.instrumentFunction(31);
        bjccovmwzrwr7s.instrumentRegion(31, 1);
        this.settings = next;
        await this.db.saveSettings(next);
        await this.afterChange();
    }
    /** 第一次新建成功后调用：只弹一次，并把「已弹过」记进设置。 */
    requestFirstSaveGuide(): void {
        bjccovmwzrwr7s.instrumentFunction(32);
        if (this.settings.guideShownOnce) {
            bjccovmwzrwr7s.instrumentBranch(32, 0, true);
            bjccovmwzrwr7s.instrumentRegion(32, 1);
            return;
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(32, 0, false);
        }
        bjccovmwzrwr7s.instrumentRegion(32, 2);
        const next: AppSettings = this.cloneSettings();
        next.guideShownOnce = true;
        this.persistSettings(next).catch(() => { bjccovmwzrwr7s.instrumentFunction(33); });
        this.guideTick++;
    }
    async setPro(value: boolean): Promise<void> {
        bjccovmwzrwr7s.instrumentFunction(34);
        bjccovmwzrwr7s.instrumentRegion(34, 1);
        const next: AppSettings = this.cloneSettings();
        next.pro = value;
        await this.persistSettings(next);
    }
    /**
     * 从备份导入。overwrite = 用备份整体替换；否则按 id 合并，备份里的同 id 日子覆盖本地。
     * 返回导入后的日子总数。
     */
    async importBackup(file: BackupFile, overwrite: boolean): Promise<number> {
        bjccovmwzrwr7s.instrumentFunction(35);
        if (overwrite) {
            bjccovmwzrwr7s.instrumentBranch(35, 0, true);
            bjccovmwzrwr7s.instrumentRegion(35, 1);
            for (const event of this.events) {
                bjccovmwzrwr7s.instrumentRegion(35, 2);
                await this.db.deleteEvent(event.id);
            }
            bjccovmwzrwr7s.instrumentRegion(35, 11);
            this.events = [];
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(35, 0, false);
        }
        const existingIds: Set<string> = new Set<string>();
        for (const event of this.events) {
            bjccovmwzrwr7s.instrumentRegion(35, 3);
            existingIds.add(event.id);
        }
        for (const category of file.categories) {
            bjccovmwzrwr7s.instrumentRegion(35, 4);
            if (!this.categoryOf(category.id)) {
                bjccovmwzrwr7s.instrumentBranch(35, 1, true);
                bjccovmwzrwr7s.instrumentRegion(35, 5);
                const imported: Category = {
                    id: category.id, name: category.name, emoji: category.emoji, builtin: false, sortOrder: this.categories.length
                };
                await this.db.upsertCategory(imported);
                this.categories.push(imported);
            }
            else {
                bjccovmwzrwr7s.instrumentBranch(35, 1, false);
            }
        }
        const seen: Set<string> = new Set<string>();
        for (const item of file.events) {
            bjccovmwzrwr7s.instrumentRegion(35, 6);
            if (seen.has(item.id)) {
                bjccovmwzrwr7s.instrumentBranch(35, 2, true);
                bjccovmwzrwr7s.instrumentRegion(35, 7);
                continue;
            }
            else {
                bjccovmwzrwr7s.instrumentBranch(35, 2, false);
            }
            seen.add(item.id);
            const event: CountdownEvent = this.cloneEvent(item);
            event.archived = false;
            await this.db.upsertEvent(event);
            if (!existingIds.has(event.id)) {
                bjccovmwzrwr7s.instrumentBranch(35, 3, true);
                bjccovmwzrwr7s.instrumentRegion(35, 8);
                this.events.push(event);
                existingIds.add(event.id);
            }
            else {
                bjccovmwzrwr7s.instrumentBranch(35, 3, false);
                bjccovmwzrwr7s.instrumentRegion(35, 9);
                this.replaceEvent(event);
            }
        }
        bjccovmwzrwr7s.instrumentRegion(35, 10);
        await this.afterChange();
        return this.events.length;
    }
    // ------------------------------------------------------------------ 导航与窗口
    registerNavHandler(handler: NavHandler): void {
        bjccovmwzrwr7s.instrumentFunction(36);
        this.navHandler = handler;
        if (this.pendingNav) {
            bjccovmwzrwr7s.instrumentBranch(36, 0, true);
            bjccovmwzrwr7s.instrumentRegion(36, 1);
            const req: NavRequest = this.pendingNav;
            this.pendingNav = null;
            setTimeout(() => {
                bjccovmwzrwr7s.instrumentFunction(37);
                bjccovmwzrwr7s.instrumentRegion(37, 1);
                handler(req);
            }, 80);
        }
        else /** 桌面卡片 / 快捷方式 / 提醒通知 → 打开某个页面。页面还没就绪时先暂存。 */ {
            bjccovmwzrwr7s.instrumentBranch(36, 0, false);
        }
    }
    /** 桌面卡片 / 快捷方式 / 提醒通知 → 打开某个页面。页面还没就绪时先暂存。 */
    requestNav(target: string, eventId: string = ''): void {
        bjccovmwzrwr7s.instrumentFunction(38);
        const req: NavRequest = { target: this.parseTarget(target), eventId: eventId };
        if (this.navHandler && this.initialized) {
            bjccovmwzrwr7s.instrumentBranch(38, 0, true);
            bjccovmwzrwr7s.instrumentRegion(38, 1);
            this.navHandler(req);
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(38, 0, false);
            bjccovmwzrwr7s.instrumentRegion(38, 2);
            this.pendingNav = req;
        }
    }
    private parseTarget(target: string): NavTarget {
        bjccovmwzrwr7s.instrumentFunction(39);
        if (target === 'create' || target === 'archive' || target === 'skins') {
            bjccovmwzrwr7s.instrumentBranch(39, 0, true);
            bjccovmwzrwr7s.instrumentRegion(39, 1);
            return target;
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(39, 0, false);
        }
        bjccovmwzrwr7s.instrumentRegion(39, 2);
        return 'event';
    }
    updateWindow(widthVp: number, heightVp: number = 0): void {
        bjccovmwzrwr7s.instrumentFunction(40);
        this.windowWidthVp = Math.round(widthVp);
        if (heightVp > 0) {
            bjccovmwzrwr7s.instrumentBranch(40, 0, true);
            bjccovmwzrwr7s.instrumentRegion(40, 1);
            this.windowHeightVp = Math.round(heightVp);
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(40, 0, false);
        }
        bjccovmwzrwr7s.instrumentRegion(40, 2);
        this.currentBreakpoint = Layout.resolveBreakpoint(widthVp, this.currentBreakpoint);
        this.dark = ThemeManager.isDarkNow();
    }
    updateSafeArea(topVp: number, bottomVp: number): void {
        bjccovmwzrwr7s.instrumentFunction(41);
        bjccovmwzrwr7s.instrumentRegion(41, 1);
        this.safeTopVp = Math.round(topVp);
        this.safeBottomVp = Math.round(bottomVp);
    }
    /** 跨零点：日期变了才推进，避免每分钟都触发全量重算。 */
    refreshToday(): void {
        bjccovmwzrwr7s.instrumentFunction(42);
        const now: SolarDate = todayLocal();
        if (now.year !== this.today.year || now.month !== this.today.month || now.day !== this.today.day) {
            bjccovmwzrwr7s.instrumentBranch(42, 0, true);
            bjccovmwzrwr7s.instrumentRegion(42, 1);
            this.today = now;
            this.afterChange().catch(() => { bjccovmwzrwr7s.instrumentFunction(43); });
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(42, 0, false);
        }
        const dark: boolean = ThemeManager.isDarkNow();
        if (dark !== this.dark) {
            bjccovmwzrwr7s.instrumentBranch(42, 1, true);
            bjccovmwzrwr7s.instrumentRegion(42, 2);
            this.dark = dark;
        }
        else {
            bjccovmwzrwr7s.instrumentBranch(42, 1, false);
        }
    }
    showToast(message: string): void {
        bjccovmwzrwr7s.instrumentFunction(44);
        try {
            bjccovmwzrwr7s.instrumentRegion(44, 1);
            promptAction.showToast({ message: message, duration: 1800 });
        }
        catch (_e) {
            bjccovmwzrwr7s.instrumentRegion(44, 2);
        }
    }
}
