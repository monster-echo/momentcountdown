import type AbilityConstant from "@ohos:app.ability.AbilityConstant";
import UIAbility from "@ohos:app.ability.UIAbility";
import type Want from "@ohos:app.ability.Want";
import type window from "@ohos:window";
import hilog from "@ohos:hilog";
import { ThemeManager } from "@normalized:N&&&entry/src/main/ets/common/ThemeManager&";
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
let bjccovmwzrwr6e = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/cardeditability/CardEditAbility.ets", hash: "472f6b3513a5f0f6d127b806e0163eb73d305192bc54ef75b53bff853b4cc332", lineCnt: 54, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "CardEditAbility.readFormId", count: 0, regions: { 0: { startLoc: { line: 14, col: 3 }, endLoc: { line: 27, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 15, col: 27 }, endLoc: { line: 17, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 19, col: 47 }, endLoc: { line: 21, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 23, col: 51 }, endLoc: { line: 25, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 26, col: 5 }, endLoc: { line: 27, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 15, col: 9 }, endLoc: { line: 15, col: 25 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 19, col: 9 }, endLoc: { line: 19, col: 45 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 23, col: 9 }, endLoc: { line: 23, col: 49 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 0 }, 1: { name: "CardEditAbility.onCreate", count: 0, regions: { 0: { startLoc: { line: 29, col: 3 }, endLoc: { line: 34, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 30, col: 5 }, endLoc: { line: 34, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 }, 2: { name: "CardEditAbility.onNewWant", count: 0, regions: { 0: { startLoc: { line: 36, col: 3 }, endLoc: { line: 38, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 37, col: 5 }, endLoc: { line: 38, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "CardEditAbility.onWindowStageCreate", count: 0, regions: { 0: { startLoc: { line: 40, col: 3 }, endLoc: { line: 52, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 41, col: 5 }, endLoc: { line: 52, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 3 }, 4: { name: "anonymous_0", count: 0, regions: { 0: { startLoc: { line: 41, col: 31 }, endLoc: { line: 46, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 43, col: 33 }, endLoc: { line: 45, col: 8 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 42, col: 31 }, endLoc: { line: 42, col: 49 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 43, col: 11 }, endLoc: { line: 43, col: 31 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 4 }, 5: { name: "anonymous_1", count: 0, regions: { 0: { startLoc: { line: 47, col: 51 }, endLoc: { line: 51, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 48, col: 21 }, endLoc: { line: 50, col: 8 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 48, col: 11 }, endLoc: { line: 48, col: 19 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 5 } }, exeLine: { 0: 1, 1: 2, 2: 3, 3: 4, 4: 6, 5: 7, 6: 13, 7: 14, 8: 15, 9: 16, 10: 18, 11: 19, 12: 20, 13: 22, 14: 23, 15: 24, 16: 26, 17: 29, 18: 30, 19: 31, 20: 32, 21: 33, 22: 36, 23: 37, 24: 40, 25: 41, 26: 42, 27: 43, 28: 44, 29: 47, 30: 48, 31: 49 } });
const DOMAIN: number = 0x0001;
const TAG: string = 'MomentCardEdit';
/**
 * 桌面卡片编辑页（form_config.json 的 formConfigAbility 指向这里）。
 * 桌面长按卡片 →「编辑」时启动，want 里带着被编辑卡片的 ID。
 */
export default class CardEditAbility extends UIAbility {
    private readFormId(want: Want): string {
        bjccovmwzrwr6e.instrumentFunction(0);
        if (!want.parameters) {
            bjccovmwzrwr6e.instrumentBranch(0, 0, true);
            bjccovmwzrwr6e.instrumentRegion(0, 1);
            return '';
        }
        else {
            bjccovmwzrwr6e.instrumentBranch(0, 0, false);
        }
        const direct: Object | undefined = want.parameters['formId'];
        if (typeof direct === 'string' && direct) {
            bjccovmwzrwr6e.instrumentBranch(0, 1, true);
            bjccovmwzrwr6e.instrumentRegion(0, 2);
            return direct;
        }
        else {
            bjccovmwzrwr6e.instrumentBranch(0, 1, false);
        }
        const identity: Object | undefined = want.parameters['ohos.extra.param.key.form_identity'];
        if (typeof identity === 'string' && identity) {
            bjccovmwzrwr6e.instrumentBranch(0, 2, true);
            bjccovmwzrwr6e.instrumentRegion(0, 3);
            return identity;
        }
        else {
            bjccovmwzrwr6e.instrumentBranch(0, 2, false);
        }
        bjccovmwzrwr6e.instrumentRegion(0, 4);
        return '';
    }
    onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
        bjccovmwzrwr6e.instrumentFunction(1);
        bjccovmwzrwr6e.instrumentRegion(1, 1);
        const formId: string = this.readFormId(want);
        hilog.info(DOMAIN, TAG, 'onCreate formId=%{public}s', formId);
        AppStorage.setOrCreate('editFormId', formId);
        ThemeManager.init(this.context.getApplicationContext(), null);
    }
    onNewWant(want: Want, launchParam: AbilityConstant.LaunchParam): void {
        bjccovmwzrwr6e.instrumentFunction(2);
        bjccovmwzrwr6e.instrumentRegion(2, 1);
        AppStorage.setOrCreate('editFormId', this.readFormId(want));
    }
    onWindowStageCreate(windowStage: window.WindowStage): void {
        bjccovmwzrwr6e.instrumentFunction(3);
        bjccovmwzrwr6e.instrumentRegion(3, 1);
        windowStage.getMainWindow((err, win) => {
            bjccovmwzrwr6e.instrumentFunction(4);
            const errCode: number = err ? (bjccovmwzrwr6e.instrumentBranch(4, 0, true), err.code) : (bjccovmwzrwr6e.instrumentBranch(4, 0, false), 0);
            if (errCode === 0 && win) {
                bjccovmwzrwr6e.instrumentBranch(4, 1, true);
                bjccovmwzrwr6e.instrumentRegion(4, 1);
                ThemeManager.init(this.context.getApplicationContext(), win);
            }
            else {
                bjccovmwzrwr6e.instrumentBranch(4, 1, false);
            }
        });
        windowStage.loadContent('pages/CardEditPage', (err) => {
            bjccovmwzrwr6e.instrumentFunction(5);
            if (err.code) {
                bjccovmwzrwr6e.instrumentBranch(5, 0, true);
                bjccovmwzrwr6e.instrumentRegion(5, 1);
                hilog.error(DOMAIN, TAG, 'loadContent failed: %{public}s', JSON.stringify(err));
            }
            else {
                bjccovmwzrwr6e.instrumentBranch(5, 0, false);
            }
        });
    }
}
