import type common from "@ohos:app.ability.common";
import type { Configuration } from "@ohos:app.ability.Configuration";
import ConfigurationConstant from "@ohos:app.ability.ConfigurationConstant";
import type EnvironmentCallback from "@ohos:app.ability.EnvironmentCallback";
import resourceManager from "@ohos:resourceManager";
import type window from "@ohos:window";
import settings from "@ohos:settings";
import type { ThemeMode } from './Types';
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
let bjccovmwzsejg1 = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/common/ThemeManager.ets", hash: "224c8d0b5e6e6053740275abcbb86c4e5a2cb0c8516ccb9a079caaa258c46a44", lineCnt: 141, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "ThemeManager.loopMotionAllowed", count: 0, regions: { 0: { startLoc: { line: 25, col: 3 }, endLoc: { line: 39, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 26, col: 43 }, endLoc: { line: 37, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 28, col: 11 }, endLoc: { line: 34, col: 8 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 34, col: 9 }, endLoc: { line: 36, col: 8 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 30, col: 22 }, endLoc: { line: 33, col: 10 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 38, col: 5 }, endLoc: { line: 39, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 26, col: 9 }, endLoc: { line: 26, col: 41 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 30, col: 13 }, endLoc: { line: 30, col: 20 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 0 }, 1: { name: "ThemeManager.init", count: 0, regions: { 0: { startLoc: { line: 41, col: 3 }, endLoc: { line: 58, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 42, col: 63 }, endLoc: { line: 45, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 46, col: 9 }, endLoc: { line: 55, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 55, col: 7 }, endLoc: { line: 57, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 42, col: 9 }, endLoc: { line: 42, col: 61 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 1 }, 2: { name: "anonymous_0", count: 0, regions: { 0: { startLoc: { line: 48, col: 33 }, endLoc: { line: 50, col: 10 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 49, col: 11 }, endLoc: { line: 50, col: 10 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "anonymous_1", count: 0, regions: { 0: { startLoc: { line: 51, col: 24 }, endLoc: { line: 52, col: 10 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 3 }, 4: { name: "ThemeManager.isDarkConfig", count: 0, regions: { 0: { startLoc: { line: 60, col: 3 }, endLoc: { line: 62, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 61, col: 5 }, endLoc: { line: 62, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 4 }, 5: { name: "ThemeManager.isDarkNow", count: 0, regions: { 0: { startLoc: { line: 65, col: 3 }, endLoc: { line: 75, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 67, col: 19 }, endLoc: { line: 69, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 70, col: 9 }, endLoc: { line: 72, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 72, col: 7 }, endLoc: { line: 74, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 67, col: 9 }, endLoc: { line: 67, col: 17 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 5 }, 6: { name: "ThemeManager.applyMode", count: 0, regions: { 0: { startLoc: { line: 77, col: 3 }, endLoc: { line: 92, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 83, col: 9 }, endLoc: { line: 85, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 85, col: 7 }, endLoc: { line: 87, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 89, col: 5 }, endLoc: { line: 92, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 78, col: 23 }, endLoc: { line: 82, col: 61 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 80, col: 9 }, endLoc: { line: 82, col: 61 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 6 }, 7: { name: "anonymous_2", count: 0, regions: { 0: { startLoc: { line: 89, col: 16 }, endLoc: { line: 91, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 90, col: 7 }, endLoc: { line: 91, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 7 }, 8: { name: "ThemeManager.setImmersive", count: 0, regions: { 0: { startLoc: { line: 99, col: 3 }, endLoc: { line: 112, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 101, col: 15 }, endLoc: { line: 103, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 104, col: 9 }, endLoc: { line: 109, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 109, col: 7 }, endLoc: { line: 111, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 101, col: 9 }, endLoc: { line: 101, col: 13 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 106, col: 37 }, endLoc: { line: 106, col: 75 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 107, col: 40 }, endLoc: { line: 107, col: 66 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 8 }, 9: { name: "anonymous_3", count: 0, regions: { 0: { startLoc: { line: 105, col: 55 }, endLoc: { line: 105, col: 63 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 9 }, 10: { name: "ThemeManager.applyChrome", count: 0, regions: { 0: { startLoc: { line: 114, col: 3 }, endLoc: { line: 139, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 116, col: 15 }, endLoc: { line: 118, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 128, col: 9 }, endLoc: { line: 136, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 136, col: 7 }, endLoc: { line: 138, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 116, col: 9 }, endLoc: { line: 116, col: 13 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 119, col: 16 }, endLoc: { line: 119, col: 44 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 120, col: 27 }, endLoc: { line: 120, col: 55 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 122, col: 21 }, endLoc: { line: 124, col: 22 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 4: { startLoc: { line: 123, col: 10 }, endLoc: { line: 123, col: 61 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 5: { startLoc: { line: 125, col: 23 }, endLoc: { line: 127, col: 11 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 10 }, 11: { name: "anonymous_4", count: 0, regions: { 0: { startLoc: { line: 135, col: 16 }, endLoc: { line: 135, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 11 } }, exeLine: { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 12, 6: 13, 7: 14, 8: 16, 9: 18, 10: 19, 11: 25, 12: 26, 13: 27, 14: 28, 15: 29, 16: 30, 17: 31, 18: 32, 19: 34, 20: 35, 21: 38, 22: 41, 23: 42, 24: 43, 25: 44, 26: 46, 27: 47, 28: 48, 29: 49, 30: 51, 31: 54, 32: 55, 33: 60, 34: 61, 35: 65, 36: 66, 37: 67, 38: 68, 39: 70, 40: 71, 41: 72, 42: 73, 43: 77, 44: 78, 45: 79, 46: 80, 47: 81, 48: 82, 49: 83, 50: 84, 51: 85, 52: 89, 53: 90, 54: 91, 55: 99, 56: 100, 57: 101, 58: 102, 59: 104, 60: 105, 61: 106, 62: 107, 63: 108, 64: 109, 65: 114, 66: 115, 67: 116, 68: 117, 69: 119, 70: 120, 71: 121, 72: 122, 73: 123, 74: 124, 75: 125, 76: 126, 77: 127, 78: 128, 79: 129, 80: 130, 81: 131, 82: 132, 83: 133, 84: 134, 85: 135, 86: 136 } });
/**
 * 主题：页面配色全部走 resources/base 与 resources/dark 的同名令牌，切深浅色时整套 UI 自动刷新。
 * 这里只负责两件事：把用户偏好（跟随系统 / 浅色 / 深色）落到 ApplicationContext，
 * 以及让窗口底色和状态栏文字颜色跟着明暗走。
 */
export class ThemeManager {
    private static appContext: common.ApplicationContext | null = null;
    private static mainWindow: window.Window | null = null;
    /** 详情页等沉浸页面要求的状态栏文字：true = 浅色字（深背景） */
    private static immersiveLight: boolean | null = null;
    /** 沉浸页面的状态栏底色（取封面顶部色）；空串 = 跟随主题背景 */
    private static immersiveBarColor: string = '';
    private static loopMotion: boolean | null = null;
    /**
     * 系统开了「减弱动态效果」（动画时长缩放为 0）时关闭循环动效。
     * 读不到按允许处理；失败只影响一个呼吸效果，不影响功能。
     */
    static loopMotionAllowed(): boolean {
        bjccovmwzsejg1.instrumentFunction(0);
        if (ThemeManager.loopMotion === null) {
            bjccovmwzsejg1.instrumentBranch(0, 0, true);
            bjccovmwzsejg1.instrumentRegion(0, 1);
            ThemeManager.loopMotion = true;
            try {
                bjccovmwzsejg1.instrumentRegion(0, 2);
                const context = ThemeManager.appContext;
                if (context) {
                    bjccovmwzsejg1.instrumentBranch(0, 1, true);
                    bjccovmwzsejg1.instrumentRegion(0, 4);
                    const value: string = settings.getValueSync(context, 'animator_duration_scale', '1');
                    ThemeManager.loopMotion = Number(value) !== 0;
                }
                else {
                    bjccovmwzsejg1.instrumentBranch(0, 1, false);
                }
            }
            catch (_e) {
                bjccovmwzsejg1.instrumentRegion(0, 3);
                ThemeManager.loopMotion = true;
            }
        }
        else {
            bjccovmwzsejg1.instrumentBranch(0, 0, false);
        }
        bjccovmwzsejg1.instrumentRegion(0, 5);
        return ThemeManager.loopMotion;
    }
    static init(appContext: common.ApplicationContext, mainWindow: window.Window | null): void {
        bjccovmwzsejg1.instrumentFunction(1);
        if (!ThemeManager.appContext || !ThemeManager.mainWindow) {
            bjccovmwzsejg1.instrumentBranch(1, 0, true);
            bjccovmwzsejg1.instrumentRegion(1, 1);
            ThemeManager.appContext = appContext;
            ThemeManager.mainWindow = mainWindow;
        }
        else {
            bjccovmwzsejg1.instrumentBranch(1, 0, false);
        }
        try {
            bjccovmwzsejg1.instrumentRegion(1, 2);
            const callback: EnvironmentCallback = {
                onConfigurationUpdated: (config: Configuration) => {
                    bjccovmwzsejg1.instrumentFunction(2);
                    bjccovmwzsejg1.instrumentRegion(2, 1);
                    ThemeManager.applyChrome(ThemeManager.isDarkConfig(config.colorMode));
                },
                onMemoryLevel: () => {
                    bjccovmwzsejg1.instrumentFunction(3);
                }
            };
            appContext.on('environment', callback);
        }
        catch (_e) {
            bjccovmwzsejg1.instrumentRegion(1, 3);
        }
    }
    private static isDarkConfig(mode: number | undefined): boolean {
        bjccovmwzsejg1.instrumentFunction(4);
        bjccovmwzsejg1.instrumentRegion(4, 1);
        return mode === ConfigurationConstant.ColorMode.COLOR_MODE_DARK;
    }
    /** 当前生效的是不是深色。读资源管理器已解析好的配置（已包含用户在应用内选的深浅色）。 */
    static isDarkNow(): boolean {
        bjccovmwzsejg1.instrumentFunction(5);
        const context = ThemeManager.appContext;
        if (!context) {
            bjccovmwzsejg1.instrumentBranch(5, 0, true);
            bjccovmwzsejg1.instrumentRegion(5, 1);
            return false;
        }
        else {
            bjccovmwzsejg1.instrumentBranch(5, 0, false);
        }
        try {
            bjccovmwzsejg1.instrumentRegion(5, 2);
            return context.resourceManager.getConfigurationSync().colorMode === resourceManager.ColorMode.DARK;
        }
        catch (_e) {
            bjccovmwzsejg1.instrumentRegion(5, 3);
            return false;
        }
    }
    static applyMode(mode: ThemeMode): void {
        bjccovmwzsejg1.instrumentFunction(6);
        const colorMode = mode === 'light'
            ? (bjccovmwzsejg1.instrumentBranch(6, 0, true), ConfigurationConstant.ColorMode.COLOR_MODE_LIGHT) : (bjccovmwzsejg1.instrumentBranch(6, 0, false), mode === 'dark'
            ? (bjccovmwzsejg1.instrumentBranch(6, 1, true), ConfigurationConstant.ColorMode.COLOR_MODE_DARK) : (bjccovmwzsejg1.instrumentBranch(6, 1, false), ConfigurationConstant.ColorMode.COLOR_MODE_NOT_SET));
        try {
            bjccovmwzsejg1.instrumentRegion(6, 1);
            ThemeManager.appContext?.setColorMode(colorMode);
        }
        catch (_e) {
            bjccovmwzsejg1.instrumentRegion(6, 2);
        }
        bjccovmwzsejg1.instrumentRegion(6, 3);
        // setColorMode 后立刻读配置可能还是旧值，延后一帧再刷系统栏
        setTimeout(() => {
            bjccovmwzsejg1.instrumentFunction(7);
            bjccovmwzsejg1.instrumentRegion(7, 1);
            ThemeManager.applyChrome(ThemeManager.isDarkNow());
        }, 60);
    }
    /**
     * 详情页：状态栏底色跟着封面顶部色走，文字用封面墨色（深封面白字 / 浅封面深字）。
     * 只改系统栏颜色、不让内容压到栏下：NavDestination 自己会避让状态栏，硬铺会被裁掉，
     * 之前只改文字色不改底色，就出现「白字 + 米色栏」看不清的问题。
     */
    static setImmersive(fullScreen: boolean, lightStatusBarText: boolean, barColor: string = ''): void {
        bjccovmwzsejg1.instrumentFunction(8);
        const win = ThemeManager.mainWindow;
        if (!win) {
            bjccovmwzsejg1.instrumentBranch(8, 0, true);
            bjccovmwzsejg1.instrumentRegion(8, 1);
            return;
        }
        else {
            bjccovmwzsejg1.instrumentBranch(8, 0, false);
        }
        try {
            bjccovmwzsejg1.instrumentRegion(8, 2);
            win.setWindowLayoutFullScreen(fullScreen).catch(() => { bjccovmwzsejg1.instrumentFunction(9); });
            ThemeManager.immersiveLight = fullScreen ? (bjccovmwzsejg1.instrumentBranch(8, 1, true), lightStatusBarText) : (bjccovmwzsejg1.instrumentBranch(8, 1, false), null);
            ThemeManager.immersiveBarColor = fullScreen ? (bjccovmwzsejg1.instrumentBranch(8, 2, true), barColor) : (bjccovmwzsejg1.instrumentBranch(8, 2, false), '');
            ThemeManager.applyChrome(ThemeManager.isDarkNow());
        }
        catch (_e) {
            bjccovmwzsejg1.instrumentRegion(8, 3);
        }
    }
    private static applyChrome(dark: boolean): void {
        bjccovmwzsejg1.instrumentFunction(10);
        const win = ThemeManager.mainWindow;
        if (!win) {
            bjccovmwzsejg1.instrumentBranch(10, 0, true);
            bjccovmwzsejg1.instrumentRegion(10, 1);
            return;
        }
        else {
            bjccovmwzsejg1.instrumentBranch(10, 0, false);
        }
        const bg = dark ? (bjccovmwzsejg1.instrumentBranch(10, 1, true), '#1C1814') : (bjccovmwzsejg1.instrumentBranch(10, 1, false), '#FBF4EC');
        const normalContent = dark ? (bjccovmwzsejg1.instrumentBranch(10, 2, true), '#F5ECE1') : (bjccovmwzsejg1.instrumentBranch(10, 2, false), '#33291F');
        const immersive: boolean = ThemeManager.immersiveLight !== null;
        const content = immersive
            ? (bjccovmwzsejg1.instrumentBranch(10, 3, true), (ThemeManager.immersiveLight ? (bjccovmwzsejg1.instrumentBranch(10, 4, true), '#FFFFFF') : (bjccovmwzsejg1.instrumentBranch(10, 4, false), '#3A2A1E'))) : (bjccovmwzsejg1.instrumentBranch(10, 3, false), normalContent);
        const statusBar = immersive && ThemeManager.immersiveBarColor !== ''
            ? (bjccovmwzsejg1.instrumentBranch(10, 5, true), ThemeManager.immersiveBarColor) : (bjccovmwzsejg1.instrumentBranch(10, 5, false), bg);
        try {
            bjccovmwzsejg1.instrumentRegion(10, 2);
            win.setWindowBackgroundColor(bg);
            win.setWindowSystemBarProperties({
                statusBarColor: statusBar,
                statusBarContentColor: content,
                navigationBarColor: bg,
                navigationBarContentColor: normalContent
            }).catch(() => { bjccovmwzsejg1.instrumentFunction(11); });
        }
        catch (_e) {
            bjccovmwzsejg1.instrumentRegion(10, 3);
        }
    }
}
