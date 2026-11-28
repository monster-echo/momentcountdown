import { coverById } from "@normalized:N&&&entry/src/main/ets/model/Covers&";
import type { CardSkin, CoverSpec, DecoSpec } from "@normalized:N&&&entry/src/main/ets/model/Covers&";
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
let bjccovmwzrwqin = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/components/CoverPainter.ets", hash: "e0f6aa8d51c7a89db451688cc342e196d2544fcf68670b4833b4bdd7d8de0084", lineCnt: 644, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "coverInk", count: 0, regions: { 0: { startLoc: { line: 15, col: 1 }, endLoc: { line: 17, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 16, col: 3 }, endLoc: { line: 17, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 16, col: 10 }, endLoc: { line: 16, col: 77 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 0 }, 1: { name: "anonymous_0", count: 0, regions: { 0: { startLoc: { line: 38, col: 16 }, endLoc: { line: 38, col: 45 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 }, 2: { name: "rr", count: 0, regions: { 0: { startLoc: { line: 42, col: 1 }, endLoc: { line: 51, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 43, col: 3 }, endLoc: { line: 51, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "circle", count: 0, regions: { 0: { startLoc: { line: 53, col: 1 }, endLoc: { line: 58, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 54, col: 3 }, endLoc: { line: 58, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 3 }, 4: { name: "ellipse", count: 0, regions: { 0: { startLoc: { line: 60, col: 1 }, endLoc: { line: 66, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 62, col: 3 }, endLoc: { line: 66, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 4 }, 5: { name: "box", count: 0, regions: { 0: { startLoc: { line: 68, col: 1 }, endLoc: { line: 72, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 69, col: 3 }, endLoc: { line: 72, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 5 }, 6: { name: "poly", count: 0, regions: { 0: { startLoc: { line: 74, col: 1 }, endLoc: { line: 83, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 77, col: 3 }, endLoc: { line: 79, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 80, col: 3 }, endLoc: { line: 83, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 6 }, 7: { name: "sparkle", count: 0, regions: { 0: { startLoc: { line: 86, col: 1 }, endLoc: { line: 96, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 87, col: 3 }, endLoc: { line: 96, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 7 }, 8: { name: "heart", count: 0, regions: { 0: { startLoc: { line: 98, col: 1 }, endLoc: { line: 106, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 99, col: 3 }, endLoc: { line: 106, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 8 }, 9: { name: "line", count: 0, regions: { 0: { startLoc: { line: 108, col: 1 }, endLoc: { line: 116, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 109, col: 3 }, endLoc: { line: 116, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 9 }, 10: { name: "stars", count: 0, regions: { 0: { startLoc: { line: 118, col: 1 }, endLoc: { line: 122, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 119, col: 3 }, endLoc: { line: 121, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 10 }, 11: { name: "sceneDesk", count: 0, regions: { 0: { startLoc: { line: 126, col: 1 }, endLoc: { line: 148, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 127, col: 3 }, endLoc: { line: 148, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 11 }, 12: { name: "sceneBooks", count: 0, regions: { 0: { startLoc: { line: 150, col: 1 }, endLoc: { line: 168, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 151, col: 3 }, endLoc: { line: 168, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 12 }, 13: { name: "sceneHeart", count: 0, regions: { 0: { startLoc: { line: 170, col: 1 }, endLoc: { line: 175, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 171, col: 3 }, endLoc: { line: 175, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 13 }, 14: { name: "sceneLetter", count: 0, regions: { 0: { startLoc: { line: 177, col: 1 }, endLoc: { line: 185, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 178, col: 3 }, endLoc: { line: 185, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 14 }, 15: { name: "sceneCake", count: 0, regions: { 0: { startLoc: { line: 187, col: 1 }, endLoc: { line: 227, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 193, col: 3 }, endLoc: { line: 196, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 205, col: 3 }, endLoc: { line: 208, col: 4 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 209, col: 3 }, endLoc: { line: 227, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 15 }, 16: { name: "sceneGift", count: 0, regions: { 0: { startLoc: { line: 229, col: 1 }, endLoc: { line: 241, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 230, col: 3 }, endLoc: { line: 241, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 16 }, 17: { name: "sceneLantern", count: 0, regions: { 0: { startLoc: { line: 243, col: 1 }, endLoc: { line: 266, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 252, col: 3 }, endLoc: { line: 258, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 259, col: 3 }, endLoc: { line: 266, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 17 }, 18: { name: "sceneMoon", count: 0, regions: { 0: { startLoc: { line: 268, col: 1 }, endLoc: { line: 281, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 269, col: 3 }, endLoc: { line: 281, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 18 }, 19: { name: "scenePayday", count: 0, regions: { 0: { startLoc: { line: 283, col: 1 }, endLoc: { line: 308, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 298, col: 3 }, endLoc: { line: 302, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 303, col: 3 }, endLoc: { line: 308, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 19 }, 20: { name: "sceneCoffee", count: 0, regions: { 0: { startLoc: { line: 310, col: 1 }, endLoc: { line: 329, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 311, col: 3 }, endLoc: { line: 329, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 20 }, 21: { name: "planeBody", count: 0, regions: { 0: { startLoc: { line: 331, col: 1 }, endLoc: { line: 339, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 332, col: 3 }, endLoc: { line: 339, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 21 }, 22: { name: "scenePlane", count: 0, regions: { 0: { startLoc: { line: 341, col: 1 }, endLoc: { line: 354, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 342, col: 3 }, endLoc: { line: 354, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 22 }, 23: { name: "sceneMountain", count: 0, regions: { 0: { startLoc: { line: 356, col: 1 }, endLoc: { line: 369, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 357, col: 3 }, endLoc: { line: 369, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 23 }, 24: { name: "sceneWindow", count: 0, regions: { 0: { startLoc: { line: 371, col: 1 }, endLoc: { line: 383, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 372, col: 3 }, endLoc: { line: 383, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 24 }, 25: { name: "sceneTea", count: 0, regions: { 0: { startLoc: { line: 385, col: 1 }, endLoc: { line: 411, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 386, col: 3 }, endLoc: { line: 411, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 25 }, 26: { name: "sceneFlag", count: 0, regions: { 0: { startLoc: { line: 413, col: 1 }, endLoc: { line: 420, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 414, col: 3 }, endLoc: { line: 420, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 26 }, 27: { name: "sceneTarget", count: 0, regions: { 0: { startLoc: { line: 422, col: 1 }, endLoc: { line: 431, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 423, col: 3 }, endLoc: { line: 431, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 27 }, 28: { name: "sceneGalaxy", count: 0, regions: { 0: { startLoc: { line: 433, col: 1 }, endLoc: { line: 445, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 434, col: 3 }, endLoc: { line: 445, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 28 }, 29: { name: "sceneMeteor", count: 0, regions: { 0: { startLoc: { line: 447, col: 1 }, endLoc: { line: 471, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 448, col: 3 }, endLoc: { line: 471, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 29 }, 30: { name: "scenePaper", count: 0, regions: { 0: { startLoc: { line: 474, col: 1 }, endLoc: { line: 484, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 477, col: 3 }, endLoc: { line: 479, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 481, col: 3 }, endLoc: { line: 483, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 30 }, 31: { name: "CoverPainter.drawScene", count: 0, regions: { 0: { startLoc: { line: 489, col: 3 }, endLoc: { line: 536, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 495, col: 27 }, endLoc: { line: 497, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 497, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 497, col: 35 }, endLoc: { line: 499, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 499, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 499, col: 35 }, endLoc: { line: 501, col: 6 }, count: 0, ignored: 0 }, 6: { startLoc: { line: 501, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 7: { startLoc: { line: 501, col: 36 }, endLoc: { line: 503, col: 6 }, count: 0, ignored: 0 }, 8: { startLoc: { line: 503, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 9: { startLoc: { line: 503, col: 34 }, endLoc: { line: 505, col: 6 }, count: 0, ignored: 0 }, 10: { startLoc: { line: 505, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 11: { startLoc: { line: 505, col: 34 }, endLoc: { line: 507, col: 6 }, count: 0, ignored: 0 }, 12: { startLoc: { line: 507, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 13: { startLoc: { line: 507, col: 37 }, endLoc: { line: 509, col: 6 }, count: 0, ignored: 0 }, 14: { startLoc: { line: 509, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 15: { startLoc: { line: 509, col: 34 }, endLoc: { line: 511, col: 6 }, count: 0, ignored: 0 }, 16: { startLoc: { line: 511, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 17: { startLoc: { line: 511, col: 36 }, endLoc: { line: 513, col: 6 }, count: 0, ignored: 0 }, 18: { startLoc: { line: 513, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 19: { startLoc: { line: 513, col: 36 }, endLoc: { line: 515, col: 6 }, count: 0, ignored: 0 }, 20: { startLoc: { line: 515, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 21: { startLoc: { line: 515, col: 35 }, endLoc: { line: 517, col: 6 }, count: 0, ignored: 0 }, 22: { startLoc: { line: 517, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 23: { startLoc: { line: 517, col: 38 }, endLoc: { line: 519, col: 6 }, count: 0, ignored: 0 }, 24: { startLoc: { line: 519, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 25: { startLoc: { line: 519, col: 36 }, endLoc: { line: 521, col: 6 }, count: 0, ignored: 0 }, 26: { startLoc: { line: 521, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 27: { startLoc: { line: 521, col: 33 }, endLoc: { line: 523, col: 6 }, count: 0, ignored: 0 }, 28: { startLoc: { line: 523, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 29: { startLoc: { line: 523, col: 34 }, endLoc: { line: 525, col: 6 }, count: 0, ignored: 0 }, 30: { startLoc: { line: 525, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 31: { startLoc: { line: 525, col: 36 }, endLoc: { line: 527, col: 6 }, count: 0, ignored: 0 }, 32: { startLoc: { line: 527, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 33: { startLoc: { line: 527, col: 36 }, endLoc: { line: 529, col: 6 }, count: 0, ignored: 0 }, 34: { startLoc: { line: 529, col: 12 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 35: { startLoc: { line: 529, col: 36 }, endLoc: { line: 531, col: 6 }, count: 0, ignored: 0 }, 36: { startLoc: { line: 532, col: 13 }, endLoc: { line: 534, col: 6 }, count: 0, ignored: 0 }, 37: { startLoc: { line: 535, col: 5 }, endLoc: { line: 536, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 495, col: 9 }, endLoc: { line: 495, col: 25 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 497, col: 16 }, endLoc: { line: 497, col: 33 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 499, col: 16 }, endLoc: { line: 499, col: 33 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 501, col: 16 }, endLoc: { line: 501, col: 34 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 4: { startLoc: { line: 503, col: 16 }, endLoc: { line: 503, col: 32 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 5: { startLoc: { line: 505, col: 16 }, endLoc: { line: 505, col: 32 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 6: { startLoc: { line: 507, col: 16 }, endLoc: { line: 507, col: 35 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 7: { startLoc: { line: 509, col: 16 }, endLoc: { line: 509, col: 32 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 8: { startLoc: { line: 511, col: 16 }, endLoc: { line: 511, col: 34 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 9: { startLoc: { line: 513, col: 16 }, endLoc: { line: 513, col: 34 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 10: { startLoc: { line: 515, col: 16 }, endLoc: { line: 515, col: 33 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 11: { startLoc: { line: 517, col: 16 }, endLoc: { line: 517, col: 36 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 12: { startLoc: { line: 519, col: 16 }, endLoc: { line: 519, col: 34 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 13: { startLoc: { line: 521, col: 16 }, endLoc: { line: 521, col: 31 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 14: { startLoc: { line: 523, col: 16 }, endLoc: { line: 523, col: 32 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 15: { startLoc: { line: 525, col: 16 }, endLoc: { line: 525, col: 34 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 16: { startLoc: { line: 527, col: 16 }, endLoc: { line: 527, col: 34 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 17: { startLoc: { line: 529, col: 16 }, endLoc: { line: 529, col: 34 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 18: { startLoc: { line: 532, col: 9 }, endLoc: { line: 532, col: 11 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 31 }, 32: { name: "CoverPainter.drawDeco", count: 0, regions: { 0: { startLoc: { line: 538, col: 3 }, endLoc: { line: 561, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 539, col: 31 }, endLoc: { line: 541, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 541, col: 12 }, endLoc: { line: 560, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 541, col: 37 }, endLoc: { line: 543, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 543, col: 12 }, endLoc: { line: 560, col: 6 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 543, col: 38 }, endLoc: { line: 549, col: 6 }, count: 0, ignored: 0 }, 6: { startLoc: { line: 549, col: 12 }, endLoc: { line: 560, col: 6 }, count: 0, ignored: 0 }, 7: { startLoc: { line: 549, col: 40 }, endLoc: { line: 560, col: 6 }, count: 0, ignored: 0 }, 8: { startLoc: { line: 556, col: 7 }, endLoc: { line: 558, col: 8 }, count: 0, ignored: 0 }, 9: { startLoc: { line: 559, col: 7 }, endLoc: { line: 560, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 539, col: 9 }, endLoc: { line: 539, col: 29 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 541, col: 16 }, endLoc: { line: 541, col: 35 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 543, col: 16 }, endLoc: { line: 543, col: 36 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 549, col: 16 }, endLoc: { line: 549, col: 38 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 32 }, 33: { name: "CoverPainter.draw", count: 0, regions: { 0: { startLoc: { line: 566, col: 3 }, endLoc: { line: 620, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 567, col: 27 }, endLoc: { line: 569, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 580, col: 24 }, endLoc: { line: 584, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 585, col: 5 }, endLoc: { line: 587, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 588, col: 33 }, endLoc: { line: 590, col: 6 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 590, col: 12 }, endLoc: { line: 596, col: 6 }, count: 0, ignored: 0 }, 6: { startLoc: { line: 590, col: 35 }, endLoc: { line: 596, col: 6 }, count: 0, ignored: 0 }, 7: { startLoc: { line: 597, col: 52 }, endLoc: { line: 612, col: 6 }, count: 0, ignored: 0 }, 8: { startLoc: { line: 600, col: 25 }, endLoc: { line: 602, col: 8 }, count: 0, ignored: 0 }, 9: { startLoc: { line: 613, col: 49 }, endLoc: { line: 619, col: 6 }, count: 0, ignored: 0 }, 10: { startLoc: { line: 603, col: 7 }, endLoc: { line: 612, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 567, col: 9 }, endLoc: { line: 567, col: 25 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 573, col: 24 }, endLoc: { line: 573, col: 66 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 574, col: 24 }, endLoc: { line: 574, col: 66 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 580, col: 9 }, endLoc: { line: 580, col: 22 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 4: { startLoc: { line: 588, col: 9 }, endLoc: { line: 588, col: 31 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 5: { startLoc: { line: 590, col: 16 }, endLoc: { line: 590, col: 33 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 6: { startLoc: { line: 592, col: 28 }, endLoc: { line: 592, col: 84 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 7: { startLoc: { line: 593, col: 25 }, endLoc: { line: 593, col: 66 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 8: { startLoc: { line: 594, col: 25 }, endLoc: { line: 594, col: 66 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 9: { startLoc: { line: 597, col: 9 }, endLoc: { line: 597, col: 50 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 10: { startLoc: { line: 599, col: 27 }, endLoc: { line: 599, col: 50 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 11: { startLoc: { line: 600, col: 11 }, endLoc: { line: 600, col: 23 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 12: { startLoc: { line: 605, col: 25 }, endLoc: { line: 605, col: 50 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 13: { startLoc: { line: 613, col: 9 }, endLoc: { line: 613, col: 47 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 33 }, 34: { name: "CoverPainter.drawSkin", count: 0, regions: { 0: { startLoc: { line: 625, col: 3 }, endLoc: { line: 642, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 626, col: 27 }, endLoc: { line: 628, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 629, col: 32 }, endLoc: { line: 632, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 639, col: 32 }, endLoc: { line: 641, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 626, col: 9 }, endLoc: { line: 626, col: 25 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 629, col: 9 }, endLoc: { line: 629, col: 30 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 630, col: 36 }, endLoc: { line: 630, col: 85 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 639, col: 9 }, endLoc: { line: 639, col: 30 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 4: { startLoc: { line: 640, col: 61 }, endLoc: { line: 640, col: 128 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 34 } }, exeLine: { 0: 1, 1: 11, 2: 12, 3: 15, 4: 16, 5: 19, 6: 21, 7: 23, 8: 25, 9: 30, 10: 33, 11: 34, 12: 35, 13: 36, 14: 38, 15: 42, 16: 43, 17: 44, 18: 45, 19: 46, 20: 47, 21: 48, 22: 49, 23: 50, 24: 53, 25: 54, 26: 55, 27: 56, 28: 57, 29: 60, 30: 61, 31: 62, 32: 63, 33: 64, 34: 65, 35: 68, 36: 69, 37: 70, 38: 71, 39: 74, 40: 75, 41: 76, 42: 77, 43: 78, 44: 80, 45: 81, 46: 82, 47: 86, 48: 87, 49: 88, 50: 89, 51: 90, 52: 91, 53: 92, 54: 93, 55: 94, 56: 95, 57: 98, 58: 99, 59: 100, 60: 101, 61: 102, 62: 103, 63: 104, 64: 105, 65: 108, 66: 109, 67: 110, 68: 111, 69: 112, 70: 113, 71: 114, 72: 115, 73: 118, 74: 119, 75: 120, 76: 126, 77: 127, 78: 129, 79: 131, 80: 133, 81: 134, 82: 135, 83: 136, 84: 137, 85: 138, 86: 140, 87: 141, 88: 142, 89: 143, 90: 144, 91: 145, 92: 146, 93: 147, 94: 150, 95: 151, 96: 152, 97: 153, 98: 154, 99: 155, 100: 156, 101: 157, 102: 158, 103: 159, 104: 160, 105: 162, 106: 163, 107: 164, 108: 165, 109: 166, 110: 167, 111: 170, 112: 171, 113: 172, 114: 173, 115: 174, 116: 177, 117: 178, 118: 179, 119: 180, 120: 181, 121: 182, 122: 183, 123: 184, 124: 187, 125: 188, 126: 189, 127: 191, 128: 192, 129: 193, 130: 194, 131: 195, 132: 197, 133: 198, 134: 199, 135: 200, 136: 201, 137: 202, 138: 203, 139: 204, 140: 205, 141: 206, 142: 207, 143: 209, 144: 210, 145: 211, 146: 212, 147: 213, 148: 215, 149: 216, 150: 217, 151: 218, 152: 219, 153: 220, 154: 221, 155: 222, 156: 223, 157: 224, 158: 225, 159: 226, 160: 229, 161: 230, 162: 231, 163: 232, 164: 233, 165: 234, 166: 235, 167: 236, 168: 237, 169: 238, 170: 239, 171: 240, 172: 243, 173: 244, 174: 245, 175: 246, 176: 248, 177: 249, 178: 250, 179: 251, 180: 252, 181: 253, 182: 254, 183: 255, 184: 256, 185: 257, 186: 259, 187: 260, 188: 261, 189: 262, 190: 263, 191: 264, 192: 265, 193: 268, 194: 269, 195: 270, 196: 271, 197: 272, 198: 273, 199: 274, 200: 275, 201: 276, 202: 277, 203: 278, 204: 279, 205: 280, 206: 283, 207: 285, 208: 286, 209: 287, 210: 288, 211: 289, 212: 290, 213: 291, 214: 292, 215: 293, 216: 294, 217: 295, 218: 296, 219: 298, 220: 299, 221: 300, 222: 301, 223: 303, 224: 304, 225: 305, 226: 306, 227: 307, 228: 310, 229: 311, 230: 312, 231: 313, 232: 314, 233: 315, 234: 316, 235: 317, 236: 318, 237: 319, 238: 320, 239: 321, 240: 322, 241: 323, 242: 324, 243: 325, 244: 326, 245: 327, 246: 328, 247: 331, 248: 332, 249: 333, 250: 334, 251: 335, 252: 336, 253: 337, 254: 338, 255: 341, 256: 342, 257: 343, 258: 344, 259: 345, 260: 346, 261: 347, 262: 348, 263: 349, 264: 350, 265: 351, 266: 352, 267: 353, 268: 356, 269: 357, 270: 358, 271: 359, 272: 360, 273: 361, 274: 362, 275: 363, 276: 364, 277: 365, 278: 366, 279: 367, 280: 368, 281: 371, 282: 372, 283: 373, 284: 374, 285: 375, 286: 376, 287: 377, 288: 379, 289: 380, 290: 381, 291: 382, 292: 385, 293: 386, 294: 387, 295: 388, 296: 389, 297: 390, 298: 391, 299: 392, 300: 393, 301: 394, 302: 395, 303: 396, 304: 397, 305: 398, 306: 399, 307: 400, 308: 401, 309: 402, 310: 403, 311: 404, 312: 405, 313: 406, 314: 407, 315: 408, 316: 409, 317: 410, 318: 413, 319: 414, 320: 415, 321: 416, 322: 417, 323: 418, 324: 419, 325: 422, 326: 423, 327: 424, 328: 425, 329: 426, 330: 427, 331: 428, 332: 429, 333: 430, 334: 433, 335: 434, 336: 435, 337: 436, 338: 437, 339: 438, 340: 439, 341: 440, 342: 441, 343: 442, 344: 443, 345: 444, 346: 447, 347: 448, 348: 449, 349: 450, 350: 451, 351: 452, 352: 453, 353: 454, 354: 455, 355: 456, 356: 457, 357: 458, 358: 459, 359: 460, 360: 461, 361: 462, 362: 463, 363: 464, 364: 465, 365: 466, 366: 467, 367: 468, 368: 469, 369: 470, 370: 474, 371: 475, 372: 476, 373: 477, 374: 478, 375: 480, 376: 481, 377: 482, 378: 488, 379: 489, 380: 490, 381: 491, 382: 492, 383: 493, 384: 494, 385: 495, 386: 496, 387: 497, 388: 498, 389: 499, 390: 500, 391: 501, 392: 502, 393: 503, 394: 504, 395: 505, 396: 506, 397: 507, 398: 508, 399: 509, 400: 510, 401: 511, 402: 512, 403: 513, 404: 514, 405: 515, 406: 516, 407: 517, 408: 518, 409: 519, 410: 520, 411: 521, 412: 522, 413: 523, 414: 524, 415: 525, 416: 526, 417: 527, 418: 528, 419: 529, 420: 530, 421: 532, 422: 533, 423: 535, 424: 538, 425: 539, 426: 540, 427: 541, 428: 542, 429: 543, 430: 544, 431: 545, 432: 546, 433: 547, 434: 548, 435: 549, 436: 550, 437: 551, 438: 552, 439: 553, 440: 554, 441: 555, 442: 556, 443: 557, 444: 559, 445: 566, 446: 567, 447: 568, 448: 570, 449: 571, 450: 572, 451: 573, 452: 574, 453: 575, 454: 576, 455: 577, 456: 578, 457: 579, 458: 580, 459: 582, 460: 583, 461: 585, 462: 586, 463: 588, 464: 589, 465: 590, 466: 592, 467: 593, 468: 594, 469: 595, 470: 597, 471: 599, 472: 600, 473: 601, 474: 603, 475: 604, 476: 605, 477: 606, 478: 607, 479: 608, 480: 609, 481: 610, 482: 611, 483: 613, 484: 614, 485: 615, 486: 616, 487: 617, 488: 618, 489: 625, 490: 626, 491: 627, 492: 629, 493: 630, 494: 631, 495: 633, 496: 634, 497: 635, 498: 636, 499: 637, 500: 638, 501: 639, 502: 640 } });
/**
 * 封面绘制器：一套 Canvas 代码同时服务 App 内卡片、桌面服务卡片和分享海报（离屏 Canvas 同 API）。
 *
 * 坐标单位由调用方的 Canvas 上下文决定（组件内是 vp，海报是 px），这里只按宽高比例画，
 * 所以同一款封面在 76vp 缩略图和整屏详情页上构图一致。
 * 全部是纯绘制，不读文件、不联网；相册封面由 CoverSurface 用 Image 画，不走这里。
 */
export const COVER_INK_LIGHT: string = '#FFFFFF';
export const COVER_INK_DARK: string = '#3A2A1E';
/** 封面上的文字颜色（浅色封面用深色字，见设计规范 §2.1.1）。 */
export function coverInk(coverId: string): string {
    bjccovmwzrwqin.instrumentFunction(0);
    bjccovmwzrwqin.instrumentRegion(0, 1);
    return coverById(coverId).fg === 'dark' ? (bjccovmwzrwqin.instrumentBranch(0, 0, true), COVER_INK_DARK) : (bjccovmwzrwqin.instrumentBranch(0, 0, false), COVER_INK_LIGHT);
}
export interface CoverDrawOptions {
    /** 已过期：改画灰阶封面（不用整体透明度，避免拉低文字对比度） */
    muted: boolean;
    /** 高图（详情页整屏）：插画挪到右上，给中部的数字让位 */
    tall: boolean;
    /** 底部压暗一层，保证深色封面上的小字可读 */
    legible: boolean;
    /**
     * 字号倍率：系统 Canvas 的 font 字符串里 px 永远是物理像素，页面上的 vp 画布要传屏幕密度，
     * 离屏 PX 画布传 1，两边的装饰 emoji 才一样大。不传按 1 算。
     */
    fontScale?: number;
}
const CREAM: string = '#FFF4E6';
const GOLD: string = '#FFD36E';
const INK: string = '#1A1430';
const TAU: number = Math.PI * 2;
type SceneFn = (ctx: CanvasRenderer) => void;
// ------------------------------------------------------------------ 基础几何（场景坐标 0–100）
function rr(ctx: CanvasRenderer, x: number, y: number, w: number, h: number, r: number): void {
    bjccovmwzrwqin.instrumentFunction(2);
    bjccovmwzrwqin.instrumentRegion(2, 1);
    const radius: number = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
}
function circle(ctx: CanvasRenderer, cx: number, cy: number, r: number, fill: string): void {
    bjccovmwzrwqin.instrumentFunction(3);
    bjccovmwzrwqin.instrumentRegion(3, 1);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();
}
function ellipse(ctx: CanvasRenderer, cx: number, cy: number, rx: number, ry: number, fill: string, rotation: number = 0): void {
    bjccovmwzrwqin.instrumentFunction(4);
    bjccovmwzrwqin.instrumentRegion(4, 1);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, rotation, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();
}
function box(ctx: CanvasRenderer, x: number, y: number, w: number, h: number, r: number, fill: string): void {
    bjccovmwzrwqin.instrumentFunction(5);
    bjccovmwzrwqin.instrumentRegion(5, 1);
    rr(ctx, x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
}
function poly(ctx: CanvasRenderer, pts: number[], fill: string): void {
    bjccovmwzrwqin.instrumentFunction(6);
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i: number = 2; i < pts.length; i += 2) {
        bjccovmwzrwqin.instrumentRegion(6, 1);
        ctx.lineTo(pts[i], pts[i + 1]);
    }
    bjccovmwzrwqin.instrumentRegion(6, 2);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
}
/** 四角星（闪光） */
function sparkle(ctx: CanvasRenderer, cx: number, cy: number, r: number, fill: string): void {
    bjccovmwzrwqin.instrumentFunction(7);
    bjccovmwzrwqin.instrumentRegion(7, 1);
    const k: number = r * 0.28;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx, cy, cx + r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + r);
    ctx.quadraticCurveTo(cx, cy, cx - r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - r);
    ctx.fillStyle = fill;
    ctx.fill();
}
function heart(ctx: CanvasRenderer, cx: number, cy: number, size: number, fill: string): void {
    bjccovmwzrwqin.instrumentFunction(8);
    bjccovmwzrwqin.instrumentRegion(8, 1);
    const s: number = size / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.9);
    ctx.bezierCurveTo(cx - s * 1.5, cy - s * 0.1, cx - s * 0.8, cy - s * 1.1, cx, cy - s * 0.35);
    ctx.bezierCurveTo(cx + s * 0.8, cy - s * 1.1, cx + s * 1.5, cy - s * 0.1, cx, cy + s * 0.9);
    ctx.fillStyle = fill;
    ctx.fill();
}
function line(ctx: CanvasRenderer, x1: number, y1: number, x2: number, y2: number, color: string, width: number): void {
    bjccovmwzrwqin.instrumentFunction(9);
    bjccovmwzrwqin.instrumentRegion(9, 1);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
}
function stars(ctx: CanvasRenderer, pts: number[], fill: string): void {
    bjccovmwzrwqin.instrumentFunction(10);
    for (let i: number = 0; i < pts.length; i += 3) {
        bjccovmwzrwqin.instrumentRegion(10, 1);
        circle(ctx, pts[i], pts[i + 1], pts[i + 2], fill);
    }
}
// ------------------------------------------------------------------ 插画场景
function sceneDesk(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(11);
    bjccovmwzrwqin.instrumentRegion(11, 1);
    stars(ctx, [12, 14, 1.3, 30, 8, 0.9, 84, 10, 1.1, 92, 40, 0.8], 'rgba(255,255,255,0.7)');
    // 台灯的光
    poly(ctx, [16, 40, 44, 76, 2, 76], 'rgba(255,241,201,0.18)');
    // 桌面
    box(ctx, 2, 76, 96, 8, 3, 'rgba(27,31,92,0.36)');
    // 书堆
    box(ctx, 18, 66, 62, 11, 2.5, '#FF6B8B');
    box(ctx, 18, 66, 62, 3, 1.5, '#FF9DB2');
    box(ctx, 24, 56, 50, 11, 2.5, '#4FD1C5');
    box(ctx, 24, 56, 50, 3, 1.5, '#8EE6DC');
    box(ctx, 30, 46, 38, 11, 2.5, GOLD);
    box(ctx, 30, 46, 38, 3, 1.5, '#FFE7A8');
    // 台灯
    line(ctx, 16, 42, 16, 77, CREAM, 2.4);
    box(ctx, 8, 76, 16, 3, 1.5, CREAM);
    ctx.beginPath();
    ctx.moveTo(6, 42);
    ctx.arc(16, 42, 10, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = CREAM;
    ctx.fill();
}
function sceneBooks(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(12);
    bjccovmwzrwqin.instrumentRegion(12, 1);
    sparkle(ctx, 22, 16, 6, 'rgba(255,255,255,0.8)');
    sparkle(ctx, 80, 24, 4, 'rgba(255,255,255,0.5)');
    box(ctx, 12, 74, 74, 12, 2.5, '#FFB347');
    box(ctx, 12, 74, 74, 3, 1.5, '#FFD59E');
    box(ctx, 18, 63, 62, 12, 2.5, '#FF6B8B');
    box(ctx, 18, 63, 62, 3, 1.5, '#FFA5B9');
    box(ctx, 14, 52, 68, 12, 2.5, '#9B7BFF');
    box(ctx, 14, 52, 68, 3, 1.5, '#C9B8FF');
    box(ctx, 24, 41, 50, 12, 2.5, '#4FD1C5');
    box(ctx, 24, 41, 50, 3, 1.5, '#99EEE5');
    // 顶上的一支笔
    ctx.save();
    ctx.translate(50, 33);
    ctx.rotate(-0.25);
    box(ctx, -20, -2.6, 40, 5.2, 2.6, CREAM);
    poly(ctx, [20, -2.6, 27, 0, 20, 2.6], GOLD);
    ctx.restore();
}
function sceneHeart(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(13);
    bjccovmwzrwqin.instrumentRegion(13, 1);
    heart(ctx, 52, 54, 58, 'rgba(255,255,255,0.28)');
    heart(ctx, 78, 26, 18, 'rgba(255,255,255,0.9)');
    heart(ctx, 22, 78, 11, 'rgba(255,255,255,0.6)');
    sparkle(ctx, 18, 30, 5, 'rgba(255,255,255,0.7)');
}
function sceneLetter(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(14);
    bjccovmwzrwqin.instrumentRegion(14, 1);
    heart(ctx, 20, 22, 12, 'rgba(255,255,255,0.8)');
    heart(ctx, 82, 16, 8, 'rgba(255,255,255,0.6)');
    box(ctx, 14, 40, 72, 42, 4, '#FFFDF8');
    poly(ctx, [16, 42, 50, 66, 84, 42, 84, 40, 16, 40], '#F3DFCF');
    heart(ctx, 50, 56, 18, '#D62F6B');
    line(ctx, 14, 82, 30, 66, '#EBD3BF', 1.2);
    line(ctx, 86, 82, 70, 66, '#EBD3BF', 1.2);
}
function sceneCake(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(15);
    ellipse(ctx, 50, 86, 38, 5, 'rgba(255,255,255,0.65)');
    box(ctx, 18, 62, 64, 22, 6, '#FFF6EA');
    // 底层淋面
    ctx.beginPath();
    ctx.moveTo(18, 66);
    for (let i: number = 0; i <= 8; i++) {
        bjccovmwzrwqin.instrumentRegion(15, 1);
        const x: number = 18 + i * 8;
        ctx.arc(x, 66, 4, Math.PI, 0, i % 2 === 0);
    }
    ctx.lineTo(82, 62);
    ctx.lineTo(18, 62);
    ctx.closePath();
    ctx.fillStyle = '#FF7EA0';
    ctx.fill();
    box(ctx, 30, 42, 40, 20, 5, '#FFE2C6');
    ctx.beginPath();
    ctx.moveTo(30, 47);
    for (let i: number = 0; i <= 5; i++) {
        bjccovmwzrwqin.instrumentRegion(15, 2);
        const x: number = 30 + i * 8;
        ctx.arc(x, 47, 4, Math.PI, 0, i % 2 === 0);
    }
    bjccovmwzrwqin.instrumentRegion(15, 3);
    ctx.lineTo(70, 42);
    ctx.lineTo(30, 42);
    ctx.closePath();
    ctx.fillStyle = '#D62F6B';
    ctx.fill();
    // 蜡烛
    box(ctx, 38, 26, 5, 17, 2, '#FFFDF8');
    box(ctx, 47.5, 22, 5, 21, 2, '#FFFDF8');
    box(ctx, 57, 26, 5, 17, 2, '#FFFDF8');
    ellipse(ctx, 40.5, 20, 3, 5, GOLD);
    ellipse(ctx, 50, 15, 3, 5, GOLD);
    ellipse(ctx, 59.5, 20, 3, 5, GOLD);
    ellipse(ctx, 40.5, 21, 1.3, 2.6, '#FF7A45');
    ellipse(ctx, 50, 16, 1.3, 2.6, '#FF7A45');
    ellipse(ctx, 59.5, 21, 1.3, 2.6, '#FF7A45');
    circle(ctx, 22, 34, 2, '#D62F6B');
    circle(ctx, 80, 30, 2.4, GOLD);
    circle(ctx, 74, 48, 1.6, '#FF7EA0');
}
function sceneGift(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(16);
    bjccovmwzrwqin.instrumentRegion(16, 1);
    circle(ctx, 16, 20, 2.2, GOLD);
    circle(ctx, 84, 16, 1.8, '#FF9DB2');
    circle(ctx, 88, 34, 2.4, CREAM);
    sparkle(ctx, 14, 40, 5, 'rgba(255,255,255,0.8)');
    box(ctx, 20, 46, 60, 38, 5, '#FF8FA3');
    box(ctx, 46, 46, 8, 38, 0, CREAM);
    box(ctx, 16, 36, 68, 12, 4, '#FF6B8B');
    box(ctx, 46, 36, 8, 12, 0, CREAM);
    ellipse(ctx, 41, 30, 8, 5.5, CREAM, -0.5);
    ellipse(ctx, 59, 30, 8, 5.5, CREAM, 0.5);
    circle(ctx, 50, 33, 3.2, '#FFD36E');
}
function sceneLantern(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(17);
    line(ctx, 50, 0, 50, 13, GOLD, 1.8);
    box(ctx, 36, 13, 28, 7, 2.5, GOLD);
    ellipse(ctx, 50, 47, 25, 27, '#FF6A57');
    // 竹骨
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(50, 47, 25, 27, 0, 0, TAU);
    ctx.clip();
    for (const dx of [-13, 0, 13]) {
        bjccovmwzrwqin.instrumentRegion(17, 1);
        ctx.beginPath();
        ctx.ellipse(50 + dx, 47, 6, 27, 0, 0, TAU);
        ctx.strokeStyle = 'rgba(255,208,188,0.4)';
        ctx.lineWidth = 1.3;
        ctx.stroke();
    }
    bjccovmwzrwqin.instrumentRegion(17, 2);
    ctx.restore();
    ellipse(ctx, 40, 36, 7, 12, 'rgba(255,255,255,0.2)', -0.5);
    box(ctx, 38, 72, 24, 7, 2.5, GOLD);
    line(ctx, 50, 79, 50, 88, GOLD, 1.8);
    poly(ctx, [45, 86, 55, 86, 52, 98, 48, 98], GOLD);
    sparkle(ctx, 20, 22, 5, 'rgba(255,211,110,0.8)');
    sparkle(ctx, 82, 60, 4, 'rgba(255,211,110,0.8)');
}
function sceneMoon(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(18);
    bjccovmwzrwqin.instrumentRegion(18, 1);
    stars(ctx, [14, 14, 1.4, 30, 30, 0.9, 86, 14, 1.1, 12, 46, 0.8, 90, 44, 1.3, 76, 8, 0.7], 'rgba(255,255,255,0.8)');
    const glow: CanvasGradient = ctx.createRadialGradient(58, 40, 14, 58, 40, 36);
    glow.addColorStop(0, 'rgba(255,241,201,0.4)');
    glow.addColorStop(1, 'rgba(255,241,201,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 100, 100);
    circle(ctx, 58, 40, 22, '#FFF1C9');
    circle(ctx, 50, 34, 4.2, '#E8D49C');
    circle(ctx, 64, 46, 3, '#E8D49C');
    circle(ctx, 66, 30, 2, '#E8D49C');
    box(ctx, 10, 68, 46, 11, 5.5, 'rgba(255,255,255,0.3)');
    box(ctx, 44, 80, 46, 10, 5, 'rgba(255,255,255,0.25)');
}
function scenePayday(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(19);
    // 钞票
    ctx.save();
    ctx.translate(52, 44);
    ctx.rotate(-0.12);
    box(ctx, -34, -15, 68, 30, 3, '#F2FFF9');
    rr(ctx, -30, -11, 60, 22, 2);
    ctx.strokeStyle = '#7CC4A0';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    circle(ctx, 0, 0, 7, '#7CC4A0');
    box(ctx, -6.5, -1.3, 13, 2.6, 1.3, '#F2FFF9');
    box(ctx, -1.3, -6.5, 2.6, 13, 1.3, '#F2FFF9');
    ctx.restore();
    // 硬币堆
    for (const y of [80, 73, 66]) {
        bjccovmwzrwqin.instrumentRegion(19, 1);
        ellipse(ctx, 36, y, 15, 6, '#D9961F');
        ellipse(ctx, 36, y - 2.2, 15, 6, GOLD);
        ellipse(ctx, 36, y - 2.2, 10, 3.8, '#FFB93E');
    }
    bjccovmwzrwqin.instrumentRegion(19, 2);
    ellipse(ctx, 74, 80, 13, 5, '#D9961F');
    ellipse(ctx, 74, 78, 13, 5, GOLD);
    ellipse(ctx, 74, 78, 8.5, 3.2, '#FFB93E');
    sparkle(ctx, 20, 26, 5, 'rgba(255,255,255,0.7)');
    circle(ctx, 90, 60, 2, 'rgba(255,255,255,0.7)');
}
function sceneCoffee(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(20);
    bjccovmwzrwqin.instrumentRegion(20, 1);
    ctx.beginPath();
    ctx.moveTo(38, 36);
    ctx.bezierCurveTo(30, 26, 46, 22, 38, 10);
    ctx.moveTo(52, 36);
    ctx.bezierCurveTo(44, 26, 60, 22, 52, 10);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(64, 56, 9, -Math.PI / 2, Math.PI / 2);
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = 4;
    ctx.stroke();
    box(ctx, 24, 42, 42, 32, 9, CREAM);
    ellipse(ctx, 45, 43, 19, 4.5, '#8B5A3C');
    ellipse(ctx, 45, 43, 13, 2.8, '#B97A50');
    ellipse(ctx, 45, 78, 27, 5, 'rgba(255,244,230,0.7)');
}
function planeBody(ctx: CanvasRenderer, x: number, y: number, scale: number, alpha: string): void {
    bjccovmwzrwqin.instrumentFunction(21);
    bjccovmwzrwqin.instrumentRegion(21, 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    poly(ctx, [0, 0, -46, 22, -28, 26], 'rgba(255,255,255,0.95)');
    poly(ctx, [0, 0, -28, 26, -24, 40], alpha);
    poly(ctx, [0, 0, -28, 26, -30, 22], 'rgba(184,200,255,0.5)');
    ctx.restore();
}
function scenePlane(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(22);
    bjccovmwzrwqin.instrumentRegion(22, 1);
    box(ctx, 8, 70, 40, 12, 6, 'rgba(255,255,255,0.3)');
    box(ctx, 40, 82, 44, 10, 5, 'rgba(255,255,255,0.25)');
    box(ctx, 56, 12, 32, 10, 5, 'rgba(255,255,255,0.2)');
    ctx.beginPath();
    ctx.moveTo(10, 60);
    ctx.bezierCurveTo(24, 44, 30, 70, 44, 50);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.setLineDash([]);
    planeBody(ctx, 84, 34, 1, 'rgba(255,255,255,0.5)');
}
function sceneMountain(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(23);
    bjccovmwzrwqin.instrumentRegion(23, 1);
    circle(ctx, 22, 26, 8, GOLD);
    poly(ctx, [4, 82, 38, 24, 70, 82], '#3C8574');
    poly(ctx, [32, 38, 38, 24, 44, 38, 41, 36, 38, 40, 35, 36], 'rgba(255,244,230,0.9)');
    poly(ctx, [40, 82, 72, 34, 102, 82], '#2E6B5E');
    poly(ctx, [64, 45, 72, 34, 80, 45, 76, 42, 72, 47, 68, 42], 'rgba(255,244,230,0.95)');
    ctx.beginPath();
    ctx.moveTo(56, 82);
    ctx.bezierCurveTo(62, 74, 54, 68, 68, 60);
    ctx.strokeStyle = 'rgba(244,234,216,0.9)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.stroke();
}
function sceneWindow(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(24);
    bjccovmwzrwqin.instrumentRegion(24, 1);
    box(ctx, 18, 12, 64, 58, 6, 'rgba(255,255,255,0.65)');
    box(ctx, 23, 17, 54, 48, 3, '#FFE6C2');
    circle(ctx, 64, 30, 7, '#FF9E5E');
    box(ctx, 20, 34, 60, 3, 0, 'rgba(255,255,255,0.65)');
    box(ctx, 48, 17, 3, 48, 0, 'rgba(255,255,255,0.65)');
    box(ctx, 12, 70, 76, 6, 3, 'rgba(255,255,255,0.8)');
    // 盆栽
    poly(ctx, [26, 70, 40, 70, 37, 82, 29, 82], '#C96F45');
    ellipse(ctx, 29, 62, 4.5, 9, '#4E8F5B', -0.5);
    ellipse(ctx, 37, 61, 4.5, 10, '#63A872', 0.45);
    ellipse(ctx, 33, 58, 4, 9, '#7BC08A', 0);
}
function sceneTea(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(25);
    bjccovmwzrwqin.instrumentRegion(25, 1);
    ctx.beginPath();
    ctx.moveTo(34, 32);
    ctx.bezierCurveTo(26, 22, 42, 18, 34, 6);
    ctx.moveTo(50, 32);
    ctx.bezierCurveTo(42, 22, 58, 18, 50, 6);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(20, 44);
    ctx.lineTo(68, 44);
    ctx.bezierCurveTo(68, 68, 20, 68, 20, 44);
    ctx.closePath();
    ctx.fillStyle = '#FFFBF4';
    ctx.fill();
    ellipse(ctx, 44, 45, 21, 5, '#D08A4A');
    ellipse(ctx, 44, 45, 12, 2.6, '#B56B30');
    ctx.beginPath();
    ctx.arc(68, 52, 8, -Math.PI / 2.4, Math.PI / 2.4);
    ctx.strokeStyle = '#FFFBF4';
    ctx.lineWidth = 3.6;
    ctx.stroke();
    ellipse(ctx, 44, 72, 28, 5.5, 'rgba(255,251,244,0.9)');
    ellipse(ctx, 86, 22, 5, 2.4, 'rgba(255,255,255,0.2)', -0.6);
}
function sceneFlag(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(26);
    bjccovmwzrwqin.instrumentRegion(26, 1);
    ellipse(ctx, 50, 104, 48, 28, '#2A7050');
    line(ctx, 50, 14, 50, 74, 'rgba(255,255,255,0.95)', 3);
    poly(ctx, [50, 14, 80, 22, 50, 32], GOLD);
    sparkle(ctx, 22, 30, 6, 'rgba(255,255,255,0.8)');
    sparkle(ctx, 82, 46, 4, 'rgba(255,255,255,0.5)');
    circle(ctx, 70, 14, 1.6, 'rgba(255,255,255,0.6)');
}
function sceneTarget(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(27);
    bjccovmwzrwqin.instrumentRegion(27, 1);
    circle(ctx, 46, 54, 27, 'rgba(255,255,255,0.2)');
    circle(ctx, 46, 54, 20, '#FF6B57');
    circle(ctx, 46, 54, 13, 'rgba(255,255,255,0.95)');
    circle(ctx, 46, 54, 6.5, GOLD);
    line(ctx, 92, 8, 50, 50, '#FFF4E6', 3);
    poly(ctx, [92, 8, 80, 10, 90, 20], GOLD);
    line(ctx, 50, 50, 46, 54, INK, 1.6);
    sparkle(ctx, 18, 24, 5, 'rgba(255,255,255,0.7)');
}
function sceneGalaxy(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(28);
    bjccovmwzrwqin.instrumentRegion(28, 1);
    const glow: CanvasGradient = ctx.createRadialGradient(80, 18, 4, 80, 18, 40);
    glow.addColorStop(0, 'rgba(185,168,255,0.4)');
    glow.addColorStop(1, 'rgba(185,168,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 100, 100);
    ellipse(ctx, 50, 52, 52, 13, 'rgba(139,123,255,0.24)', -0.5);
    ellipse(ctx, 50, 52, 44, 7, 'rgba(224,212,255,0.2)', -0.5);
    stars(ctx, [12, 12, 1.2, 26, 30, 0.8, 40, 14, 1.5, 62, 22, 0.9, 86, 34, 1.1, 18, 60, 1, 36, 78, 1.3, 66, 70, 0.9,
        84, 84, 1.2, 74, 48, 0.7, 52, 40, 0.8], 'rgba(255,255,255,0.9)');
    sparkle(ctx, 30, 48, 5, '#FFFFFF');
    sparkle(ctx, 70, 30, 4, '#E6D9FF');
}
function sceneMeteor(ctx: CanvasRenderer): void {
    bjccovmwzrwqin.instrumentFunction(29);
    bjccovmwzrwqin.instrumentRegion(29, 1);
    stars(ctx, [14, 20, 1.2, 34, 8, 0.9, 54, 30, 1.4, 76, 14, 1, 90, 40, 1.1, 20, 56, 0.9, 44, 70, 1.2, 68, 84, 1, 86, 66, 0.8], 'rgba(255,255,255,0.9)');
    const tail1: CanvasGradient = ctx.createLinearGradient(88, 8, 46, 50);
    tail1.addColorStop(0, 'rgba(255,255,255,0.95)');
    tail1.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.beginPath();
    ctx.moveTo(88, 8);
    ctx.lineTo(46, 50);
    ctx.strokeStyle = tail1;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
    circle(ctx, 88, 8, 2.6, '#FFFFFF');
    const tail2: CanvasGradient = ctx.createLinearGradient(64, 22, 34, 52);
    tail2.addColorStop(0, 'rgba(255,255,255,0.8)');
    tail2.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.beginPath();
    ctx.moveTo(64, 22);
    ctx.lineTo(34, 52);
    ctx.strokeStyle = tail2;
    ctx.lineWidth = 2;
    ctx.stroke();
    sparkle(ctx, 26, 30, 5, 'rgba(255,255,255,0.8)');
}
/** 杂志刊：细横线纹理，靠 CoverPainter 铺满整张封面。 */
function scenePaper(ctx: CanvasRenderer, w: number, h: number): void {
    bjccovmwzrwqin.instrumentFunction(30);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    const step: number = Math.max(5, h / 46);
    for (let y: number = 0; y < h; y += step) {
        bjccovmwzrwqin.instrumentRegion(30, 1);
        ctx.fillRect(0, y, w, 1);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let x: number = step * 0.5; x < w; x += step) {
        bjccovmwzrwqin.instrumentRegion(30, 2);
        ctx.fillRect(x, 0, 1, h);
    }
}
// ------------------------------------------------------------------ 对外
export class CoverPainter {
    private static drawScene(ctx: CanvasRenderer, scene: string, x: number, y: number, size: number): void {
        bjccovmwzrwqin.instrumentFunction(31);
        ctx.save();
        ctx.translate(x, y);
        const u: number = size / 100;
        ctx.scale(u, u);
        let fn: SceneFn | null = null;
        if (scene === 'desk') {
            bjccovmwzrwqin.instrumentBranch(31, 0, true);
            bjccovmwzrwqin.instrumentRegion(31, 1);
            fn = sceneDesk;
        }
        else {
            bjccovmwzrwqin.instrumentBranch(31, 0, false);
            bjccovmwzrwqin.instrumentRegion(31, 2);
            if (scene === 'books') {
                bjccovmwzrwqin.instrumentBranch(31, 1, true);
                bjccovmwzrwqin.instrumentRegion(31, 3);
                fn = sceneBooks;
            }
            else {
                bjccovmwzrwqin.instrumentBranch(31, 1, false);
                bjccovmwzrwqin.instrumentRegion(31, 4);
                if (scene === 'heart') {
                    bjccovmwzrwqin.instrumentBranch(31, 2, true);
                    bjccovmwzrwqin.instrumentRegion(31, 5);
                    fn = sceneHeart;
                }
                else {
                    bjccovmwzrwqin.instrumentBranch(31, 2, false);
                    bjccovmwzrwqin.instrumentRegion(31, 6);
                    if (scene === 'letter') {
                        bjccovmwzrwqin.instrumentBranch(31, 3, true);
                        bjccovmwzrwqin.instrumentRegion(31, 7);
                        fn = sceneLetter;
                    }
                    else {
                        bjccovmwzrwqin.instrumentBranch(31, 3, false);
                        bjccovmwzrwqin.instrumentRegion(31, 8);
                        if (scene === 'cake') {
                            bjccovmwzrwqin.instrumentBranch(31, 4, true);
                            bjccovmwzrwqin.instrumentRegion(31, 9);
                            fn = sceneCake;
                        }
                        else {
                            bjccovmwzrwqin.instrumentBranch(31, 4, false);
                            bjccovmwzrwqin.instrumentRegion(31, 10);
                            if (scene === 'gift') {
                                bjccovmwzrwqin.instrumentBranch(31, 5, true);
                                bjccovmwzrwqin.instrumentRegion(31, 11);
                                fn = sceneGift;
                            }
                            else {
                                bjccovmwzrwqin.instrumentBranch(31, 5, false);
                                bjccovmwzrwqin.instrumentRegion(31, 12);
                                if (scene === 'lantern') {
                                    bjccovmwzrwqin.instrumentBranch(31, 6, true);
                                    bjccovmwzrwqin.instrumentRegion(31, 13);
                                    fn = sceneLantern;
                                }
                                else {
                                    bjccovmwzrwqin.instrumentBranch(31, 6, false);
                                    bjccovmwzrwqin.instrumentRegion(31, 14);
                                    if (scene === 'moon') {
                                        bjccovmwzrwqin.instrumentBranch(31, 7, true);
                                        bjccovmwzrwqin.instrumentRegion(31, 15);
                                        fn = sceneMoon;
                                    }
                                    else {
                                        bjccovmwzrwqin.instrumentBranch(31, 7, false);
                                        bjccovmwzrwqin.instrumentRegion(31, 16);
                                        if (scene === 'payday') {
                                            bjccovmwzrwqin.instrumentBranch(31, 8, true);
                                            bjccovmwzrwqin.instrumentRegion(31, 17);
                                            fn = scenePayday;
                                        }
                                        else {
                                            bjccovmwzrwqin.instrumentBranch(31, 8, false);
                                            bjccovmwzrwqin.instrumentRegion(31, 18);
                                            if (scene === 'coffee') {
                                                bjccovmwzrwqin.instrumentBranch(31, 9, true);
                                                bjccovmwzrwqin.instrumentRegion(31, 19);
                                                fn = sceneCoffee;
                                            }
                                            else {
                                                bjccovmwzrwqin.instrumentBranch(31, 9, false);
                                                bjccovmwzrwqin.instrumentRegion(31, 20);
                                                if (scene === 'plane') {
                                                    bjccovmwzrwqin.instrumentBranch(31, 10, true);
                                                    bjccovmwzrwqin.instrumentRegion(31, 21);
                                                    fn = scenePlane;
                                                }
                                                else {
                                                    bjccovmwzrwqin.instrumentBranch(31, 10, false);
                                                    bjccovmwzrwqin.instrumentRegion(31, 22);
                                                    if (scene === 'mountain') {
                                                        bjccovmwzrwqin.instrumentBranch(31, 11, true);
                                                        bjccovmwzrwqin.instrumentRegion(31, 23);
                                                        fn = sceneMountain;
                                                    }
                                                    else {
                                                        bjccovmwzrwqin.instrumentBranch(31, 11, false);
                                                        bjccovmwzrwqin.instrumentRegion(31, 24);
                                                        if (scene === 'window') {
                                                            bjccovmwzrwqin.instrumentBranch(31, 12, true);
                                                            bjccovmwzrwqin.instrumentRegion(31, 25);
                                                            fn = sceneWindow;
                                                        }
                                                        else {
                                                            bjccovmwzrwqin.instrumentBranch(31, 12, false);
                                                            bjccovmwzrwqin.instrumentRegion(31, 26);
                                                            if (scene === 'tea') {
                                                                bjccovmwzrwqin.instrumentBranch(31, 13, true);
                                                                bjccovmwzrwqin.instrumentRegion(31, 27);
                                                                fn = sceneTea;
                                                            }
                                                            else {
                                                                bjccovmwzrwqin.instrumentBranch(31, 13, false);
                                                                bjccovmwzrwqin.instrumentRegion(31, 28);
                                                                if (scene === 'flag') {
                                                                    bjccovmwzrwqin.instrumentBranch(31, 14, true);
                                                                    bjccovmwzrwqin.instrumentRegion(31, 29);
                                                                    fn = sceneFlag;
                                                                }
                                                                else {
                                                                    bjccovmwzrwqin.instrumentBranch(31, 14, false);
                                                                    bjccovmwzrwqin.instrumentRegion(31, 30);
                                                                    if (scene === 'target') {
                                                                        bjccovmwzrwqin.instrumentBranch(31, 15, true);
                                                                        bjccovmwzrwqin.instrumentRegion(31, 31);
                                                                        fn = sceneTarget;
                                                                    }
                                                                    else {
                                                                        bjccovmwzrwqin.instrumentBranch(31, 15, false);
                                                                        bjccovmwzrwqin.instrumentRegion(31, 32);
                                                                        if (scene === 'galaxy') {
                                                                            bjccovmwzrwqin.instrumentBranch(31, 16, true);
                                                                            bjccovmwzrwqin.instrumentRegion(31, 33);
                                                                            fn = sceneGalaxy;
                                                                        }
                                                                        else {
                                                                            bjccovmwzrwqin.instrumentBranch(31, 16, false);
                                                                            bjccovmwzrwqin.instrumentRegion(31, 34);
                                                                            if (scene === 'meteor') {
                                                                                bjccovmwzrwqin.instrumentBranch(31, 17, true);
                                                                                bjccovmwzrwqin.instrumentRegion(31, 35);
                                                                                fn = sceneMeteor;
                                                                            }
                                                                            else {
                                                                                bjccovmwzrwqin.instrumentBranch(31, 17, false);
                                                                            }
                                                                        }
                                                                    }
                                                                }
                                                            }
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        if (fn) {
            bjccovmwzrwqin.instrumentBranch(31, 18, true);
            bjccovmwzrwqin.instrumentRegion(31, 36);
            fn(ctx);
        }
        else {
            bjccovmwzrwqin.instrumentBranch(31, 18, false);
        }
        bjccovmwzrwqin.instrumentRegion(31, 37);
        ctx.restore();
    }
    private static drawDeco(ctx: CanvasRenderer, deco: DecoSpec, w: number, h: number, min: number): void {
        bjccovmwzrwqin.instrumentFunction(32);
        if (deco.kind === 'blob') {
            bjccovmwzrwqin.instrumentBranch(32, 0, true);
            bjccovmwzrwqin.instrumentRegion(32, 1);
            circle(ctx, deco.x / 100 * w, deco.y / 100 * h, deco.size * min / 2, deco.color);
        }
        else {
            bjccovmwzrwqin.instrumentBranch(32, 0, false);
            bjccovmwzrwqin.instrumentRegion(32, 2);
            if (deco.kind === 'dot') {
                bjccovmwzrwqin.instrumentBranch(32, 1, true);
                bjccovmwzrwqin.instrumentRegion(32, 3);
                circle(ctx, deco.x / 100 * w, deco.y / 100 * h, Math.max(1.2, deco.size * min / 2), deco.color);
            }
            else {
                bjccovmwzrwqin.instrumentBranch(32, 1, false);
                bjccovmwzrwqin.instrumentRegion(32, 4);
                if (deco.kind === 'ring') {
                    bjccovmwzrwqin.instrumentBranch(32, 2, true);
                    bjccovmwzrwqin.instrumentRegion(32, 5);
                    ctx.beginPath();
                    ctx.arc(deco.x / 100 * w, deco.y / 100 * h, deco.size * min / 2, 0, TAU);
                    ctx.strokeStyle = deco.color;
                    ctx.lineWidth = Math.max(1.5, min * 0.018);
                    ctx.stroke();
                }
                else {
                    bjccovmwzrwqin.instrumentBranch(32, 2, false);
                    bjccovmwzrwqin.instrumentRegion(32, 6);
                    if (deco.kind === 'stripe') {
                        bjccovmwzrwqin.instrumentBranch(32, 3, true);
                        bjccovmwzrwqin.instrumentRegion(32, 7);
                        const period: number = min * 0.2;
                        const half: number = (w + h) / 2;
                        ctx.save();
                        ctx.translate(w / 2, h / 2);
                        ctx.rotate(-Math.PI / 4);
                        ctx.fillStyle = deco.color;
                        for (let x: number = -half; x < half; x += period) {
                            bjccovmwzrwqin.instrumentRegion(32, 8);
                            ctx.fillRect(x, -half, period / 2, half * 2);
                        }
                        bjccovmwzrwqin.instrumentRegion(32, 9);
                        ctx.restore();
                    }
                    else /**
                     * 画一张封面，铺满整个画布（相当于 objectFit: Cover 的拉伸，但因为是矢量所以不糊）。
                     */ {
                        bjccovmwzrwqin.instrumentBranch(32, 3, false);
                    }
                }
            }
        }
    }
    /**
     * 画一张封面，铺满整个画布（相当于 objectFit: Cover 的拉伸，但因为是矢量所以不糊）。
     */
    static draw(ctx: CanvasRenderer, w: number, h: number, coverId: string, options: CoverDrawOptions): void {
        bjccovmwzrwqin.instrumentFunction(33);
        if (w <= 0 || h <= 0) {
            bjccovmwzrwqin.instrumentBranch(33, 0, true);
            bjccovmwzrwqin.instrumentRegion(33, 1);
            return;
        }
        else {
            bjccovmwzrwqin.instrumentBranch(33, 0, false);
        }
        const spec: CoverSpec = coverById(coverId);
        const min: number = Math.min(w, h);
        ctx.clearRect(0, 0, w, h);
        const c0: string = options.muted ? (bjccovmwzrwqin.instrumentBranch(33, 1, true), '#CFC9C1') : (bjccovmwzrwqin.instrumentBranch(33, 1, false), spec.colors[0]);
        const c1: string = options.muted ? (bjccovmwzrwqin.instrumentBranch(33, 2, true), '#A39C94') : (bjccovmwzrwqin.instrumentBranch(33, 2, false), spec.colors[1]);
        const bg: CanvasGradient = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, c0);
        bg.addColorStop(1, c1);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        if (options.muted) {
            bjccovmwzrwqin.instrumentBranch(33, 3, true);
            bjccovmwzrwqin.instrumentRegion(33, 2);
            // 灰阶封面只留一个淡白圆斑，保持层次但不再抢眼
            circle(ctx, w * 0.8, h * 0.26, min * 0.14, 'rgba(255,255,255,0.2)');
            return;
        }
        else {
            bjccovmwzrwqin.instrumentBranch(33, 3, false);
        }
        for (const deco of spec.deco) {
            bjccovmwzrwqin.instrumentRegion(33, 3);
            CoverPainter.drawDeco(ctx, deco, w, h, min);
        }
        if (spec.scene === 'paper') {
            bjccovmwzrwqin.instrumentBranch(33, 4, true);
            bjccovmwzrwqin.instrumentRegion(33, 4);
            scenePaper(ctx, w, h);
        }
        else {
            bjccovmwzrwqin.instrumentBranch(33, 4, false);
            bjccovmwzrwqin.instrumentRegion(33, 5);
            if (spec.scene !== '') {
                bjccovmwzrwqin.instrumentBranch(33, 5, true);
                bjccovmwzrwqin.instrumentRegion(33, 6);
                // 插画贴右下角，略出血；高图挪到右上，把中部留给大数字
                const size: number = options.tall ? (bjccovmwzrwqin.instrumentBranch(33, 6, true), Math.min(w * 0.74, h * 0.56)) : (bjccovmwzrwqin.instrumentBranch(33, 6, false), min * 1.04);
                const x: number = options.tall ? (bjccovmwzrwqin.instrumentBranch(33, 7, true), w * 0.24) : (bjccovmwzrwqin.instrumentBranch(33, 7, false), w - size * 0.88);
                const y: number = options.tall ? (bjccovmwzrwqin.instrumentBranch(33, 8, true), h * 0.06) : (bjccovmwzrwqin.instrumentBranch(33, 8, false), h - size * 0.93);
                CoverPainter.drawScene(ctx, spec.scene, x, y, size);
            }
            else {
                bjccovmwzrwqin.instrumentBranch(33, 5, false);
            }
        }
        if (spec.kind === 'base' && spec.emoji !== '') {
            bjccovmwzrwqin.instrumentBranch(33, 9, true);
            bjccovmwzrwqin.instrumentRegion(33, 7);
            // 右下角出水的大号淡 emoji。小卡片上占满，大封面（详情页 / 海报）按比例收小，免得抢数字
            let ratio: number = min >= 480 ? (bjccovmwzrwqin.instrumentBranch(33, 10, true), 0.4) : (bjccovmwzrwqin.instrumentBranch(33, 10, false), 0.74);
            if (options.tall) {
                bjccovmwzrwqin.instrumentBranch(33, 11, true);
                bjccovmwzrwqin.instrumentRegion(33, 8);
                ratio = 0.3;
            }
            else {
                bjccovmwzrwqin.instrumentBranch(33, 11, false);
            }
            bjccovmwzrwqin.instrumentRegion(33, 10);
            const emojiSize: number = min * ratio;
            ctx.save();
            ctx.globalAlpha = options.tall ? (bjccovmwzrwqin.instrumentBranch(33, 12, true), 0.2) : (bjccovmwzrwqin.instrumentBranch(33, 12, false), 0.24);
            ctx.fillStyle = COVER_INK_LIGHT;
            ctx.font = `${Math.round(emojiSize * (options.fontScale ?? 1))}px sans-serif`;
            ctx.textAlign = 'right';
            ctx.textBaseline = 'alphabetic';
            ctx.fillText(spec.emoji, w + emojiSize * 0.06, h + emojiSize * 0.1);
            ctx.restore();
        }
        else {
            bjccovmwzrwqin.instrumentBranch(33, 9, false);
        }
        if (options.legible && spec.fg === 'light') {
            bjccovmwzrwqin.instrumentBranch(33, 13, true);
            bjccovmwzrwqin.instrumentRegion(33, 9);
            const shade: CanvasGradient = ctx.createLinearGradient(0, h * 0.3, 0, h);
            shade.addColorStop(0, 'rgba(0,0,0,0)');
            shade.addColorStop(1, 'rgba(0,0,0,0.25)');
            ctx.fillStyle = shade;
            ctx.fillRect(0, h * 0.3, w, h * 0.7);
        }
        else /**
         * 画桌面卡片的皮肤底。「跟随封面」直接画事件封面，其余是纯色 / 渐变。
         */ {
            bjccovmwzrwqin.instrumentBranch(33, 13, false);
        }
    }
    /**
     * 画桌面卡片的皮肤底。「跟随封面」直接画事件封面，其余是纯色 / 渐变。
     */
    static drawSkin(ctx: CanvasRenderer, w: number, h: number, skin: CardSkin, eventCoverId: string): void {
        bjccovmwzrwqin.instrumentFunction(34);
        if (w <= 0 || h <= 0) {
            bjccovmwzrwqin.instrumentBranch(34, 0, true);
            bjccovmwzrwqin.instrumentRegion(34, 1);
            return;
        }
        else {
            bjccovmwzrwqin.instrumentBranch(34, 0, false);
        }
        if (skin.kind === 'cover') {
            bjccovmwzrwqin.instrumentBranch(34, 1, true);
            bjccovmwzrwqin.instrumentRegion(34, 2);
            CoverPainter.draw(ctx, w, h, skin.coverId !== '' ? (bjccovmwzrwqin.instrumentBranch(34, 2, true), skin.coverId) : (bjccovmwzrwqin.instrumentBranch(34, 2, false), eventCoverId), { muted: false, tall: false, legible: true });
            return;
        }
        else {
            bjccovmwzrwqin.instrumentBranch(34, 1, false);
        }
        ctx.clearRect(0, 0, w, h);
        const bg: CanvasGradient = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, skin.colors[0]);
        bg.addColorStop(1, skin.colors[1]);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        if (skin.kind === 'solid') {
            bjccovmwzrwqin.instrumentBranch(34, 3, true);
            bjccovmwzrwqin.instrumentRegion(34, 3);
            circle(ctx, w * 0.84, h * 0.2, Math.min(w, h) * 0.16, skin.fg === 'light' ? (bjccovmwzrwqin.instrumentBranch(34, 4, true), 'rgba(255,255,255,0.08)') : (bjccovmwzrwqin.instrumentBranch(34, 4, false), 'rgba(0,0,0,0.05)'));
        }
        else {
            bjccovmwzrwqin.instrumentBranch(34, 3, false);
        }
    }
}
