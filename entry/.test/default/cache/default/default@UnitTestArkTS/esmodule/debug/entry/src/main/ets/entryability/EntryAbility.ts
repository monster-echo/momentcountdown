import type AbilityConstant from "@ohos:app.ability.AbilityConstant";
import UIAbility from "@ohos:app.ability.UIAbility";
import type Want from "@ohos:app.ability.Want";
import display from "@ohos:display";
import window from "@ohos:window";
import hilog from "@ohos:hilog";
import { AppStore } from "@normalized:N&&&entry/src/main/ets/data/AppStore&";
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
let bjccovmwzrwr65 = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/entryability/EntryAbility.ets", hash: "4d8363ce0381862eac28193cc92da43521a56cda6e6b977887bfd1955af7d69d", lineCnt: 120, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "EntryAbility.readParam", count: 0, regions: { 0: { startLoc: { line: 18, col: 3 }, endLoc: { line: 30, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 19, col: 27 }, endLoc: { line: 21, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 23, col: 36 }, endLoc: { line: 25, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 26, col: 36 }, endLoc: { line: 28, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 29, col: 5 }, endLoc: { line: 30, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 19, col: 9 }, endLoc: { line: 19, col: 25 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 23, col: 9 }, endLoc: { line: 23, col: 34 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 26, col: 9 }, endLoc: { line: 26, col: 34 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 0 }, 1: { name: "EntryAbility.intake", count: 0, regions: { 0: { startLoc: { line: 32, col: 3 }, endLoc: { line: 42, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 35, col: 32 }, endLoc: { line: 37, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 37, col: 12 }, endLoc: { line: 41, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 37, col: 49 }, endLoc: { line: 39, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 39, col: 12 }, endLoc: { line: 41, col: 6 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 39, col: 38 }, endLoc: { line: 41, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 35, col: 9 }, endLoc: { line: 35, col: 30 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 37, col: 16 }, endLoc: { line: 37, col: 47 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 39, col: 16 }, endLoc: { line: 39, col: 36 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 1 }, 2: { name: "EntryAbility.onCreate", count: 0, regions: { 0: { startLoc: { line: 44, col: 3 }, endLoc: { line: 49, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 45, col: 5 }, endLoc: { line: 49, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "EntryAbility.onNewWant", count: 0, regions: { 0: { startLoc: { line: 51, col: 3 }, endLoc: { line: 54, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 52, col: 5 }, endLoc: { line: 54, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 3 }, 4: { name: "EntryAbility.updateWindow", count: 0, regions: { 0: { startLoc: { line: 57, col: 3 }, endLoc: { line: 65, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 58, col: 9 }, endLoc: { line: 62, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 62, col: 7 }, endLoc: { line: 64, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 60, col: 29 }, endLoc: { line: 60, col: 70 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 4 }, 5: { name: "EntryAbility.onWindowStageCreate", count: 0, regions: { 0: { startLoc: { line: 67, col: 3 }, endLoc: { line: 102, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 68, col: 5 }, endLoc: { line: 102, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 77, col: 11 }, endLoc: { line: 80, col: 10 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 5 }, 6: { name: "anonymous_0", count: 0, regions: { 0: { startLoc: { line: 69, col: 31 }, endLoc: { line: 91, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 71, col: 33 }, endLoc: { line: 90, col: 8 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 75, col: 13 }, endLoc: { line: 80, col: 10 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 80, col: 11 }, endLoc: { line: 82, col: 10 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 83, col: 13 }, endLoc: { line: 87, col: 10 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 87, col: 11 }, endLoc: { line: 89, col: 10 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 70, col: 31 }, endLoc: { line: 70, col: 49 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 71, col: 11 }, endLoc: { line: 71, col: 31 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 6 }, 7: { name: "anonymous_1", count: 0, regions: { 0: { startLoc: { line: 84, col: 38 }, endLoc: { line: 86, col: 12 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 85, col: 13 }, endLoc: { line: 86, col: 12 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 7 }, 8: { name: "anonymous_2", count: 0, regions: { 0: { startLoc: { line: 92, col: 40 }, endLoc: { line: 94, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 93, col: 7 }, endLoc: { line: 94, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 8 }, 9: { name: "anonymous_3", count: 0, regions: { 0: { startLoc: { line: 94, col: 14 }, endLoc: { line: 96, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 95, col: 7 }, endLoc: { line: 96, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 9 }, 10: { name: "anonymous_4", count: 0, regions: { 0: { startLoc: { line: 97, col: 44 }, endLoc: { line: 101, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 98, col: 21 }, endLoc: { line: 100, col: 8 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 98, col: 11 }, endLoc: { line: 98, col: 19 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 10 }, 11: { name: "EntryAbility.onForeground", count: 0, regions: { 0: { startLoc: { line: 105, col: 3 }, endLoc: { line: 107, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 106, col: 5 }, endLoc: { line: 107, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 11 }, 12: { name: "EntryAbility.onWindowStageDestroy", count: 0, regions: { 0: { startLoc: { line: 109, col: 3 }, endLoc: { line: 118, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 110, col: 26 }, endLoc: { line: 117, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 111, col: 11 }, endLoc: { line: 113, col: 8 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 113, col: 9 }, endLoc: { line: 115, col: 8 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 116, col: 7 }, endLoc: { line: 117, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 110, col: 9 }, endLoc: { line: 110, col: 24 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 12 } }, exeLine: { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 7, 6: 8, 7: 14, 8: 15, 9: 16, 10: 18, 11: 19, 12: 20, 13: 22, 14: 23, 15: 24, 16: 26, 17: 27, 18: 29, 19: 32, 20: 33, 21: 34, 22: 35, 23: 36, 24: 37, 25: 38, 26: 39, 27: 40, 28: 44, 29: 45, 30: 46, 31: 47, 32: 48, 33: 51, 34: 52, 35: 53, 36: 57, 37: 58, 38: 59, 39: 60, 40: 61, 41: 62, 42: 63, 43: 67, 44: 68, 45: 69, 46: 70, 47: 71, 48: 72, 49: 73, 50: 74, 51: 75, 52: 76, 53: 77, 54: 78, 55: 79, 56: 80, 57: 83, 58: 84, 59: 85, 60: 87, 61: 92, 62: 93, 63: 94, 64: 95, 65: 97, 66: 98, 67: 99, 68: 105, 69: 106, 70: 109, 71: 110, 72: 111, 73: 112, 74: 113, 75: 116 } });
const DOMAIN: number = 0x0001;
const TAG: string = 'MomentAbility';
/**
 * 应用入口。除窗口断点外，只负责接住三类外部唤起：
 * 桌面卡片点击、桌面图标长按「新建日子」、提醒通知，全部转成 NavRequest 交给首页处理。
 */
export default class EntryAbility extends UIAbility {
    private mainWindow: window.Window | null = null;
    private store: AppStore = AppStore.getInstance();
    private readParam(want: Want, key: string): string {
        bjccovmwzrwr65.instrumentFunction(0);
        if (!want.parameters) {
            bjccovmwzrwr65.instrumentBranch(0, 0, true);
            bjccovmwzrwr65.instrumentRegion(0, 1);
            return '';
        }
        else {
            bjccovmwzrwr65.instrumentBranch(0, 0, false);
        }
        const value: Object | undefined = want.parameters[key];
        if (typeof value === 'string') {
            bjccovmwzrwr65.instrumentBranch(0, 1, true);
            bjccovmwzrwr65.instrumentRegion(0, 2);
            return value;
        }
        else {
            bjccovmwzrwr65.instrumentBranch(0, 1, false);
        }
        if (typeof value === 'number') {
            bjccovmwzrwr65.instrumentBranch(0, 2, true);
            bjccovmwzrwr65.instrumentRegion(0, 3);
            return `${value}`;
        }
        else {
            bjccovmwzrwr65.instrumentBranch(0, 2, false);
        }
        bjccovmwzrwr65.instrumentRegion(0, 4);
        return '';
    }
    private intake(want: Want): void {
        bjccovmwzrwr65.instrumentFunction(1);
        const menuCode: string = this.readParam(want, 'menuCode');
        const eventId: string = this.readParam(want, 'eventId');
        if (menuCode === 'create') {
            bjccovmwzrwr65.instrumentBranch(1, 0, true);
            bjccovmwzrwr65.instrumentRegion(1, 1);
            this.store.requestNav('create');
        }
        else {
            bjccovmwzrwr65.instrumentBranch(1, 0, false);
            bjccovmwzrwr65.instrumentRegion(1, 2);
            if (menuCode === 'event' || eventId) {
                bjccovmwzrwr65.instrumentBranch(1, 1, true);
                bjccovmwzrwr65.instrumentRegion(1, 3);
                this.store.requestNav('event', eventId);
            }
            else {
                bjccovmwzrwr65.instrumentBranch(1, 1, false);
                bjccovmwzrwr65.instrumentRegion(1, 4);
                if (menuCode === 'skins') {
                    bjccovmwzrwr65.instrumentBranch(1, 2, true);
                    bjccovmwzrwr65.instrumentRegion(1, 5);
                    this.store.requestNav('skins');
                }
                else {
                    bjccovmwzrwr65.instrumentBranch(1, 2, false);
                }
            }
        }
    }
    onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
        bjccovmwzrwr65.instrumentFunction(2);
        bjccovmwzrwr65.instrumentRegion(2, 1);
        hilog.info(DOMAIN, TAG, 'onCreate');
        AppStorage.setOrCreate('currentBreakpoint', 'sm');
        ThemeManager.init(this.context.getApplicationContext(), null);
        this.intake(want);
    }
    onNewWant(want: Want, launchParam: AbilityConstant.LaunchParam): void {
        bjccovmwzrwr65.instrumentFunction(3);
        bjccovmwzrwr65.instrumentRegion(3, 1);
        hilog.info(DOMAIN, TAG, 'onNewWant');
        this.intake(want);
    }
    /** 断点只认窗口宽度（vp = px ÷ 密度），由 AppStore 统一解析，带滞回防折叠抖动。 */
    private updateWindow(widthPx: number, heightPx: number = 0): void {
        bjccovmwzrwr65.instrumentFunction(4);
        try {
            bjccovmwzrwr65.instrumentRegion(4, 1);
            const d = display.getDefaultDisplaySync();
            const scale: number = d.densityPixels > 0 ? (bjccovmwzrwr65.instrumentBranch(4, 0, true), d.densityPixels) : (bjccovmwzrwr65.instrumentBranch(4, 0, false), 2);
            this.store.updateWindow(widthPx / scale, heightPx / scale);
        }
        catch (_e) {
            bjccovmwzrwr65.instrumentRegion(4, 2);
            this.store.updateWindow(360, 780);
        }
    }
    onWindowStageCreate(windowStage: window.WindowStage): void {
        bjccovmwzrwr65.instrumentFunction(5);
        bjccovmwzrwr65.instrumentRegion(5, 1);
        hilog.info(DOMAIN, TAG, 'onWindowStageCreate');
        windowStage.getMainWindow((err, win) => {
            bjccovmwzrwr65.instrumentFunction(6);
            const errCode: number = err ? (bjccovmwzrwr65.instrumentBranch(6, 0, true), err.code) : (bjccovmwzrwr65.instrumentBranch(6, 0, false), 0);
            if (errCode === 0 && win) {
                bjccovmwzrwr65.instrumentBranch(6, 1, true);
                bjccovmwzrwr65.instrumentRegion(6, 1);
                this.mainWindow = win;
                ThemeManager.init(this.context.getApplicationContext(), win);
                this.updateWindow(win.getWindowProperties().windowRect.width, win.getWindowProperties().windowRect.height);
                try {
                    bjccovmwzrwr65.instrumentRegion(6, 2);
                    const scale: number = display.getDefaultDisplaySync().densityPixels || 2;
                    bjccovmwzrwr65.instrumentRegion(5, 2);
                    this.store.updateSafeArea(win.getWindowAvoidArea(window.AvoidAreaType.TYPE_SYSTEM).topRect.height / scale, win.getWindowAvoidArea(window.AvoidAreaType.TYPE_NAVIGATION_INDICATOR).bottomRect.height / scale);
                }
                catch (_e) {
                    bjccovmwzrwr65.instrumentRegion(6, 3);
                }
                try {
                    bjccovmwzrwr65.instrumentRegion(6, 4);
                    win.on('windowSizeChange', (size) => {
                        bjccovmwzrwr65.instrumentFunction(7);
                        bjccovmwzrwr65.instrumentRegion(7, 1);
                        this.updateWindow(size.width, size.height);
                    });
                }
                catch (_e) {
                    bjccovmwzrwr65.instrumentRegion(6, 5);
                }
            }
            else {
                bjccovmwzrwr65.instrumentBranch(6, 1, false);
            }
        });
        this.store.init(this.context).then(() => {
            bjccovmwzrwr65.instrumentFunction(8);
            bjccovmwzrwr65.instrumentRegion(8, 1);
            ThemeManager.applyMode(this.store.settings.themeMode);
        }).catch((e: Error) => {
            bjccovmwzrwr65.instrumentFunction(9);
            bjccovmwzrwr65.instrumentRegion(9, 1);
            hilog.error(DOMAIN, TAG, 'store init failed: %{public}s', e.message);
        });
        windowStage.loadContent('pages/Index', (err) => {
            bjccovmwzrwr65.instrumentFunction(10);
            if (err.code) {
                bjccovmwzrwr65.instrumentBranch(10, 0, true);
                bjccovmwzrwr65.instrumentRegion(10, 1);
                hilog.error(DOMAIN, TAG, 'loadContent failed: %{public}s', JSON.stringify(err));
            }
            else {
                bjccovmwzrwr65.instrumentBranch(10, 0, false);
            }
        });
    }
    /** 回到前台：跨零点后天数要重算，提醒也要按新的「今天」重排。 */
    onForeground(): void {
        bjccovmwzrwr65.instrumentFunction(11);
        bjccovmwzrwr65.instrumentRegion(11, 1);
        this.store.refreshToday();
    }
    onWindowStageDestroy(): void {
        bjccovmwzrwr65.instrumentFunction(12);
        if (this.mainWindow) {
            bjccovmwzrwr65.instrumentBranch(12, 0, true);
            bjccovmwzrwr65.instrumentRegion(12, 1);
            try {
                bjccovmwzrwr65.instrumentRegion(12, 2);
                this.mainWindow.off('windowSizeChange');
            }
            catch (_e) {
                bjccovmwzrwr65.instrumentRegion(12, 3);
            }
            bjccovmwzrwr65.instrumentRegion(12, 4);
            this.mainWindow = null;
        }
        else {
            bjccovmwzrwr65.instrumentBranch(12, 0, false);
        }
    }
}
