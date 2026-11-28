import type { BreakpointType } from './Types';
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
        this.coverage = /** 断点滞回带宽，避免折叠屏在边界反复开合时抖动 */ coverage[covData.path];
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
let bjccovmwzsjuwq = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/common/Layout.ets", hash: "98766df006e8509804d862eed105414395fe9148ad08db6c35cf706e382a0ca6", lineCnt: 90, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "Layout.breakpointFor", count: 0, regions: { 0: { startLoc: { line: 32, col: 3 }, endLoc: { line: 40, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 33, col: 34 }, endLoc: { line: 35, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 36, col: 34 }, endLoc: { line: 38, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 39, col: 5 }, endLoc: { line: 40, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 33, col: 9 }, endLoc: { line: 33, col: 32 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 36, col: 9 }, endLoc: { line: 36, col: 32 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 0 }, 1: { name: "Layout.resolveBreakpoint", count: 0, regions: { 0: { startLoc: { line: 42, col: 3 }, endLoc: { line: 49, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 44, col: 27 }, endLoc: { line: 46, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 47, col: 5 }, endLoc: { line: 49, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 44, col: 9 }, endLoc: { line: 44, col: 25 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 47, col: 30 }, endLoc: { line: 47, col: 93 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 48, col: 12 }, endLoc: { line: 48, col: 80 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 1 }, 2: { name: "Layout.useSidebar", count: 0, regions: { 0: { startLoc: { line: 51, col: 3 }, endLoc: { line: 53, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 52, col: 5 }, endLoc: { line: 53, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "Layout.tabBarInset", count: 0, regions: { 0: { startLoc: { line: 59, col: 3 }, endLoc: { line: 61, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 60, col: 5 }, endLoc: { line: 61, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 60, col: 12 }, endLoc: { line: 60, col: 51 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 3 }, 4: { name: "Layout.gutter", count: 0, regions: { 0: { startLoc: { line: 64, col: 3 }, endLoc: { line: 66, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 65, col: 5 }, endLoc: { line: 66, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 65, col: 12 }, endLoc: { line: 65, col: 33 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 4 }, 5: { name: "Layout.contentMax", count: 0, regions: { 0: { startLoc: { line: 69, col: 3 }, endLoc: { line: 71, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 70, col: 5 }, endLoc: { line: 71, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 70, col: 12 }, endLoc: { line: 70, col: 58 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 70, col: 33 }, endLoc: { line: 70, col: 57 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 5 }, 6: { name: "Layout.readingMax", count: 0, regions: { 0: { startLoc: { line: 74, col: 3 }, endLoc: { line: 76, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 75, col: 5 }, endLoc: { line: 76, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 75, col: 12 }, endLoc: { line: 75, col: 35 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 6 }, 7: { name: "Layout.gridColumns", count: 0, regions: { 0: { startLoc: { line: 79, col: 3 }, endLoc: { line: 81, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 80, col: 5 }, endLoc: { line: 81, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 80, col: 12 }, endLoc: { line: 80, col: 51 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 80, col: 31 }, endLoc: { line: 80, col: 50 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 7 }, 8: { name: "Layout.isDarkHex", count: 0, regions: { 0: { startLoc: { line: 83, col: 3 }, endLoc: { line: 88, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 84, col: 5 }, endLoc: { line: 88, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 8 } }, exeLine: { 0: 1, 1: 9, 2: 10, 3: 11, 4: 13, 5: 15, 6: 16, 7: 17, 8: 20, 9: 21, 10: 22, 11: 23, 12: 24, 13: 25, 14: 28, 15: 29, 16: 30, 17: 32, 18: 33, 19: 34, 20: 36, 21: 37, 22: 39, 23: 42, 24: 43, 25: 44, 26: 45, 27: 47, 28: 48, 29: 51, 30: 52, 31: 59, 32: 60, 33: 64, 34: 65, 35: 69, 36: 70, 37: 74, 38: 75, 39: 79, 40: 80, 41: 83, 42: 84, 43: 85, 44: 86, 45: 87 } });
/**
 * 一多适配尺规（设计规范 §3）：
 *   sm  < 600vp    手机：单栏 + 底部 Tab
 *   md  600–840vp  折叠屏展开 / 平板竖屏：单栏加宽，网格 3 列
 *   lg  ≥ 840vp    平板横屏 / 2in1：左侧导航栏，首页「列表 | 详情」双栏
 */
export class Layout {
    static readonly BP_MD: number = 600;
    static readonly BP_LG: number = 840;
    /** 断点滞回带宽，避免折叠屏在边界反复开合时抖动 */
    static readonly BP_HYSTERESIS: number = 16;
    static readonly SIDEBAR_WIDTH: number = 212;
    static readonly HOME_LIST_WIDTH: number = 400;
    static readonly TAB_BAR_HEIGHT: number = 56;
    /** 间距六档（设计规范 §2.3）：组件内 4/8，块内 12/16，块间 24/32 */
    static readonly S4: number = 4;
    static readonly S8: number = 8;
    static readonly S12: number = 12;
    static readonly S16: number = 16;
    static readonly S24: number = 24;
    static readonly S32: number = 32;
    /** 圆角三档 + 胶囊：控件 12 / 卡片 20 / 面板 28 */
    static readonly R_CONTROL: number = 12;
    static readonly R_CARD: number = 20;
    static readonly R_SHEET: number = 28;
    static breakpointFor(widthVp: number): BreakpointType {
        bjccovmwzsjuwq.instrumentFunction(0);
        if (widthVp >= Layout.BP_LG) {
            bjccovmwzsjuwq.instrumentBranch(0, 0, true);
            bjccovmwzsjuwq.instrumentRegion(0, 1);
            return 'lg';
        }
        else {
            bjccovmwzsjuwq.instrumentBranch(0, 0, false);
        }
        if (widthVp >= Layout.BP_MD) {
            bjccovmwzsjuwq.instrumentBranch(0, 1, true);
            bjccovmwzsjuwq.instrumentRegion(0, 2);
            return 'md';
        }
        else {
            bjccovmwzsjuwq.instrumentBranch(0, 1, false);
        }
        bjccovmwzsjuwq.instrumentRegion(0, 3);
        return 'sm';
    }
    static resolveBreakpoint(widthVp: number, current: BreakpointType): BreakpointType {
        bjccovmwzsjuwq.instrumentFunction(1);
        const next: BreakpointType = Layout.breakpointFor(widthVp);
        if (next === current) {
            bjccovmwzsjuwq.instrumentBranch(1, 0, true);
            bjccovmwzsjuwq.instrumentRegion(1, 1);
            return current;
        }
        else {
            bjccovmwzsjuwq.instrumentBranch(1, 0, false);
        }
        bjccovmwzsjuwq.instrumentRegion(1, 2);
        const boundary: number = next === 'lg' || current === 'lg' ? (bjccovmwzsjuwq.instrumentBranch(1, 1, true), Layout.BP_LG) : (bjccovmwzsjuwq.instrumentBranch(1, 1, false), Layout.BP_MD);
        return Math.abs(widthVp - boundary) < Layout.BP_HYSTERESIS ? (bjccovmwzsjuwq.instrumentBranch(1, 2, true), current) : (bjccovmwzsjuwq.instrumentBranch(1, 2, false), next);
    }
    static useSidebar(bp: BreakpointType): boolean {
        bjccovmwzsjuwq.instrumentFunction(2);
        bjccovmwzsjuwq.instrumentRegion(2, 1);
        return bp === 'lg';
    }
    /**
     * 手机 / 折叠屏上底部标签栏让内容让出的高度。标签栏是盖在页面上的（这样页面里的
     * 底部面板能连标签栏一起罩住），所以每个标签页的滚动内容底部要多留这么多。
     */
    static tabBarInset(bp: BreakpointType): number {
        bjccovmwzsjuwq.instrumentFunction(3);
        bjccovmwzsjuwq.instrumentRegion(3, 1);
        return bp === 'lg' ? (bjccovmwzsjuwq.instrumentBranch(3, 0, true), 0) : (bjccovmwzsjuwq.instrumentBranch(3, 0, false), Layout.TAB_BAR_HEIGHT);
    }
    /** 页面左右留白：手机 16，平板 24 */
    static gutter(bp: BreakpointType): number {
        bjccovmwzsjuwq.instrumentFunction(4);
        bjccovmwzsjuwq.instrumentRegion(4, 1);
        return bp === 'sm' ? (bjccovmwzsjuwq.instrumentBranch(4, 0, true), 16) : (bjccovmwzsjuwq.instrumentBranch(4, 0, false), 24);
    }
    /** 首页列表 / 皮肤馆这类内容流的宽度上限 */
    static contentMax(bp: BreakpointType): number {
        bjccovmwzsjuwq.instrumentFunction(5);
        bjccovmwzsjuwq.instrumentRegion(5, 1);
        return bp === 'sm' ? (bjccovmwzsjuwq.instrumentBranch(5, 0, true), 620) : (bjccovmwzsjuwq.instrumentBranch(5, 0, false), (bp === 'md' ? (bjccovmwzsjuwq.instrumentBranch(5, 1, true), 760) : (bjccovmwzsjuwq.instrumentBranch(5, 1, false), 1080)));
    }
    /** 设置、表单、法务这类阅读型页面的宽度上限 */
    static readingMax(bp: BreakpointType): number {
        bjccovmwzsjuwq.instrumentFunction(6);
        bjccovmwzsjuwq.instrumentRegion(6, 1);
        return bp === 'sm' ? (bjccovmwzsjuwq.instrumentBranch(6, 0, true), 620) : (bjccovmwzsjuwq.instrumentBranch(6, 0, false), 720);
    }
    /** 封面 / 皮肤网格列数 */
    static gridColumns(bp: BreakpointType): number {
        bjccovmwzsjuwq.instrumentFunction(7);
        bjccovmwzsjuwq.instrumentRegion(7, 1);
        return bp === 'sm' ? (bjccovmwzsjuwq.instrumentBranch(7, 0, true), 2) : (bjccovmwzsjuwq.instrumentBranch(7, 0, false), (bp === 'md' ? (bjccovmwzsjuwq.instrumentBranch(7, 1, true), 3) : (bjccovmwzsjuwq.instrumentBranch(7, 1, false), 4)));
    }
    static isDarkHex(argb: number): boolean {
        bjccovmwzsjuwq.instrumentFunction(8);
        bjccovmwzsjuwq.instrumentRegion(8, 1);
        const r: number = (argb >> 16) & 0xFF;
        const g: number = (argb >> 8) & 0xFF;
        const b: number = argb & 0xFF;
        return (0.299 * r + 0.587 * g + 0.114 * b) < 128;
    }
}
