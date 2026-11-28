class BjcCov {
    coverage: {
        [key: string]: string | number;
    };
    constructor(covData: object) {
        /**
         * 桌面卡片的三种外观。写成 V1 自定义组件，页面里只做两件事：
         * 把 FormBindingData 注入的 @LocalStorageProp 逐个传进来，以及把点击交还给 postCardAction。
         * App 内的「加到桌面」引导页和卡片编辑页也直接复用这三个组件做实时预览（interactive=false）。
         */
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
let bjccovmwzt989e = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/widget/CardFaces.ets", hash: "0112fbf4283e9575fd42e63b72aea829f87b0d6d565a50405cb3c50cfe614b30", lineCnt: 346, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "openEvent", count: 0, regions: { 0: { startLoc: { line: 10, col: 1 }, endLoc: { line: 22, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 11, col: 21 }, endLoc: { line: 13, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 14, col: 3 }, endLoc: { line: 22, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 11, col: 7 }, endLoc: { line: 11, col: 19 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 0 }, 1: { name: "sendEvent", count: 0, regions: { 0: { startLoc: { line: 24, col: 1 }, endLoc: { line: 34, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 25, col: 21 }, endLoc: { line: 27, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 28, col: 3 }, endLoc: { line: 34, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 25, col: 7 }, endLoc: { line: 25, col: 19 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 1 }, 2: { name: "setInitiallyProvidedValue", count: 0, regions: { 0: { startLoc: { line: 39, col: 28 }, endLoc: { line: 46, col: 36 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "updateStateVars", count: 0, regions: { 0: { startLoc: { line: 39, col: 9 }, endLoc: { line: 46, col: 20 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 3 }, 4: { name: "hasData", count: 0, regions: { 0: { startLoc: { line: 39, col: 9 }, endLoc: { line: 39, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 4 }, 5: { name: "hasData", count: 0, regions: { 0: { startLoc: { line: 39, col: 9 }, endLoc: { line: 39, col: 25 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 5 }, 6: { name: "title", count: 0, regions: { 0: { startLoc: { line: 40, col: 9 }, endLoc: { line: 40, col: 14 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 6 }, 7: { name: "title", count: 0, regions: { 0: { startLoc: { line: 40, col: 9 }, endLoc: { line: 40, col: 22 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 7 }, 8: { name: "numberText", count: 0, regions: { 0: { startLoc: { line: 41, col: 9 }, endLoc: { line: 41, col: 19 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 8 }, 9: { name: "numberText", count: 0, regions: { 0: { startLoc: { line: 41, col: 9 }, endLoc: { line: 41, col: 27 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 9 }, 10: { name: "unitText", count: 0, regions: { 0: { startLoc: { line: 42, col: 9 }, endLoc: { line: 42, col: 17 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 10 }, 11: { name: "unitText", count: 0, regions: { 0: { startLoc: { line: 42, col: 9 }, endLoc: { line: 42, col: 25 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 11 }, 12: { name: "emoji", count: 0, regions: { 0: { startLoc: { line: 43, col: 9 }, endLoc: { line: 43, col: 14 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 12 }, 13: { name: "emoji", count: 0, regions: { 0: { startLoc: { line: 43, col: 9 }, endLoc: { line: 43, col: 22 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 13 }, 14: { name: "accentHex", count: 0, regions: { 0: { startLoc: { line: 44, col: 9 }, endLoc: { line: 44, col: 18 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 14 }, 15: { name: "accentHex", count: 0, regions: { 0: { startLoc: { line: 44, col: 9 }, endLoc: { line: 44, col: 26 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 15 }, 16: { name: "eventId", count: 0, regions: { 0: { startLoc: { line: 45, col: 9 }, endLoc: { line: 45, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 16 }, 17: { name: "eventId", count: 0, regions: { 0: { startLoc: { line: 45, col: 9 }, endLoc: { line: 45, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 17 }, 18: { name: "interactive", count: 0, regions: { 0: { startLoc: { line: 46, col: 9 }, endLoc: { line: 46, col: 20 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 18 }, 19: { name: "interactive", count: 0, regions: { 0: { startLoc: { line: 46, col: 9 }, endLoc: { line: 46, col: 29 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 19 }, 20: { name: "initialRender", count: 0, regions: { 0: { startLoc: { line: 48, col: 3 }, endLoc: { line: 87, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 20 }, 21: { name: "anonymous_1", count: 0, regions: { 0: { startLoc: { line: 49, col: 5 }, endLoc: { line: 86, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 21 }, 22: { name: "anonymous_2", count: 0, regions: { 0: { startLoc: { line: 84, col: 14 }, endLoc: { line: 86, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 85, col: 7 }, endLoc: { line: 86, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 22 }, 23: { name: "anonymous_3", count: 0, regions: { 0: { startLoc: { line: 50, col: 7 }, endLoc: { line: 54, col: 8 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 50, col: 46 }, endLoc: { line: 54, col: 8 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 50, col: 11 }, endLoc: { line: 50, col: 44 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 23 }, 24: { name: "anonymous_4", count: 0, regions: { 0: { startLoc: { line: 51, col: 9 }, endLoc: { line: 51, col: 13 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 24 }, 25: { name: "anonymous_5", count: 0, regions: { 0: { startLoc: { line: 51, col: 9 }, endLoc: { line: 53, col: 22 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 25 }, 26: { name: "anonymous_7", count: 0, regions: { 0: { startLoc: { line: 55, col: 7 }, endLoc: { line: 61, col: 24 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 55, col: 12 }, endLoc: { line: 55, col: 47 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 26 }, 27: { name: "anonymous_8", count: 0, regions: { 0: { startLoc: { line: 62, col: 7 }, endLoc: { line: 76, col: 8 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 62, col: 25 }, endLoc: { line: 76, col: 8 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 62, col: 11 }, endLoc: { line: 62, col: 23 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 27 }, 28: { name: "anonymous_9", count: 0, regions: { 0: { startLoc: { line: 63, col: 9 }, endLoc: { line: 75, col: 10 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 28 }, 29: { name: "anonymous_10", count: 0, regions: { 0: { startLoc: { line: 63, col: 9 }, endLoc: { line: 69, col: 26 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 29 }, 30: { name: "anonymous_11", count: 0, regions: { 0: { startLoc: { line: 70, col: 9 }, endLoc: { line: 75, col: 10 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 70, col: 35 }, endLoc: { line: 75, col: 10 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 70, col: 13 }, endLoc: { line: 70, col: 33 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 30 }, 31: { name: "anonymous_12", count: 0, regions: { 0: { startLoc: { line: 71, col: 11 }, endLoc: { line: 71, col: 15 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 31 }, 32: { name: "anonymous_13", count: 0, regions: { 0: { startLoc: { line: 71, col: 11 }, endLoc: { line: 74, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 32 }, 33: { name: "setInitiallyProvidedValue", count: 0, regions: { 0: { startLoc: { line: 93, col: 23 }, endLoc: { line: 95, col: 36 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 33 }, 34: { name: "updateStateVars", count: 0, regions: { 0: { startLoc: { line: 93, col: 9 }, endLoc: { line: 95, col: 20 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 34 }, 35: { name: "ink", count: 0, regions: { 0: { startLoc: { line: 93, col: 9 }, endLoc: { line: 93, col: 12 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 35 }, 36: { name: "ink", count: 0, regions: { 0: { startLoc: { line: 93, col: 9 }, endLoc: { line: 93, col: 20 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 36 }, 37: { name: "op", count: 0, regions: { 0: { startLoc: { line: 94, col: 9 }, endLoc: { line: 94, col: 11 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 37 }, 38: { name: "op", count: 0, regions: { 0: { startLoc: { line: 94, col: 9 }, endLoc: { line: 94, col: 19 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 38 }, 39: { name: "interactive", count: 0, regions: { 0: { startLoc: { line: 95, col: 9 }, endLoc: { line: 95, col: 20 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 39 }, 40: { name: "interactive", count: 0, regions: { 0: { startLoc: { line: 95, col: 9 }, endLoc: { line: 95, col: 29 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 40 }, 41: { name: "initialRender", count: 0, regions: { 0: { startLoc: { line: 97, col: 3 }, endLoc: { line: 113, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 41 }, 42: { name: "anonymous_16", count: 0, regions: { 0: { startLoc: { line: 98, col: 5 }, endLoc: { line: 112, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 109, col: 22 }, endLoc: { line: 109, col: 72 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 42 }, 43: { name: "anonymous_17", count: 0, regions: { 0: { startLoc: { line: 110, col: 14 }, endLoc: { line: 112, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 111, col: 7 }, endLoc: { line: 112, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 43 }, 44: { name: "anonymous_18", count: 0, regions: { 0: { startLoc: { line: 99, col: 7 }, endLoc: { line: 103, col: 25 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 44 }, 45: { name: "setInitiallyProvidedValue", count: 0, regions: { 0: { startLoc: { line: 119, col: 28 }, endLoc: { line: 134, col: 36 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 45 }, 46: { name: "updateStateVars", count: 0, regions: { 0: { startLoc: { line: 119, col: 9 }, endLoc: { line: 134, col: 20 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 46 }, 47: { name: "hasData", count: 0, regions: { 0: { startLoc: { line: 119, col: 9 }, endLoc: { line: 119, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 47 }, 48: { name: "hasData", count: 0, regions: { 0: { startLoc: { line: 119, col: 9 }, endLoc: { line: 119, col: 25 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 48 }, 49: { name: "title", count: 0, regions: { 0: { startLoc: { line: 120, col: 9 }, endLoc: { line: 120, col: 14 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 49 }, 50: { name: "title", count: 0, regions: { 0: { startLoc: { line: 120, col: 9 }, endLoc: { line: 120, col: 22 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 50 }, 51: { name: "caption", count: 0, regions: { 0: { startLoc: { line: 121, col: 9 }, endLoc: { line: 121, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 51 }, 52: { name: "caption", count: 0, regions: { 0: { startLoc: { line: 121, col: 9 }, endLoc: { line: 121, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 52 }, 53: { name: "numberText", count: 0, regions: { 0: { startLoc: { line: 122, col: 9 }, endLoc: { line: 122, col: 19 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 53 }, 54: { name: "numberText", count: 0, regions: { 0: { startLoc: { line: 122, col: 9 }, endLoc: { line: 122, col: 27 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 54 }, 55: { name: "unitText", count: 0, regions: { 0: { startLoc: { line: 123, col: 9 }, endLoc: { line: 123, col: 17 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 55 }, 56: { name: "unitText", count: 0, regions: { 0: { startLoc: { line: 123, col: 9 }, endLoc: { line: 123, col: 25 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 56 }, 57: { name: "dateText", count: 0, regions: { 0: { startLoc: { line: 124, col: 9 }, endLoc: { line: 124, col: 17 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 57 }, 58: { name: "dateText", count: 0, regions: { 0: { startLoc: { line: 124, col: 9 }, endLoc: { line: 124, col: 25 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 58 }, 59: { name: "subText", count: 0, regions: { 0: { startLoc: { line: 125, col: 9 }, endLoc: { line: 125, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 59 }, 60: { name: "subText", count: 0, regions: { 0: { startLoc: { line: 125, col: 9 }, endLoc: { line: 125, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 60 }, 61: { name: "coverId", count: 0, regions: { 0: { startLoc: { line: 126, col: 9 }, endLoc: { line: 126, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 61 }, 62: { name: "coverId", count: 0, regions: { 0: { startLoc: { line: 126, col: 9 }, endLoc: { line: 126, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 62 }, 63: { name: "muted", count: 0, regions: { 0: { startLoc: { line: 127, col: 9 }, endLoc: { line: 127, col: 14 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 63 }, 64: { name: "muted", count: 0, regions: { 0: { startLoc: { line: 127, col: 9 }, endLoc: { line: 127, col: 23 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 64 }, 65: { name: "eventId", count: 0, regions: { 0: { startLoc: { line: 128, col: 9 }, endLoc: { line: 128, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 65 }, 66: { name: "eventId", count: 0, regions: { 0: { startLoc: { line: 128, col: 9 }, endLoc: { line: 128, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 66 }, 67: { name: "skinKind", count: 0, regions: { 0: { startLoc: { line: 129, col: 9 }, endLoc: { line: 129, col: 17 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 67 }, 68: { name: "skinKind", count: 0, regions: { 0: { startLoc: { line: 129, col: 9 }, endLoc: { line: 129, col: 25 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 68 }, 69: { name: "skinCoverId", count: 0, regions: { 0: { startLoc: { line: 130, col: 9 }, endLoc: { line: 130, col: 20 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 69 }, 70: { name: "skinCoverId", count: 0, regions: { 0: { startLoc: { line: 130, col: 9 }, endLoc: { line: 130, col: 28 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 70 }, 71: { name: "skinColorA", count: 0, regions: { 0: { startLoc: { line: 131, col: 9 }, endLoc: { line: 131, col: 19 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 71 }, 72: { name: "skinColorA", count: 0, regions: { 0: { startLoc: { line: 131, col: 9 }, endLoc: { line: 131, col: 27 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 72 }, 73: { name: "skinColorB", count: 0, regions: { 0: { startLoc: { line: 132, col: 9 }, endLoc: { line: 132, col: 19 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 73 }, 74: { name: "skinColorB", count: 0, regions: { 0: { startLoc: { line: 132, col: 9 }, endLoc: { line: 132, col: 27 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 74 }, 75: { name: "skinInk", count: 0, regions: { 0: { startLoc: { line: 133, col: 9 }, endLoc: { line: 133, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 75 }, 76: { name: "skinInk", count: 0, regions: { 0: { startLoc: { line: 133, col: 9 }, endLoc: { line: 133, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 76 }, 77: { name: "interactive", count: 0, regions: { 0: { startLoc: { line: 134, col: 9 }, endLoc: { line: 134, col: 20 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 77 }, 78: { name: "interactive", count: 0, regions: { 0: { startLoc: { line: 134, col: 9 }, endLoc: { line: 134, col: 29 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 78 }, 79: { name: "initialRender", count: 0, regions: { 0: { startLoc: { line: 136, col: 3 }, endLoc: { line: 204, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 79 }, 80: { name: "anonymous_19", count: 0, regions: { 0: { startLoc: { line: 137, col: 5 }, endLoc: { line: 203, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 80 }, 81: { name: "anonymous_20", count: 0, regions: { 0: { startLoc: { line: 201, col: 14 }, endLoc: { line: 203, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 202, col: 7 }, endLoc: { line: 203, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 81 }, 82: { name: "anonymous_21", count: 0, regions: { 0: { startLoc: { line: 138, col: 7 }, endLoc: { line: 152, col: 8 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 138, col: 38 }, endLoc: { line: 144, col: 8 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 144, col: 14 }, endLoc: { line: 152, col: 8 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 138, col: 11 }, endLoc: { line: 138, col: 36 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 82 }, 83: { name: "anonymous_22", count: 0, regions: { 0: { startLoc: { line: 139, col: 9 }, endLoc: { line: 142, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 83 }, 84: { name: "anonymous_23", count: 0, regions: { 0: { startLoc: { line: 139, col: 9 }, endLoc: { line: 142, col: 24 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 140, col: 20 }, endLoc: { line: 140, col: 77 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 140, col: 20 }, endLoc: { line: 140, col: 77 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 84 }, 85: { name: "anonymous_25", count: 0, regions: { 0: { startLoc: { line: 145, col: 9 }, endLoc: { line: 145, col: 15 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 85 }, 86: { name: "anonymous_26", count: 0, regions: { 0: { startLoc: { line: 145, col: 9 }, endLoc: { line: 151, col: 12 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 86 }, 87: { name: "anonymous_27", count: 0, regions: { 0: { startLoc: { line: 154, col: 7 }, endLoc: { line: 191, col: 45 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 87 }, 88: { name: "anonymous_28", count: 0, regions: { 0: { startLoc: { line: 155, col: 9 }, endLoc: { line: 161, col: 24 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 155, col: 14 }, endLoc: { line: 155, col: 96 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 88 }, 89: { name: "anonymous_29", count: 0, regions: { 0: { startLoc: { line: 162, col: 9 }, endLoc: { line: 179, col: 41 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 89 }, 90: { name: "anonymous_30", count: 0, regions: { 0: { startLoc: { line: 163, col: 11 }, endLoc: { line: 169, col: 28 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 90 }, 91: { name: "anonymous_31", count: 0, regions: { 0: { startLoc: { line: 170, col: 11 }, endLoc: { line: 177, col: 12 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 170, col: 37 }, endLoc: { line: 177, col: 12 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 170, col: 15 }, endLoc: { line: 170, col: 35 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 91 }, 92: { name: "anonymous_32", count: 0, regions: { 0: { startLoc: { line: 171, col: 13 }, endLoc: { line: 171, col: 17 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 92 }, 93: { name: "anonymous_33", count: 0, regions: { 0: { startLoc: { line: 171, col: 13 }, endLoc: { line: 176, col: 36 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 93 }, 94: { name: "anonymous_35", count: 0, regions: { 0: { startLoc: { line: 180, col: 9 }, endLoc: { line: 185, col: 24 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 180, col: 14 }, endLoc: { line: 180, col: 64 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 94 }, 95: { name: "anonymous_36", count: 0, regions: { 0: { startLoc: { line: 194, col: 10 }, endLoc: { line: 195, col: 37 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 95 }, 96: { name: "anonymous_37", count: 0, regions: { 0: { startLoc: { line: 193, col: 7 }, endLoc: { line: 193, col: 86 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 96 }, 97: { name: "setInitiallyProvidedValue", count: 0, regions: { 0: { startLoc: { line: 212, col: 28 }, endLoc: { line: 234, col: 36 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 97 }, 98: { name: "updateStateVars", count: 0, regions: { 0: { startLoc: { line: 212, col: 9 }, endLoc: { line: 234, col: 20 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 98 }, 99: { name: "hasData", count: 0, regions: { 0: { startLoc: { line: 212, col: 9 }, endLoc: { line: 212, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 99 }, 100: { name: "hasData", count: 0, regions: { 0: { startLoc: { line: 212, col: 9 }, endLoc: { line: 212, col: 25 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 100 }, 101: { name: "title", count: 0, regions: { 0: { startLoc: { line: 213, col: 9 }, endLoc: { line: 213, col: 14 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 101 }, 102: { name: "title", count: 0, regions: { 0: { startLoc: { line: 213, col: 9 }, endLoc: { line: 213, col: 22 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 102 }, 103: { name: "caption", count: 0, regions: { 0: { startLoc: { line: 214, col: 9 }, endLoc: { line: 214, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 103 }, 104: { name: "caption", count: 0, regions: { 0: { startLoc: { line: 214, col: 9 }, endLoc: { line: 214, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 104 }, 105: { name: "numberText", count: 0, regions: { 0: { startLoc: { line: 215, col: 9 }, endLoc: { line: 215, col: 19 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 105 }, 106: { name: "numberText", count: 0, regions: { 0: { startLoc: { line: 215, col: 9 }, endLoc: { line: 215, col: 27 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 106 }, 107: { name: "unitText", count: 0, regions: { 0: { startLoc: { line: 216, col: 9 }, endLoc: { line: 216, col: 17 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 107 }, 108: { name: "unitText", count: 0, regions: { 0: { startLoc: { line: 216, col: 9 }, endLoc: { line: 216, col: 25 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 108 }, 109: { name: "dateText", count: 0, regions: { 0: { startLoc: { line: 217, col: 9 }, endLoc: { line: 217, col: 17 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 109 }, 110: { name: "dateText", count: 0, regions: { 0: { startLoc: { line: 217, col: 9 }, endLoc: { line: 217, col: 25 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 110 }, 111: { name: "subText", count: 0, regions: { 0: { startLoc: { line: 218, col: 9 }, endLoc: { line: 218, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 111 }, 112: { name: "subText", count: 0, regions: { 0: { startLoc: { line: 218, col: 9 }, endLoc: { line: 218, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 112 }, 113: { name: "coverId", count: 0, regions: { 0: { startLoc: { line: 219, col: 9 }, endLoc: { line: 219, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 113 }, 114: { name: "coverId", count: 0, regions: { 0: { startLoc: { line: 219, col: 9 }, endLoc: { line: 219, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 114 }, 115: { name: "muted", count: 0, regions: { 0: { startLoc: { line: 220, col: 9 }, endLoc: { line: 220, col: 14 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 115 }, 116: { name: "muted", count: 0, regions: { 0: { startLoc: { line: 220, col: 9 }, endLoc: { line: 220, col: 23 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 116 }, 117: { name: "eventId", count: 0, regions: { 0: { startLoc: { line: 221, col: 9 }, endLoc: { line: 221, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 117 }, 118: { name: "eventId", count: 0, regions: { 0: { startLoc: { line: 221, col: 9 }, endLoc: { line: 221, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 118 }, 119: { name: "hasSecond", count: 0, regions: { 0: { startLoc: { line: 222, col: 9 }, endLoc: { line: 222, col: 18 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 119 }, 120: { name: "hasSecond", count: 0, regions: { 0: { startLoc: { line: 222, col: 9 }, endLoc: { line: 222, col: 27 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 120 }, 121: { name: "title2", count: 0, regions: { 0: { startLoc: { line: 223, col: 9 }, endLoc: { line: 223, col: 15 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 121 }, 122: { name: "title2", count: 0, regions: { 0: { startLoc: { line: 223, col: 9 }, endLoc: { line: 223, col: 23 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 122 }, 123: { name: "number2", count: 0, regions: { 0: { startLoc: { line: 224, col: 9 }, endLoc: { line: 224, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 123 }, 124: { name: "number2", count: 0, regions: { 0: { startLoc: { line: 224, col: 9 }, endLoc: { line: 224, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 124 }, 125: { name: "date2", count: 0, regions: { 0: { startLoc: { line: 225, col: 9 }, endLoc: { line: 225, col: 14 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 125 }, 126: { name: "date2", count: 0, regions: { 0: { startLoc: { line: 225, col: 9 }, endLoc: { line: 225, col: 22 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 126 }, 127: { name: "sub2", count: 0, regions: { 0: { startLoc: { line: 226, col: 9 }, endLoc: { line: 226, col: 13 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 127 }, 128: { name: "sub2", count: 0, regions: { 0: { startLoc: { line: 226, col: 9 }, endLoc: { line: 226, col: 21 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 128 }, 129: { name: "eventId2", count: 0, regions: { 0: { startLoc: { line: 227, col: 9 }, endLoc: { line: 227, col: 17 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 129 }, 130: { name: "eventId2", count: 0, regions: { 0: { startLoc: { line: 227, col: 9 }, endLoc: { line: 227, col: 25 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 130 }, 131: { name: "muted2", count: 0, regions: { 0: { startLoc: { line: 228, col: 9 }, endLoc: { line: 228, col: 15 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 131 }, 132: { name: "muted2", count: 0, regions: { 0: { startLoc: { line: 228, col: 9 }, endLoc: { line: 228, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 132 }, 133: { name: "skinKind", count: 0, regions: { 0: { startLoc: { line: 229, col: 9 }, endLoc: { line: 229, col: 17 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 133 }, 134: { name: "skinKind", count: 0, regions: { 0: { startLoc: { line: 229, col: 9 }, endLoc: { line: 229, col: 25 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 134 }, 135: { name: "skinCoverId", count: 0, regions: { 0: { startLoc: { line: 230, col: 9 }, endLoc: { line: 230, col: 20 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 135 }, 136: { name: "skinCoverId", count: 0, regions: { 0: { startLoc: { line: 230, col: 9 }, endLoc: { line: 230, col: 28 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 136 }, 137: { name: "skinColorA", count: 0, regions: { 0: { startLoc: { line: 231, col: 9 }, endLoc: { line: 231, col: 19 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 137 }, 138: { name: "skinColorA", count: 0, regions: { 0: { startLoc: { line: 231, col: 9 }, endLoc: { line: 231, col: 27 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 138 }, 139: { name: "skinColorB", count: 0, regions: { 0: { startLoc: { line: 232, col: 9 }, endLoc: { line: 232, col: 19 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 139 }, 140: { name: "skinColorB", count: 0, regions: { 0: { startLoc: { line: 232, col: 9 }, endLoc: { line: 232, col: 27 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 140 }, 141: { name: "skinInk", count: 0, regions: { 0: { startLoc: { line: 233, col: 9 }, endLoc: { line: 233, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 141 }, 142: { name: "skinInk", count: 0, regions: { 0: { startLoc: { line: 233, col: 9 }, endLoc: { line: 233, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 142 }, 143: { name: "interactive", count: 0, regions: { 0: { startLoc: { line: 234, col: 9 }, endLoc: { line: 234, col: 20 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 143 }, 144: { name: "interactive", count: 0, regions: { 0: { startLoc: { line: 234, col: 9 }, endLoc: { line: 234, col: 29 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 144 }, 145: { name: "eventBlock", count: 0, regions: { 0: { startLoc: { line: 236, col: 3 }, endLoc: { line: 287, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 145 }, 146: { name: "anonymous_39", count: 0, regions: { 0: { startLoc: { line: 238, col: 5 }, endLoc: { line: 286, col: 19 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 146 }, 147: { name: "anonymous_40", count: 0, regions: { 0: { startLoc: { line: 239, col: 7 }, endLoc: { line: 277, col: 45 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 147 }, 148: { name: "anonymous_41", count: 0, regions: { 0: { startLoc: { line: 240, col: 9 }, endLoc: { line: 247, col: 56 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 247, col: 29 }, endLoc: { line: 247, col: 54 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 148 }, 149: { name: "anonymous_42", count: 0, regions: { 0: { startLoc: { line: 248, col: 9 }, endLoc: { line: 266, col: 41 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 149 }, 150: { name: "anonymous_43", count: 0, regions: { 0: { startLoc: { line: 249, col: 11 }, endLoc: { line: 256, col: 28 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 150 }, 151: { name: "anonymous_44", count: 0, regions: { 0: { startLoc: { line: 257, col: 11 }, endLoc: { line: 264, col: 12 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 257, col: 32 }, endLoc: { line: 264, col: 12 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 257, col: 15 }, endLoc: { line: 257, col: 30 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 151 }, 152: { name: "anonymous_45", count: 0, regions: { 0: { startLoc: { line: 258, col: 13 }, endLoc: { line: 258, col: 17 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 152 }, 153: { name: "anonymous_46", count: 0, regions: { 0: { startLoc: { line: 258, col: 13 }, endLoc: { line: 263, col: 36 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 153 }, 154: { name: "anonymous_48", count: 0, regions: { 0: { startLoc: { line: 267, col: 9 }, endLoc: { line: 272, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 154 }, 155: { name: "anonymous_49", count: 0, regions: { 0: { startLoc: { line: 279, col: 7 }, endLoc: { line: 283, col: 8 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 279, col: 29 }, endLoc: { line: 283, col: 8 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 279, col: 11 }, endLoc: { line: 279, col: 27 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 155 }, 156: { name: "anonymous_50", count: 0, regions: { 0: { startLoc: { line: 281, col: 12 }, endLoc: { line: 280, col: 84 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 156 }, 157: { name: "anonymous_51", count: 0, regions: { 0: { startLoc: { line: 281, col: 12 }, endLoc: { line: 282, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 157 }, 158: { name: "anonymous_52", count: 0, regions: { 0: { startLoc: { line: 280, col: 9 }, endLoc: { line: 280, col: 84 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 158 }, 159: { name: "initialRender", count: 0, regions: { 0: { startLoc: { line: 289, col: 3 }, endLoc: { line: 344, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 309, col: 27 }, endLoc: { line: 309, col: 109 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 159 }, 160: { name: "anonymous_55", count: 0, regions: { 0: { startLoc: { line: 290, col: 5 }, endLoc: { line: 343, col: 15 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 160 }, 161: { name: "anonymous_56", count: 0, regions: { 0: { startLoc: { line: 291, col: 7 }, endLoc: { line: 305, col: 8 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 291, col: 38 }, endLoc: { line: 297, col: 8 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 297, col: 14 }, endLoc: { line: 305, col: 8 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 291, col: 11 }, endLoc: { line: 291, col: 36 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 161 }, 162: { name: "anonymous_57", count: 0, regions: { 0: { startLoc: { line: 292, col: 9 }, endLoc: { line: 295, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 162 }, 163: { name: "anonymous_58", count: 0, regions: { 0: { startLoc: { line: 292, col: 9 }, endLoc: { line: 295, col: 24 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 293, col: 20 }, endLoc: { line: 293, col: 77 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 293, col: 20 }, endLoc: { line: 293, col: 77 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 163 }, 164: { name: "anonymous_60", count: 0, regions: { 0: { startLoc: { line: 298, col: 9 }, endLoc: { line: 298, col: 15 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 164 }, 165: { name: "anonymous_61", count: 0, regions: { 0: { startLoc: { line: 298, col: 9 }, endLoc: { line: 304, col: 12 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 165 }, 166: { name: "anonymous_62", count: 0, regions: { 0: { startLoc: { line: 307, col: 7 }, endLoc: { line: 338, col: 21 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 166 }, 167: { name: "anonymous_63", count: 0, regions: { 0: { startLoc: { line: 308, col: 9 }, endLoc: { line: 317, col: 10 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 167 }, 168: { name: "anonymous_64", count: 0, regions: { 0: { startLoc: { line: 315, col: 18 }, endLoc: { line: 317, col: 10 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 316, col: 11 }, endLoc: { line: 317, col: 10 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 168 }, 169: { name: "anonymous_65", count: 0, regions: { 0: { startLoc: { line: 319, col: 9 }, endLoc: { line: 335, col: 10 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 319, col: 29 }, endLoc: { line: 335, col: 10 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 319, col: 13 }, endLoc: { line: 319, col: 27 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 169 }, 170: { name: "anonymous_66", count: 0, regions: { 0: { startLoc: { line: 320, col: 11 }, endLoc: { line: 326, col: 17 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 170 }, 171: { name: "anonymous_67", count: 0, regions: { 0: { startLoc: { line: 320, col: 11 }, endLoc: { line: 324, col: 42 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 323, col: 20 }, endLoc: { line: 323, col: 74 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 171 }, 172: { name: "anonymous_68", count: 0, regions: { 0: { startLoc: { line: 326, col: 11 }, endLoc: { line: 334, col: 12 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 172 }, 173: { name: "anonymous_69", count: 0, regions: { 0: { startLoc: { line: 332, col: 20 }, endLoc: { line: 334, col: 12 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 333, col: 13 }, endLoc: { line: 334, col: 12 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 173 } }, exeLine: { 0: 1, 1: 2, 2: 10, 3: 11, 4: 12, 5: 14, 6: 15, 7: 16, 8: 17, 9: 18, 10: 19, 11: 24, 12: 25, 13: 26, 14: 28, 15: 29, 16: 30, 17: 31, 18: 38, 19: 39, 20: 40, 21: 41, 22: 42, 23: 43, 24: 44, 25: 45, 26: 46, 27: 48, 28: 49, 29: 50, 30: 51, 31: 52, 32: 53, 33: 55, 34: 56, 35: 57, 36: 58, 37: 59, 38: 60, 39: 61, 40: 62, 41: 63, 42: 64, 43: 65, 44: 66, 45: 67, 46: 68, 47: 69, 48: 70, 49: 71, 50: 72, 51: 73, 52: 74, 53: 78, 54: 79, 55: 80, 56: 81, 57: 82, 58: 83, 59: 84, 60: 85, 61: 92, 62: 93, 63: 94, 64: 95, 65: 97, 66: 98, 67: 99, 68: 100, 69: 101, 70: 102, 71: 103, 72: 105, 73: 106, 74: 107, 75: 108, 76: 109, 77: 110, 78: 111, 79: 118, 80: 119, 81: 120, 82: 121, 83: 122, 84: 123, 85: 124, 86: 125, 87: 126, 88: 127, 89: 128, 90: 129, 91: 130, 92: 131, 93: 132, 94: 133, 95: 134, 96: 136, 97: 137, 98: 138, 99: 139, 100: 140, 101: 141, 102: 142, 103: 144, 104: 145, 105: 146, 106: 147, 107: 148, 108: 149, 109: 150, 110: 154, 111: 155, 112: 156, 113: 157, 114: 158, 115: 159, 116: 160, 117: 161, 118: 162, 119: 163, 120: 164, 121: 165, 122: 166, 123: 167, 124: 168, 125: 169, 126: 170, 127: 171, 128: 172, 129: 173, 130: 174, 131: 175, 132: 176, 133: 179, 134: 180, 135: 181, 136: 182, 137: 183, 138: 184, 139: 185, 140: 187, 141: 188, 142: 189, 143: 190, 144: 191, 145: 193, 146: 194, 147: 195, 148: 197, 149: 198, 150: 199, 151: 200, 152: 201, 153: 202, 154: 211, 155: 212, 156: 213, 157: 214, 158: 215, 159: 216, 160: 217, 161: 218, 162: 219, 163: 220, 164: 221, 165: 222, 166: 223, 167: 224, 168: 225, 169: 226, 170: 227, 171: 228, 172: 229, 173: 230, 174: 231, 175: 232, 176: 233, 177: 234, 178: 237, 179: 238, 180: 239, 181: 240, 182: 241, 183: 242, 184: 243, 185: 244, 186: 245, 187: 246, 188: 247, 189: 248, 190: 249, 191: 250, 192: 251, 193: 252, 194: 253, 195: 254, 196: 255, 197: 256, 198: 257, 199: 258, 200: 259, 201: 260, 202: 261, 203: 262, 204: 263, 205: 266, 206: 267, 207: 268, 208: 269, 209: 270, 210: 271, 211: 272, 212: 274, 213: 275, 214: 276, 215: 277, 216: 279, 217: 280, 218: 281, 219: 282, 220: 285, 221: 286, 222: 289, 223: 290, 224: 291, 225: 292, 226: 293, 227: 294, 228: 295, 229: 297, 230: 298, 231: 299, 232: 300, 233: 301, 234: 302, 235: 303, 236: 307, 237: 308, 238: 309, 239: 310, 240: 312, 241: 313, 242: 314, 243: 315, 244: 316, 245: 319, 246: 320, 247: 321, 248: 322, 249: 323, 250: 324, 251: 326, 252: 327, 253: 329, 254: 330, 255: 331, 256: 332, 257: 333, 258: 337, 259: 338, 260: 340, 261: 341, 262: 342, 263: 343 } });
if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface CardFace4x2_Params {
    hasData?: boolean;
    title?: string;
    caption?: string;
    numberText?: string;
    unitText?: string;
    dateText?: string;
    subText?: string;
    coverId?: string;
    muted?: boolean;
    eventId?: string;
    hasSecond?: boolean;
    title2?: string;
    number2?: string;
    date2?: string;
    sub2?: string;
    eventId2?: string;
    muted2?: boolean;
    skinKind?: string;
    skinCoverId?: string;
    skinColorA?: string;
    skinColorB?: string;
    skinInk?: string;
    interactive?: boolean;
}
interface CardFace2x2_Params {
    hasData?: boolean;
    title?: string;
    caption?: string;
    numberText?: string;
    unitText?: string;
    dateText?: string;
    subText?: string;
    coverId?: string;
    muted?: boolean;
    eventId?: string;
    skinKind?: string;
    skinCoverId?: string;
    skinColorA?: string;
    skinColorB?: string;
    skinInk?: string;
    interactive?: boolean;
}
interface CardSwitchButton_Params {
    ink?: string;
    op?: string;
    interactive?: boolean;
}
interface CardFace1x2_Params {
    hasData?: boolean;
    title?: string;
    numberText?: string;
    unitText?: string;
    emoji?: string;
    accentHex?: string;
    eventId?: string;
    interactive?: boolean;
}
import { CoverSurface } from "@normalized:N&&&entry/src/main/ets/components/CoverSurface&";
import { Layout } from "@normalized:N&&&entry/src/main/ets/common/Layout&";
/**
 * 桌面卡片的三种外观。写成 V1 自定义组件，页面里只做两件事：
 * 把 FormBindingData 注入的 @LocalStorageProp 逐个传进来，以及把点击交还给 postCardAction。
 * App 内的「加到桌面」引导页和卡片编辑页也直接复用这三个组件做实时预览（interactive=false）。
 */
function openEvent(component: Object, eventId: string, interactive: boolean): void {
    bjccovmwzt989e.instrumentFunction(0);
    if (!interactive) {
        bjccovmwzt989e.instrumentBranch(0, 0, true);
        bjccovmwzt989e.instrumentRegion(0, 1);
        return;
    }
    else {
        bjccovmwzt989e.instrumentBranch(0, 0, false);
    }
    bjccovmwzt989e.instrumentRegion(0, 2);
    postCardAction(component, {
        action: 'router',
        abilityName: 'EntryAbility',
        params: {
            menuCode: 'event',
            eventId: eventId
        }
    });
}
function sendEvent(component: Object, op: string, interactive: boolean): void {
    bjccovmwzt989e.instrumentFunction(1);
    if (!interactive) {
        bjccovmwzt989e.instrumentBranch(1, 0, true);
        bjccovmwzt989e.instrumentRegion(1, 1);
        return;
    }
    else {
        bjccovmwzt989e.instrumentBranch(1, 0, false);
    }
    bjccovmwzt989e.instrumentRegion(1, 2);
    postCardAction(component, {
        action: 'message',
        params: {
            op: op
        }
    });
}
export class CardFace1x2 extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__hasData = new SynchedPropertySimpleOneWayPU(params.hasData, this, "hasData");
        this.__title = new SynchedPropertySimpleOneWayPU(params.title, this, "title");
        this.__numberText = new SynchedPropertySimpleOneWayPU(params.numberText, this, "numberText");
        this.__unitText = new SynchedPropertySimpleOneWayPU(params.unitText, this, "unitText");
        this.__emoji = new SynchedPropertySimpleOneWayPU(params.emoji, this, "emoji");
        this.__accentHex = new SynchedPropertySimpleOneWayPU(params.accentHex, this, "accentHex");
        this.__eventId = new SynchedPropertySimpleOneWayPU(params.eventId, this, "eventId");
        this.__interactive = new SynchedPropertySimpleOneWayPU(params.interactive, this, "interactive");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: CardFace1x2_Params) {
        bjccovmwzt989e.instrumentFunction(2);
        if (params.hasData === undefined) {
            this.__hasData.set(false);
        }
        else {
        }
        if (params.title === undefined) {
            this.__title.set('');
        }
        else {
        }
        if (params.numberText === undefined) {
            this.__numberText.set('');
        }
        else {
        }
        if (params.unitText === undefined) {
            this.__unitText.set('');
        }
        else {
        }
        if (params.emoji === undefined) {
            this.__emoji.set('');
        }
        else {
        }
        if (params.accentHex === undefined) {
            this.__accentHex.set('#4361EE');
        }
        else {
        }
        if (params.eventId === undefined) {
            this.__eventId.set('');
        }
        else {
        }
        if (params.interactive === undefined) {
            this.__interactive.set(true);
        }
        else {
        }
    }
    updateStateVars(params: CardFace1x2_Params) {
        bjccovmwzt989e.instrumentFunction(3);
        this.__hasData.reset(params.hasData);
        this.__title.reset(params.title);
        this.__numberText.reset(params.numberText);
        this.__unitText.reset(params.unitText);
        this.__emoji.reset(params.emoji);
        this.__accentHex.reset(params.accentHex);
        this.__eventId.reset(params.eventId);
        this.__interactive.reset(params.interactive);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__hasData.purgeDependencyOnElmtId(rmElmtId);
        this.__title.purgeDependencyOnElmtId(rmElmtId);
        this.__numberText.purgeDependencyOnElmtId(rmElmtId);
        this.__unitText.purgeDependencyOnElmtId(rmElmtId);
        this.__emoji.purgeDependencyOnElmtId(rmElmtId);
        this.__accentHex.purgeDependencyOnElmtId(rmElmtId);
        this.__eventId.purgeDependencyOnElmtId(rmElmtId);
        this.__interactive.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__hasData.aboutToBeDeleted();
        this.__title.aboutToBeDeleted();
        this.__numberText.aboutToBeDeleted();
        this.__unitText.aboutToBeDeleted();
        this.__emoji.aboutToBeDeleted();
        this.__accentHex.aboutToBeDeleted();
        this.__eventId.aboutToBeDeleted();
        this.__interactive.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __hasData: SynchedPropertySimpleOneWayPU<boolean>;
    get hasData() {
        bjccovmwzt989e.instrumentFunction(4);
        return this.__hasData.get();
    }
    set hasData(newValue: boolean) {
        bjccovmwzt989e.instrumentFunction(5);
        this.__hasData.set(newValue);
    }
    private __title: SynchedPropertySimpleOneWayPU<string>;
    get title() {
        bjccovmwzt989e.instrumentFunction(6);
        return this.__title.get();
    }
    set title(newValue: string) {
        bjccovmwzt989e.instrumentFunction(7);
        this.__title.set(newValue);
    }
    private __numberText: SynchedPropertySimpleOneWayPU<string>;
    get numberText() {
        bjccovmwzt989e.instrumentFunction(8);
        return this.__numberText.get();
    }
    set numberText(newValue: string) {
        bjccovmwzt989e.instrumentFunction(9);
        this.__numberText.set(newValue);
    }
    private __unitText: SynchedPropertySimpleOneWayPU<string>;
    get unitText() {
        bjccovmwzt989e.instrumentFunction(10);
        return this.__unitText.get();
    }
    set unitText(newValue: string) {
        bjccovmwzt989e.instrumentFunction(11);
        this.__unitText.set(newValue);
    }
    private __emoji: SynchedPropertySimpleOneWayPU<string>;
    get emoji() {
        bjccovmwzt989e.instrumentFunction(12);
        return this.__emoji.get();
    }
    set emoji(newValue: string) {
        bjccovmwzt989e.instrumentFunction(13);
        this.__emoji.set(newValue);
    }
    private __accentHex: SynchedPropertySimpleOneWayPU<string>;
    get accentHex() {
        bjccovmwzt989e.instrumentFunction(14);
        return this.__accentHex.get();
    }
    set accentHex(newValue: string) {
        bjccovmwzt989e.instrumentFunction(15);
        this.__accentHex.set(newValue);
    }
    private __eventId: SynchedPropertySimpleOneWayPU<string>;
    get eventId() {
        bjccovmwzt989e.instrumentFunction(16);
        return this.__eventId.get();
    }
    set eventId(newValue: string) {
        bjccovmwzt989e.instrumentFunction(17);
        this.__eventId.set(newValue);
    }
    private __interactive: SynchedPropertySimpleOneWayPU<boolean>;
    get interactive() {
        bjccovmwzt989e.instrumentFunction(18);
        return this.__interactive.get();
    }
    set interactive(newValue: boolean) {
        bjccovmwzt989e.instrumentFunction(19);
        this.__interactive.set(newValue);
    }
    initialRender() {
        bjccovmwzt989e.instrumentFunction(20);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(21);
            Row.create({ space: 8 });
            Row.width('100%');
            Row.height('100%');
            Row.padding({ left: 12, right: 12 });
            Row.alignItems(VerticalAlign.Center);
            Row.backgroundColor({ "id": 16777246, "type": 10001, params: [], "bundleName": "tech.zhongbei.momentcountdown", "moduleName": "entry" });
            Row.borderRadius(16);
            Row.onClick(() => {
                bjccovmwzt989e.instrumentFunction(22);
                bjccovmwzt989e.instrumentRegion(22, 1);
                openEvent(this, this.eventId, this.interactive);
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(23);
            If.create();
            if (this.emoji !== '' && this.hasData) {
                bjccovmwzt989e.instrumentBranch(23, 0, true);
                bjccovmwzt989e.instrumentRegion(23, 1);
                this.ifElseBranchUpdateFunction(0, () => {
                    bjccovmwzt989e.instrumentFunction(24);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        bjccovmwzt989e.instrumentFunction(25);
                        Text.create(this.emoji);
                        Text.fontSize(16);
                        Text.maxLines(1);
                    }, Text);
                    Text.pop();
                });
            }
            else {
                bjccovmwzt989e.instrumentBranch(23, 0, false);
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(26);
            Text.create(this.hasData ? (bjccovmwzt989e.instrumentBranch(26, 0, true), this.title) : (bjccovmwzt989e.instrumentBranch(26, 0, false), '还没有日子'));
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor({ "id": 16777247, "type": 10001, params: [], "bundleName": "tech.zhongbei.momentcountdown", "moduleName": "entry" });
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(27);
            If.create();
            if (this.hasData) {
                bjccovmwzt989e.instrumentBranch(27, 0, true);
                bjccovmwzt989e.instrumentRegion(27, 1);
                this.ifElseBranchUpdateFunction(0, () => {
                    bjccovmwzt989e.instrumentFunction(28);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        bjccovmwzt989e.instrumentFunction(29);
                        Text.create(this.numberText);
                        Text.fontSize(24);
                        Text.fontWeight(900);
                        Text.fontColor(this.accentHex);
                        Text.maxLines(1);
                        Text.minFontSize(16);
                        Text.maxFontSize(24);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        bjccovmwzt989e.instrumentFunction(30);
                        If.create();
                        if (this.unitText !== '') {
                            bjccovmwzt989e.instrumentBranch(30, 0, true);
                            bjccovmwzt989e.instrumentRegion(30, 1);
                            this.ifElseBranchUpdateFunction(0, () => {
                                bjccovmwzt989e.instrumentFunction(31);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    bjccovmwzt989e.instrumentFunction(32);
                                    Text.create(this.unitText);
                                    Text.fontSize(12);
                                    Text.fontColor({ "id": 16777248, "type": 10001, params: [], "bundleName": "tech.zhongbei.momentcountdown", "moduleName": "entry" });
                                    Text.maxLines(1);
                                }, Text);
                                Text.pop();
                            });
                        }
                        else {
                            bjccovmwzt989e.instrumentBranch(30, 0, false);
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                });
            }
            else {
                bjccovmwzt989e.instrumentBranch(27, 0, false);
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Row.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
    }
}
export class CardSwitchButton extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__ink = new SynchedPropertySimpleOneWayPU(params.ink, this, "ink");
        this.__op = new SynchedPropertySimpleOneWayPU(params.op, this, "op");
        this.__interactive = new SynchedPropertySimpleOneWayPU(params.interactive, this, "interactive");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: CardSwitchButton_Params) {
        bjccovmwzt989e.instrumentFunction(33);
        if (params.ink === undefined) {
            this.__ink.set('#FFFFFF');
        }
        else {
        }
        if (params.op === undefined) {
            this.__op.set('next');
        }
        else {
        }
        if (params.interactive === undefined) {
            this.__interactive.set(true);
        }
        else {
        }
    }
    updateStateVars(params: CardSwitchButton_Params) {
        bjccovmwzt989e.instrumentFunction(34);
        this.__ink.reset(params.ink);
        this.__op.reset(params.op);
        this.__interactive.reset(params.interactive);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__ink.purgeDependencyOnElmtId(rmElmtId);
        this.__op.purgeDependencyOnElmtId(rmElmtId);
        this.__interactive.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__ink.aboutToBeDeleted();
        this.__op.aboutToBeDeleted();
        this.__interactive.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __ink: SynchedPropertySimpleOneWayPU<string>;
    get ink() {
        bjccovmwzt989e.instrumentFunction(35);
        return this.__ink.get();
    }
    set ink(newValue: string) {
        bjccovmwzt989e.instrumentFunction(36);
        this.__ink.set(newValue);
    }
    private __op: SynchedPropertySimpleOneWayPU<string>;
    get op() {
        bjccovmwzt989e.instrumentFunction(37);
        return this.__op.get();
    }
    set op(newValue: string) {
        bjccovmwzt989e.instrumentFunction(38);
        this.__op.set(newValue);
    }
    private __interactive: SynchedPropertySimpleOneWayPU<boolean>;
    get interactive() {
        bjccovmwzt989e.instrumentFunction(39);
        return this.__interactive.get();
    }
    set interactive(newValue: boolean) {
        bjccovmwzt989e.instrumentFunction(40);
        this.__interactive.set(newValue);
    }
    initialRender() {
        bjccovmwzt989e.instrumentFunction(41);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(42);
            Row.create();
            Row.width(28);
            Row.height(28);
            Row.borderRadius(12);
            Row.justifyContent(FlexAlign.Center);
            Row.backgroundColor(this.ink === '#3A2A1E' ? (bjccovmwzt989e.instrumentBranch(42, 0, true), '#14000000') : (bjccovmwzt989e.instrumentBranch(42, 0, false), '#2EFFFFFF'));
            Row.onClick(() => {
                bjccovmwzt989e.instrumentFunction(43);
                bjccovmwzt989e.instrumentRegion(43, 1);
                sendEvent(this, this.op, this.interactive);
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(44);
            Image.create({ "id": 16777273, "type": 20000, params: [], "bundleName": "tech.zhongbei.momentcountdown", "moduleName": "entry" });
            Image.width(14);
            Image.height(14);
            Image.fillColor(this.ink);
            Image.draggable(false);
        }, Image);
        Row.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
    }
}
export class CardFace2x2 extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__hasData = new SynchedPropertySimpleOneWayPU(params.hasData, this, "hasData");
        this.__title = new SynchedPropertySimpleOneWayPU(params.title, this, "title");
        this.__caption = new SynchedPropertySimpleOneWayPU(params.caption, this, "caption");
        this.__numberText = new SynchedPropertySimpleOneWayPU(params.numberText, this, "numberText");
        this.__unitText = new SynchedPropertySimpleOneWayPU(params.unitText, this, "unitText");
        this.__dateText = new SynchedPropertySimpleOneWayPU(params.dateText, this, "dateText");
        this.__subText = new SynchedPropertySimpleOneWayPU(params.subText, this, "subText");
        this.__coverId = new SynchedPropertySimpleOneWayPU(params.coverId, this, "coverId");
        this.__muted = new SynchedPropertySimpleOneWayPU(params.muted, this, "muted");
        this.__eventId = new SynchedPropertySimpleOneWayPU(params.eventId, this, "eventId");
        this.__skinKind = new SynchedPropertySimpleOneWayPU(params.skinKind, this, "skinKind");
        this.__skinCoverId = new SynchedPropertySimpleOneWayPU(params.skinCoverId, this, "skinCoverId");
        this.__skinColorA = new SynchedPropertySimpleOneWayPU(params.skinColorA, this, "skinColorA");
        this.__skinColorB = new SynchedPropertySimpleOneWayPU(params.skinColorB, this, "skinColorB");
        this.__skinInk = new SynchedPropertySimpleOneWayPU(params.skinInk, this, "skinInk");
        this.__interactive = new SynchedPropertySimpleOneWayPU(params.interactive, this, "interactive");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: CardFace2x2_Params) {
        bjccovmwzt989e.instrumentFunction(45);
        if (params.hasData === undefined) {
            this.__hasData.set(false);
        }
        else {
        }
        if (params.title === undefined) {
            this.__title.set('');
        }
        else {
        }
        if (params.caption === undefined) {
            this.__caption.set('');
        }
        else {
        }
        if (params.numberText === undefined) {
            this.__numberText.set('');
        }
        else {
        }
        if (params.unitText === undefined) {
            this.__unitText.set('');
        }
        else {
        }
        if (params.dateText === undefined) {
            this.__dateText.set('');
        }
        else {
        }
        if (params.subText === undefined) {
            this.__subText.set('');
        }
        else {
        }
        if (params.coverId === undefined) {
            this.__coverId.set('b_exam_night');
        }
        else {
        }
        if (params.muted === undefined) {
            this.__muted.set(false);
        }
        else {
        }
        if (params.eventId === undefined) {
            this.__eventId.set('');
        }
        else {
        }
        if (params.skinKind === undefined) {
            this.__skinKind.set('cover');
        }
        else {
        }
        if (params.skinCoverId === undefined) {
            this.__skinCoverId.set('');
        }
        else {
        }
        if (params.skinColorA === undefined) {
            this.__skinColorA.set('#FFFFFF');
        }
        else {
        }
        if (params.skinColorB === undefined) {
            this.__skinColorB.set('#FFFFFF');
        }
        else {
        }
        if (params.skinInk === undefined) {
            this.__skinInk.set('#FFFFFF');
        }
        else {
        }
        if (params.interactive === undefined) {
            this.__interactive.set(true);
        }
        else {
        }
    }
    updateStateVars(params: CardFace2x2_Params) {
        bjccovmwzt989e.instrumentFunction(46);
        this.__hasData.reset(params.hasData);
        this.__title.reset(params.title);
        this.__caption.reset(params.caption);
        this.__numberText.reset(params.numberText);
        this.__unitText.reset(params.unitText);
        this.__dateText.reset(params.dateText);
        this.__subText.reset(params.subText);
        this.__coverId.reset(params.coverId);
        this.__muted.reset(params.muted);
        this.__eventId.reset(params.eventId);
        this.__skinKind.reset(params.skinKind);
        this.__skinCoverId.reset(params.skinCoverId);
        this.__skinColorA.reset(params.skinColorA);
        this.__skinColorB.reset(params.skinColorB);
        this.__skinInk.reset(params.skinInk);
        this.__interactive.reset(params.interactive);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__hasData.purgeDependencyOnElmtId(rmElmtId);
        this.__title.purgeDependencyOnElmtId(rmElmtId);
        this.__caption.purgeDependencyOnElmtId(rmElmtId);
        this.__numberText.purgeDependencyOnElmtId(rmElmtId);
        this.__unitText.purgeDependencyOnElmtId(rmElmtId);
        this.__dateText.purgeDependencyOnElmtId(rmElmtId);
        this.__subText.purgeDependencyOnElmtId(rmElmtId);
        this.__coverId.purgeDependencyOnElmtId(rmElmtId);
        this.__muted.purgeDependencyOnElmtId(rmElmtId);
        this.__eventId.purgeDependencyOnElmtId(rmElmtId);
        this.__skinKind.purgeDependencyOnElmtId(rmElmtId);
        this.__skinCoverId.purgeDependencyOnElmtId(rmElmtId);
        this.__skinColorA.purgeDependencyOnElmtId(rmElmtId);
        this.__skinColorB.purgeDependencyOnElmtId(rmElmtId);
        this.__skinInk.purgeDependencyOnElmtId(rmElmtId);
        this.__interactive.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__hasData.aboutToBeDeleted();
        this.__title.aboutToBeDeleted();
        this.__caption.aboutToBeDeleted();
        this.__numberText.aboutToBeDeleted();
        this.__unitText.aboutToBeDeleted();
        this.__dateText.aboutToBeDeleted();
        this.__subText.aboutToBeDeleted();
        this.__coverId.aboutToBeDeleted();
        this.__muted.aboutToBeDeleted();
        this.__eventId.aboutToBeDeleted();
        this.__skinKind.aboutToBeDeleted();
        this.__skinCoverId.aboutToBeDeleted();
        this.__skinColorA.aboutToBeDeleted();
        this.__skinColorB.aboutToBeDeleted();
        this.__skinInk.aboutToBeDeleted();
        this.__interactive.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __hasData: SynchedPropertySimpleOneWayPU<boolean>;
    get hasData() {
        bjccovmwzt989e.instrumentFunction(47);
        return this.__hasData.get();
    }
    set hasData(newValue: boolean) {
        bjccovmwzt989e.instrumentFunction(48);
        this.__hasData.set(newValue);
    }
    private __title: SynchedPropertySimpleOneWayPU<string>;
    get title() {
        bjccovmwzt989e.instrumentFunction(49);
        return this.__title.get();
    }
    set title(newValue: string) {
        bjccovmwzt989e.instrumentFunction(50);
        this.__title.set(newValue);
    }
    private __caption: SynchedPropertySimpleOneWayPU<string>;
    get caption() {
        bjccovmwzt989e.instrumentFunction(51);
        return this.__caption.get();
    }
    set caption(newValue: string) {
        bjccovmwzt989e.instrumentFunction(52);
        this.__caption.set(newValue);
    }
    private __numberText: SynchedPropertySimpleOneWayPU<string>;
    get numberText() {
        bjccovmwzt989e.instrumentFunction(53);
        return this.__numberText.get();
    }
    set numberText(newValue: string) {
        bjccovmwzt989e.instrumentFunction(54);
        this.__numberText.set(newValue);
    }
    private __unitText: SynchedPropertySimpleOneWayPU<string>;
    get unitText() {
        bjccovmwzt989e.instrumentFunction(55);
        return this.__unitText.get();
    }
    set unitText(newValue: string) {
        bjccovmwzt989e.instrumentFunction(56);
        this.__unitText.set(newValue);
    }
    private __dateText: SynchedPropertySimpleOneWayPU<string>;
    get dateText() {
        bjccovmwzt989e.instrumentFunction(57);
        return this.__dateText.get();
    }
    set dateText(newValue: string) {
        bjccovmwzt989e.instrumentFunction(58);
        this.__dateText.set(newValue);
    }
    private __subText: SynchedPropertySimpleOneWayPU<string>;
    get subText() {
        bjccovmwzt989e.instrumentFunction(59);
        return this.__subText.get();
    }
    set subText(newValue: string) {
        bjccovmwzt989e.instrumentFunction(60);
        this.__subText.set(newValue);
    }
    private __coverId: SynchedPropertySimpleOneWayPU<string>;
    get coverId() {
        bjccovmwzt989e.instrumentFunction(61);
        return this.__coverId.get();
    }
    set coverId(newValue: string) {
        bjccovmwzt989e.instrumentFunction(62);
        this.__coverId.set(newValue);
    }
    private __muted: SynchedPropertySimpleOneWayPU<boolean>;
    get muted() {
        bjccovmwzt989e.instrumentFunction(63);
        return this.__muted.get();
    }
    set muted(newValue: boolean) {
        bjccovmwzt989e.instrumentFunction(64);
        this.__muted.set(newValue);
    }
    private __eventId: SynchedPropertySimpleOneWayPU<string>;
    get eventId() {
        bjccovmwzt989e.instrumentFunction(65);
        return this.__eventId.get();
    }
    set eventId(newValue: string) {
        bjccovmwzt989e.instrumentFunction(66);
        this.__eventId.set(newValue);
    }
    private __skinKind: SynchedPropertySimpleOneWayPU<string>;
    get skinKind() {
        bjccovmwzt989e.instrumentFunction(67);
        return this.__skinKind.get();
    }
    set skinKind(newValue: string) {
        bjccovmwzt989e.instrumentFunction(68);
        this.__skinKind.set(newValue);
    }
    private __skinCoverId: SynchedPropertySimpleOneWayPU<string>;
    get skinCoverId() {
        bjccovmwzt989e.instrumentFunction(69);
        return this.__skinCoverId.get();
    }
    set skinCoverId(newValue: string) {
        bjccovmwzt989e.instrumentFunction(70);
        this.__skinCoverId.set(newValue);
    }
    private __skinColorA: SynchedPropertySimpleOneWayPU<string>;
    get skinColorA() {
        bjccovmwzt989e.instrumentFunction(71);
        return this.__skinColorA.get();
    }
    set skinColorA(newValue: string) {
        bjccovmwzt989e.instrumentFunction(72);
        this.__skinColorA.set(newValue);
    }
    private __skinColorB: SynchedPropertySimpleOneWayPU<string>;
    get skinColorB() {
        bjccovmwzt989e.instrumentFunction(73);
        return this.__skinColorB.get();
    }
    set skinColorB(newValue: string) {
        bjccovmwzt989e.instrumentFunction(74);
        this.__skinColorB.set(newValue);
    }
    private __skinInk: SynchedPropertySimpleOneWayPU<string>;
    get skinInk() {
        bjccovmwzt989e.instrumentFunction(75);
        return this.__skinInk.get();
    }
    set skinInk(newValue: string) {
        bjccovmwzt989e.instrumentFunction(76);
        this.__skinInk.set(newValue);
    }
    private __interactive: SynchedPropertySimpleOneWayPU<boolean>;
    get interactive() {
        bjccovmwzt989e.instrumentFunction(77);
        return this.__interactive.get();
    }
    set interactive(newValue: boolean) {
        bjccovmwzt989e.instrumentFunction(78);
        this.__interactive.set(newValue);
    }
    initialRender() {
        bjccovmwzt989e.instrumentFunction(79);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(80);
            Stack.create({ alignContent: Alignment.TopStart });
            Stack.width('100%');
            Stack.height('100%');
            Stack.borderRadius(24);
            Stack.clip(true);
            Stack.onClick(() => {
                bjccovmwzt989e.instrumentFunction(81);
                bjccovmwzt989e.instrumentRegion(81, 1);
                openEvent(this, this.eventId, this.interactive);
            });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(82);
            If.create();
            if (this.skinKind === 'cover') {
                bjccovmwzt989e.instrumentBranch(82, 0, true);
                bjccovmwzt989e.instrumentRegion(82, 1);
                this.ifElseBranchUpdateFunction(0, () => {
                    bjccovmwzt989e.instrumentFunction(83);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            bjccovmwzt989e.instrumentFunction(84);
                            if (isInitialRender) {
                                let componentCall = new CoverSurface(this, {
                                    coverId: this.skinCoverId !== '' ? (bjccovmwzt989e.instrumentBranch(84, 0, true), this.skinCoverId) : (bjccovmwzt989e.instrumentBranch(84, 0, false), this.coverId),
                                    muted: this.muted && this.skinCoverId === '',
                                    legible: true
                                }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/widget/CardFaces.ets", line: 139, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        coverId: this.skinCoverId !== '' ? this.skinCoverId : this.coverId,
                                        muted: this.muted && this.skinCoverId === '',
                                        legible: true
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    coverId: this.skinCoverId !== '' ? (bjccovmwzt989e.instrumentBranch(84, 1, true), this.skinCoverId) : (bjccovmwzt989e.instrumentBranch(84, 1, false), this.coverId),
                                    muted: this.muted && this.skinCoverId === '',
                                    legible: true
                                });
                            }
                        }, { name: "CoverSurface" });
                    }
                });
            }
            else {
                bjccovmwzt989e.instrumentBranch(82, 0, false);
                bjccovmwzt989e.instrumentRegion(82, 2);
                this.ifElseBranchUpdateFunction(1, () => {
                    bjccovmwzt989e.instrumentFunction(85);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        bjccovmwzt989e.instrumentFunction(86);
                        Column.create();
                        Column.width('100%');
                        Column.height('100%');
                        Column.linearGradient({
                            angle: 135,
                            colors: [[this.skinColorA, 0], [this.skinColorB, 1]]
                        });
                    }, Column);
                    Column.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(87);
            Column.create({ space: 4 });
            Column.width('100%');
            Column.height('100%');
            Column.padding(12);
            Column.alignItems(HorizontalAlign.Start);
            Column.justifyContent(FlexAlign.SpaceBetween);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(88);
            Text.create(this.caption !== '' && this.hasData ? (bjccovmwzt989e.instrumentBranch(88, 0, true), `${this.caption} ${this.title}`) : (bjccovmwzt989e.instrumentBranch(88, 0, false), this.title));
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.skinInk);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(89);
            Row.create({ space: 4 });
            Row.alignItems(VerticalAlign.Bottom);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(90);
            Text.create(this.numberText);
            Text.fontSize(44);
            Text.fontWeight(900);
            Text.fontColor(this.skinInk);
            Text.maxLines(1);
            Text.minFontSize(26);
            Text.maxFontSize(44);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(91);
            If.create();
            if (this.unitText !== '') {
                bjccovmwzt989e.instrumentBranch(91, 0, true);
                bjccovmwzt989e.instrumentRegion(91, 1);
                this.ifElseBranchUpdateFunction(0, () => {
                    bjccovmwzt989e.instrumentFunction(92);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        bjccovmwzt989e.instrumentFunction(93);
                        Text.create(this.unitText);
                        Text.fontSize(14);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(this.skinInk);
                        Text.maxLines(1);
                        Text.margin({ bottom: 8 });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                bjccovmwzt989e.instrumentBranch(91, 0, false);
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(94);
            Text.create(this.subText !== '' ? (bjccovmwzt989e.instrumentBranch(94, 0, true), this.subText) : (bjccovmwzt989e.instrumentBranch(94, 0, false), this.dateText));
            Text.fontSize(12);
            Text.fontColor(this.skinInk);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.width('100%');
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(95);
            __Common__.create();
            __Common__.position({ x: '100%', y: '100%' });
            __Common__.markAnchor({ x: 40, y: 40 });
        }, __Common__);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                bjccovmwzt989e.instrumentFunction(96);
                if (isInitialRender) {
                    let componentCall = new CardSwitchButton(this, { ink: this.skinInk, op: 'next', interactive: this.interactive }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/widget/CardFaces.ets", line: 193, col: 7 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            ink: this.skinInk,
                            op: 'next',
                            interactive: this.interactive
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        ink: this.skinInk, op: 'next', interactive: this.interactive
                    });
                }
            }, { name: "CardSwitchButton" });
        }
        __Common__.pop();
        Stack.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
    }
}
export class CardFace4x2 extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__hasData = new SynchedPropertySimpleOneWayPU(params.hasData, this, "hasData");
        this.__title = new SynchedPropertySimpleOneWayPU(params.title, this, "title");
        this.__caption = new SynchedPropertySimpleOneWayPU(params.caption, this, "caption");
        this.__numberText = new SynchedPropertySimpleOneWayPU(params.numberText, this, "numberText");
        this.__unitText = new SynchedPropertySimpleOneWayPU(params.unitText, this, "unitText");
        this.__dateText = new SynchedPropertySimpleOneWayPU(params.dateText, this, "dateText");
        this.__subText = new SynchedPropertySimpleOneWayPU(params.subText, this, "subText");
        this.__coverId = new SynchedPropertySimpleOneWayPU(params.coverId, this, "coverId");
        this.__muted = new SynchedPropertySimpleOneWayPU(params.muted, this, "muted");
        this.__eventId = new SynchedPropertySimpleOneWayPU(params.eventId, this, "eventId");
        this.__hasSecond = new SynchedPropertySimpleOneWayPU(params.hasSecond, this, "hasSecond");
        this.__title2 = new SynchedPropertySimpleOneWayPU(params.title2, this, "title2");
        this.__number2 = new SynchedPropertySimpleOneWayPU(params.number2, this, "number2");
        this.__date2 = new SynchedPropertySimpleOneWayPU(params.date2, this, "date2");
        this.__sub2 = new SynchedPropertySimpleOneWayPU(params.sub2, this, "sub2");
        this.__eventId2 = new SynchedPropertySimpleOneWayPU(params.eventId2, this, "eventId2");
        this.__muted2 = new SynchedPropertySimpleOneWayPU(params.muted2, this, "muted2");
        this.__skinKind = new SynchedPropertySimpleOneWayPU(params.skinKind, this, "skinKind");
        this.__skinCoverId = new SynchedPropertySimpleOneWayPU(params.skinCoverId, this, "skinCoverId");
        this.__skinColorA = new SynchedPropertySimpleOneWayPU(params.skinColorA, this, "skinColorA");
        this.__skinColorB = new SynchedPropertySimpleOneWayPU(params.skinColorB, this, "skinColorB");
        this.__skinInk = new SynchedPropertySimpleOneWayPU(params.skinInk, this, "skinInk");
        this.__interactive = new SynchedPropertySimpleOneWayPU(params.interactive, this, "interactive");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: CardFace4x2_Params) {
        bjccovmwzt989e.instrumentFunction(97);
        if (params.hasData === undefined) {
            this.__hasData.set(false);
        }
        else {
        }
        if (params.title === undefined) {
            this.__title.set('');
        }
        else {
        }
        if (params.caption === undefined) {
            this.__caption.set('');
        }
        else {
        }
        if (params.numberText === undefined) {
            this.__numberText.set('');
        }
        else {
        }
        if (params.unitText === undefined) {
            this.__unitText.set('');
        }
        else {
        }
        if (params.dateText === undefined) {
            this.__dateText.set('');
        }
        else {
        }
        if (params.subText === undefined) {
            this.__subText.set('');
        }
        else {
        }
        if (params.coverId === undefined) {
            this.__coverId.set('b_exam_night');
        }
        else {
        }
        if (params.muted === undefined) {
            this.__muted.set(false);
        }
        else {
        }
        if (params.eventId === undefined) {
            this.__eventId.set('');
        }
        else {
        }
        if (params.hasSecond === undefined) {
            this.__hasSecond.set(false);
        }
        else {
        }
        if (params.title2 === undefined) {
            this.__title2.set('');
        }
        else {
        }
        if (params.number2 === undefined) {
            this.__number2.set('');
        }
        else {
        }
        if (params.date2 === undefined) {
            this.__date2.set('');
        }
        else {
        }
        if (params.sub2 === undefined) {
            this.__sub2.set('');
        }
        else {
        }
        if (params.eventId2 === undefined) {
            this.__eventId2.set('');
        }
        else {
        }
        if (params.muted2 === undefined) {
            this.__muted2.set(false);
        }
        else {
        }
        if (params.skinKind === undefined) {
            this.__skinKind.set('cover');
        }
        else {
        }
        if (params.skinCoverId === undefined) {
            this.__skinCoverId.set('');
        }
        else {
        }
        if (params.skinColorA === undefined) {
            this.__skinColorA.set('#FFFFFF');
        }
        else {
        }
        if (params.skinColorB === undefined) {
            this.__skinColorB.set('#FFFFFF');
        }
        else {
        }
        if (params.skinInk === undefined) {
            this.__skinInk.set('#FFFFFF');
        }
        else {
        }
        if (params.interactive === undefined) {
            this.__interactive.set(true);
        }
        else {
        }
    }
    updateStateVars(params: CardFace4x2_Params) {
        bjccovmwzt989e.instrumentFunction(98);
        this.__hasData.reset(params.hasData);
        this.__title.reset(params.title);
        this.__caption.reset(params.caption);
        this.__numberText.reset(params.numberText);
        this.__unitText.reset(params.unitText);
        this.__dateText.reset(params.dateText);
        this.__subText.reset(params.subText);
        this.__coverId.reset(params.coverId);
        this.__muted.reset(params.muted);
        this.__eventId.reset(params.eventId);
        this.__hasSecond.reset(params.hasSecond);
        this.__title2.reset(params.title2);
        this.__number2.reset(params.number2);
        this.__date2.reset(params.date2);
        this.__sub2.reset(params.sub2);
        this.__eventId2.reset(params.eventId2);
        this.__muted2.reset(params.muted2);
        this.__skinKind.reset(params.skinKind);
        this.__skinCoverId.reset(params.skinCoverId);
        this.__skinColorA.reset(params.skinColorA);
        this.__skinColorB.reset(params.skinColorB);
        this.__skinInk.reset(params.skinInk);
        this.__interactive.reset(params.interactive);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__hasData.purgeDependencyOnElmtId(rmElmtId);
        this.__title.purgeDependencyOnElmtId(rmElmtId);
        this.__caption.purgeDependencyOnElmtId(rmElmtId);
        this.__numberText.purgeDependencyOnElmtId(rmElmtId);
        this.__unitText.purgeDependencyOnElmtId(rmElmtId);
        this.__dateText.purgeDependencyOnElmtId(rmElmtId);
        this.__subText.purgeDependencyOnElmtId(rmElmtId);
        this.__coverId.purgeDependencyOnElmtId(rmElmtId);
        this.__muted.purgeDependencyOnElmtId(rmElmtId);
        this.__eventId.purgeDependencyOnElmtId(rmElmtId);
        this.__hasSecond.purgeDependencyOnElmtId(rmElmtId);
        this.__title2.purgeDependencyOnElmtId(rmElmtId);
        this.__number2.purgeDependencyOnElmtId(rmElmtId);
        this.__date2.purgeDependencyOnElmtId(rmElmtId);
        this.__sub2.purgeDependencyOnElmtId(rmElmtId);
        this.__eventId2.purgeDependencyOnElmtId(rmElmtId);
        this.__muted2.purgeDependencyOnElmtId(rmElmtId);
        this.__skinKind.purgeDependencyOnElmtId(rmElmtId);
        this.__skinCoverId.purgeDependencyOnElmtId(rmElmtId);
        this.__skinColorA.purgeDependencyOnElmtId(rmElmtId);
        this.__skinColorB.purgeDependencyOnElmtId(rmElmtId);
        this.__skinInk.purgeDependencyOnElmtId(rmElmtId);
        this.__interactive.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__hasData.aboutToBeDeleted();
        this.__title.aboutToBeDeleted();
        this.__caption.aboutToBeDeleted();
        this.__numberText.aboutToBeDeleted();
        this.__unitText.aboutToBeDeleted();
        this.__dateText.aboutToBeDeleted();
        this.__subText.aboutToBeDeleted();
        this.__coverId.aboutToBeDeleted();
        this.__muted.aboutToBeDeleted();
        this.__eventId.aboutToBeDeleted();
        this.__hasSecond.aboutToBeDeleted();
        this.__title2.aboutToBeDeleted();
        this.__number2.aboutToBeDeleted();
        this.__date2.aboutToBeDeleted();
        this.__sub2.aboutToBeDeleted();
        this.__eventId2.aboutToBeDeleted();
        this.__muted2.aboutToBeDeleted();
        this.__skinKind.aboutToBeDeleted();
        this.__skinCoverId.aboutToBeDeleted();
        this.__skinColorA.aboutToBeDeleted();
        this.__skinColorB.aboutToBeDeleted();
        this.__skinInk.aboutToBeDeleted();
        this.__interactive.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __hasData: SynchedPropertySimpleOneWayPU<boolean>;
    get hasData() {
        bjccovmwzt989e.instrumentFunction(99);
        return this.__hasData.get();
    }
    set hasData(newValue: boolean) {
        bjccovmwzt989e.instrumentFunction(100);
        this.__hasData.set(newValue);
    }
    private __title: SynchedPropertySimpleOneWayPU<string>;
    get title() {
        bjccovmwzt989e.instrumentFunction(101);
        return this.__title.get();
    }
    set title(newValue: string) {
        bjccovmwzt989e.instrumentFunction(102);
        this.__title.set(newValue);
    }
    private __caption: SynchedPropertySimpleOneWayPU<string>;
    get caption() {
        bjccovmwzt989e.instrumentFunction(103);
        return this.__caption.get();
    }
    set caption(newValue: string) {
        bjccovmwzt989e.instrumentFunction(104);
        this.__caption.set(newValue);
    }
    private __numberText: SynchedPropertySimpleOneWayPU<string>;
    get numberText() {
        bjccovmwzt989e.instrumentFunction(105);
        return this.__numberText.get();
    }
    set numberText(newValue: string) {
        bjccovmwzt989e.instrumentFunction(106);
        this.__numberText.set(newValue);
    }
    private __unitText: SynchedPropertySimpleOneWayPU<string>;
    get unitText() {
        bjccovmwzt989e.instrumentFunction(107);
        return this.__unitText.get();
    }
    set unitText(newValue: string) {
        bjccovmwzt989e.instrumentFunction(108);
        this.__unitText.set(newValue);
    }
    private __dateText: SynchedPropertySimpleOneWayPU<string>;
    get dateText() {
        bjccovmwzt989e.instrumentFunction(109);
        return this.__dateText.get();
    }
    set dateText(newValue: string) {
        bjccovmwzt989e.instrumentFunction(110);
        this.__dateText.set(newValue);
    }
    private __subText: SynchedPropertySimpleOneWayPU<string>;
    get subText() {
        bjccovmwzt989e.instrumentFunction(111);
        return this.__subText.get();
    }
    set subText(newValue: string) {
        bjccovmwzt989e.instrumentFunction(112);
        this.__subText.set(newValue);
    }
    private __coverId: SynchedPropertySimpleOneWayPU<string>;
    get coverId() {
        bjccovmwzt989e.instrumentFunction(113);
        return this.__coverId.get();
    }
    set coverId(newValue: string) {
        bjccovmwzt989e.instrumentFunction(114);
        this.__coverId.set(newValue);
    }
    private __muted: SynchedPropertySimpleOneWayPU<boolean>;
    get muted() {
        bjccovmwzt989e.instrumentFunction(115);
        return this.__muted.get();
    }
    set muted(newValue: boolean) {
        bjccovmwzt989e.instrumentFunction(116);
        this.__muted.set(newValue);
    }
    private __eventId: SynchedPropertySimpleOneWayPU<string>;
    get eventId() {
        bjccovmwzt989e.instrumentFunction(117);
        return this.__eventId.get();
    }
    set eventId(newValue: string) {
        bjccovmwzt989e.instrumentFunction(118);
        this.__eventId.set(newValue);
    }
    private __hasSecond: SynchedPropertySimpleOneWayPU<boolean>;
    get hasSecond() {
        bjccovmwzt989e.instrumentFunction(119);
        return this.__hasSecond.get();
    }
    set hasSecond(newValue: boolean) {
        bjccovmwzt989e.instrumentFunction(120);
        this.__hasSecond.set(newValue);
    }
    private __title2: SynchedPropertySimpleOneWayPU<string>;
    get title2() {
        bjccovmwzt989e.instrumentFunction(121);
        return this.__title2.get();
    }
    set title2(newValue: string) {
        bjccovmwzt989e.instrumentFunction(122);
        this.__title2.set(newValue);
    }
    private __number2: SynchedPropertySimpleOneWayPU<string>;
    get number2() {
        bjccovmwzt989e.instrumentFunction(123);
        return this.__number2.get();
    }
    set number2(newValue: string) {
        bjccovmwzt989e.instrumentFunction(124);
        this.__number2.set(newValue);
    }
    private __date2: SynchedPropertySimpleOneWayPU<string>;
    get date2() {
        bjccovmwzt989e.instrumentFunction(125);
        return this.__date2.get();
    }
    set date2(newValue: string) {
        bjccovmwzt989e.instrumentFunction(126);
        this.__date2.set(newValue);
    }
    private __sub2: SynchedPropertySimpleOneWayPU<string>;
    get sub2() {
        bjccovmwzt989e.instrumentFunction(127);
        return this.__sub2.get();
    }
    set sub2(newValue: string) {
        bjccovmwzt989e.instrumentFunction(128);
        this.__sub2.set(newValue);
    }
    private __eventId2: SynchedPropertySimpleOneWayPU<string>;
    get eventId2() {
        bjccovmwzt989e.instrumentFunction(129);
        return this.__eventId2.get();
    }
    set eventId2(newValue: string) {
        bjccovmwzt989e.instrumentFunction(130);
        this.__eventId2.set(newValue);
    }
    private __muted2: SynchedPropertySimpleOneWayPU<boolean>;
    get muted2() {
        bjccovmwzt989e.instrumentFunction(131);
        return this.__muted2.get();
    }
    set muted2(newValue: boolean) {
        bjccovmwzt989e.instrumentFunction(132);
        this.__muted2.set(newValue);
    }
    private __skinKind: SynchedPropertySimpleOneWayPU<string>;
    get skinKind() {
        bjccovmwzt989e.instrumentFunction(133);
        return this.__skinKind.get();
    }
    set skinKind(newValue: string) {
        bjccovmwzt989e.instrumentFunction(134);
        this.__skinKind.set(newValue);
    }
    private __skinCoverId: SynchedPropertySimpleOneWayPU<string>;
    get skinCoverId() {
        bjccovmwzt989e.instrumentFunction(135);
        return this.__skinCoverId.get();
    }
    set skinCoverId(newValue: string) {
        bjccovmwzt989e.instrumentFunction(136);
        this.__skinCoverId.set(newValue);
    }
    private __skinColorA: SynchedPropertySimpleOneWayPU<string>;
    get skinColorA() {
        bjccovmwzt989e.instrumentFunction(137);
        return this.__skinColorA.get();
    }
    set skinColorA(newValue: string) {
        bjccovmwzt989e.instrumentFunction(138);
        this.__skinColorA.set(newValue);
    }
    private __skinColorB: SynchedPropertySimpleOneWayPU<string>;
    get skinColorB() {
        bjccovmwzt989e.instrumentFunction(139);
        return this.__skinColorB.get();
    }
    set skinColorB(newValue: string) {
        bjccovmwzt989e.instrumentFunction(140);
        this.__skinColorB.set(newValue);
    }
    private __skinInk: SynchedPropertySimpleOneWayPU<string>;
    get skinInk() {
        bjccovmwzt989e.instrumentFunction(141);
        return this.__skinInk.get();
    }
    set skinInk(newValue: string) {
        bjccovmwzt989e.instrumentFunction(142);
        this.__skinInk.set(newValue);
    }
    private __interactive: SynchedPropertySimpleOneWayPU<boolean>;
    get interactive() {
        bjccovmwzt989e.instrumentFunction(143);
        return this.__interactive.get();
    }
    set interactive(newValue: boolean) {
        bjccovmwzt989e.instrumentFunction(144);
        this.__interactive.set(newValue);
    }
    eventBlock(title: string, numberText: string, unitText: string, subText: string, op: string, parent = null) {
        bjccovmwzt989e.instrumentFunction(145);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(146);
            Stack.create({ alignContent: Alignment.TopStart });
            Stack.width('100%');
            Stack.height('100%');
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(147);
            Column.create({ space: 4 });
            Column.width('100%');
            Column.height('100%');
            Column.alignItems(HorizontalAlign.Start);
            Column.justifyContent(FlexAlign.SpaceBetween);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(148);
            Text.create(title);
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.skinInk);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.width('100%');
            Text.padding({ right: this.interactive ? (bjccovmwzt989e.instrumentBranch(148, 0, true), 32) : (bjccovmwzt989e.instrumentBranch(148, 0, false), 0) });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(149);
            Row.create({ space: 4 });
            Row.alignItems(VerticalAlign.Bottom);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(150);
            Text.create(numberText);
            Text.fontSize(40);
            Text.fontWeight(900);
            Text.fontColor(this.skinInk);
            Text.fontFeature('"tnum" on');
            Text.maxLines(1);
            Text.minFontSize(24);
            Text.maxFontSize(40);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(151);
            If.create();
            if (unitText !== '') {
                bjccovmwzt989e.instrumentBranch(151, 0, true);
                bjccovmwzt989e.instrumentRegion(151, 1);
                this.ifElseBranchUpdateFunction(0, () => {
                    bjccovmwzt989e.instrumentFunction(152);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        bjccovmwzt989e.instrumentFunction(153);
                        Text.create(unitText);
                        Text.fontSize(13);
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor(this.skinInk);
                        Text.maxLines(1);
                        Text.margin({ bottom: 8 });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                bjccovmwzt989e.instrumentBranch(151, 0, false);
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(154);
            Text.create(subText);
            Text.fontSize(12);
            Text.fontColor(this.skinInk);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.width('100%');
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(155);
            If.create();
            if (this.interactive) {
                bjccovmwzt989e.instrumentBranch(155, 0, true);
                bjccovmwzt989e.instrumentRegion(155, 1);
                this.ifElseBranchUpdateFunction(0, () => {
                    bjccovmwzt989e.instrumentFunction(156);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        bjccovmwzt989e.instrumentFunction(157);
                        __Common__.create();
                        __Common__.position({ x: '100%', y: 0 });
                        __Common__.markAnchor({ x: 32, y: 16 });
                    }, __Common__);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            bjccovmwzt989e.instrumentFunction(158);
                            if (isInitialRender) {
                                let componentCall = new CardSwitchButton(this, { ink: this.skinInk, op: op, interactive: this.interactive }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/widget/CardFaces.ets", line: 280, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        ink: this.skinInk,
                                        op: op,
                                        interactive: this.interactive
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    ink: this.skinInk, op: op, interactive: this.interactive
                                });
                            }
                        }, { name: "CardSwitchButton" });
                    }
                    __Common__.pop();
                });
            }
            else {
                bjccovmwzt989e.instrumentBranch(155, 0, false);
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Stack.pop();
    }
    initialRender() {
        bjccovmwzt989e.instrumentFunction(159);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(160);
            Stack.create();
            Stack.width('100%');
            Stack.height('100%');
            Stack.borderRadius(24);
            Stack.clip(true);
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(161);
            If.create();
            if (this.skinKind === 'cover') {
                bjccovmwzt989e.instrumentBranch(161, 0, true);
                bjccovmwzt989e.instrumentRegion(161, 1);
                this.ifElseBranchUpdateFunction(0, () => {
                    bjccovmwzt989e.instrumentFunction(162);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            bjccovmwzt989e.instrumentFunction(163);
                            if (isInitialRender) {
                                let componentCall = new CoverSurface(this, {
                                    coverId: this.skinCoverId !== '' ? (bjccovmwzt989e.instrumentBranch(163, 0, true), this.skinCoverId) : (bjccovmwzt989e.instrumentBranch(163, 0, false), this.coverId),
                                    muted: this.muted && this.skinCoverId === '',
                                    legible: true
                                }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/widget/CardFaces.ets", line: 292, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        coverId: this.skinCoverId !== '' ? this.skinCoverId : this.coverId,
                                        muted: this.muted && this.skinCoverId === '',
                                        legible: true
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    coverId: this.skinCoverId !== '' ? (bjccovmwzt989e.instrumentBranch(163, 1, true), this.skinCoverId) : (bjccovmwzt989e.instrumentBranch(163, 1, false), this.coverId),
                                    muted: this.muted && this.skinCoverId === '',
                                    legible: true
                                });
                            }
                        }, { name: "CoverSurface" });
                    }
                });
            }
            else {
                bjccovmwzt989e.instrumentBranch(161, 0, false);
                bjccovmwzt989e.instrumentRegion(161, 2);
                this.ifElseBranchUpdateFunction(1, () => {
                    bjccovmwzt989e.instrumentFunction(164);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        bjccovmwzt989e.instrumentFunction(165);
                        Column.create();
                        Column.width('100%');
                        Column.height('100%');
                        Column.linearGradient({
                            angle: 135,
                            colors: [[this.skinColorA, 0], [this.skinColorB, 1]]
                        });
                    }, Column);
                    Column.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(166);
            Row.create();
            Row.width('100%');
            Row.height('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(167);
            Column.create();
            Column.layoutWeight(1);
            Column.height('100%');
            Column.padding({ left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S12 });
            Column.onClick(() => {
                bjccovmwzt989e.instrumentFunction(168);
                bjccovmwzt989e.instrumentRegion(168, 1);
                openEvent(this, this.eventId, this.interactive);
            });
        }, Column);
        this.eventBlock.bind(this)(this.caption !== '' && this.hasData ? (bjccovmwzt989e.instrumentBranch(159, 0, true), `${this.caption} ${this.title}`) : (bjccovmwzt989e.instrumentBranch(159, 0, false), this.title), this.numberText, this.unitText, this.dateText, 'next');
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt989e.instrumentFunction(169);
            If.create();
            if (this.hasSecond) {
                bjccovmwzt989e.instrumentBranch(169, 0, true);
                bjccovmwzt989e.instrumentRegion(169, 1);
                this.ifElseBranchUpdateFunction(0, () => {
                    bjccovmwzt989e.instrumentFunction(170);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        bjccovmwzt989e.instrumentFunction(171);
                        Divider.create();
                        Divider.vertical(true);
                        Divider.height('56%');
                        Divider.color(this.skinInk === '#3A2A1E' ? (bjccovmwzt989e.instrumentBranch(171, 0, true), '#26000000') : (bjccovmwzt989e.instrumentBranch(171, 0, false), '#40FFFFFF'));
                        Divider.margin({ left: 4, right: 4 });
                    }, Divider);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        bjccovmwzt989e.instrumentFunction(172);
                        Column.create();
                        Column.layoutWeight(1);
                        Column.height('100%');
                        Column.padding({ left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S12 });
                        Column.onClick(() => {
                            bjccovmwzt989e.instrumentFunction(173);
                            bjccovmwzt989e.instrumentRegion(173, 1);
                            openEvent(this, this.eventId2, this.interactive);
                        });
                    }, Column);
                    this.eventBlock.bind(this)(this.title2, this.number2, '天', this.date2, 'next2');
                    Column.pop();
                });
            }
            else {
                bjccovmwzt989e.instrumentBranch(169, 0, false);
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Row.pop();
        Stack.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
    }
}
