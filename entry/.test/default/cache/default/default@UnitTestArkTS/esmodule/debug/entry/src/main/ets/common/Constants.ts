import type { AccentTheme } from './Types';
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
let bjccovmwzrwrad = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/common/Constants.ets", hash: "926797edebb8099994c9de3e64983a4d7afe6de641d7cdd68a60a0a08fc71f8c", lineCnt: 89, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "accentPalette", count: 0, regions: { 0: { startLoc: { line: 68, col: 1 }, endLoc: { line: 83, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 70, col: 3 }, endLoc: { line: 74, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 71, col: 32 }, endLoc: { line: 73, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 75, col: 3 }, endLoc: { line: 83, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 71, col: 9 }, endLoc: { line: 71, col: 30 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 75, col: 26 }, endLoc: { line: 75, col: 38 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 0 }, 1: { name: "accentSwatch", count: 0, regions: { 0: { startLoc: { line: 86, col: 1 }, endLoc: { line: 88, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 87, col: 3 }, endLoc: { line: 88, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 } }, exeLine: { 0: 1, 1: 7, 2: 8, 3: 9, 4: 11, 5: 12, 6: 15, 7: 16, 8: 17, 9: 19, 10: 20, 11: 22, 12: 24, 13: 26, 14: 27, 15: 29, 16: 30, 17: 31, 18: 33, 19: 34, 20: 35, 21: 37, 22: 38, 23: 41, 24: 43, 25: 45, 26: 47, 27: 49, 28: 53, 29: 54, 30: 55, 31: 58, 32: 59, 33: 60, 34: 61, 35: 62, 36: 63, 37: 66, 38: 68, 39: 69, 40: 70, 41: 71, 42: 72, 43: 75, 44: 76, 45: 77, 46: 78, 47: 79, 48: 80, 49: 82, 50: 86, 51: 87 } });
/**
 * 应用级常量。改名 / 改包名 / 改商品 ID 只动这里；
 * bundleName 同时写在 module.json5 与 shortcuts_config.json，改的时候三处一起改。
 */
export class AppConstants {
    static readonly BUNDLE_NAME: string = 'tech.zhongbei.momentcountdown';
    static readonly DB_NAME: string = 'moment_countdown.db';
    /** 卡片进程首帧用的「最近日子」快照放在 Preferences，读得到就立刻画，读不到再查库 */
    static readonly PREFS_NAME: string = 'moment_prefs';
    static readonly CARD_DEFAULTS_KEY: string = 'card.defaults';
    /** 华为 IAP 非消耗型商品。上架前与 AGC「商品运营」里的 ID 核对一致。 */
    static readonly IAP_PRO_PRODUCT: string = 'moment_pro_lifetime';
    static readonly PRO_PRICE_TEXT: string = '¥12';
    static readonly PRO_ORIGINAL_PRICE_TEXT: string = '¥18';
    static readonly TITLE_LIMIT: number = 20;
    static readonly NOTE_LIMIT: number = 200;
    /** 提前提醒的可选档位：0 = 当天 */
    static readonly REMIND_OPTIONS: number[] = [0, 1, 3, 7, 30];
    /** 系统对单个应用的代理提醒上限是 64 条（API 26+），留 4 条余量 */
    static readonly MAX_REMINDERS: number = 60;
    /** 应用内评分引导：创建满 N 个日子后弹一次，之后 90 天内不再打扰 */
    static readonly REVIEW_MIN_EVENTS: number = 3;
    static readonly REVIEW_COOLDOWN_MS: number = 90 * 24 * 60 * 60 * 1000;
    static readonly FORM_NAME_1X2: string = 'moment_1x2';
    static readonly FORM_NAME_2X2: string = 'moment_2x2';
    static readonly FORM_NAME_2X4: string = 'moment_2x4';
    static readonly SUPPORT_EMAIL: string = 'hello@zhongbei.tech';
    static readonly OPERATOR: string = '苏州终北科技有限公司';
    static readonly POLICY_UPDATED_DATE: string = '2026年11月28日';
    /** 应用市场详情页，评分 / 分享 App 用；未上架时打不开会回落成提示 */
    static readonly STORE_DETAIL_URL: string = 'store://appgallery.huawei.com/app/detail?id=tech.zhongbei.momentcountdown';
}
export interface AccentPalette {
    /** 装饰色：插画、图标、选中描边。亮色不能直接承载白字 */
    accent: string;
    /** 白字按钮底：主按钮、FAB */
    strong: string;
    /** 强调色文字：标签、Tab 选中、价格 */
    text: string;
    /** 选中底 */
    soft: string;
}
/** 一组主题色。前 4 个值是浅色模式，后 4 个是深色模式，顺序都是 accent / strong / text / soft。 */
interface AccentRow {
    theme: string;
    values: string[];
}
const ACCENT_TABLE: AccentRow[] = [
    { theme: 'orange', values: ['#FF7A45', '#E8602A', '#B54A1A', 'rgba(255,122,69,0.1)', '#FF8F5E', '#E8602A', '#FF8F5E', 'rgba(255,143,94,0.15)'] },
    { theme: 'pink', values: ['#FF6E8E', '#D9416A', '#B32850', 'rgba(255,110,142,0.1)', '#FF8AA3', '#D9416A', '#FF9DB3', 'rgba(255,138,163,0.16)'] },
    { theme: 'terra', values: ['#C75B39', '#B04A2B', '#9A3E22', 'rgba(199,91,57,0.1)', '#E8845F', '#B04A2B', '#F09A78', 'rgba(232,132,95,0.16)'] },
    { theme: 'blue', values: ['#5B8DEF', '#2F6BE0', '#2457C5', 'rgba(91,141,239,0.1)', '#8FB3F7', '#2F6BE0', '#9DBFF9', 'rgba(143,179,247,0.16)'] },
    { theme: 'green', values: ['#3E8E55', '#2E7A44', '#276E3B', 'rgba(62,142,85,0.1)', '#7CC493', '#2E7A44', '#8FD3A5', 'rgba(124,196,147,0.16)'] }
];
export const ACCENT_THEME_IDS: AccentTheme[] = ['orange', 'pink', 'terra', 'blue', 'green'];
export function accentPalette(theme: AccentTheme, dark: boolean): AccentPalette {
    bjccovmwzrwrad.instrumentFunction(0);
    let row: string[] = ACCENT_TABLE[0].values;
    for (const entry of ACCENT_TABLE) {
        bjccovmwzrwrad.instrumentRegion(0, 1);
        if (entry.theme === theme) {
            bjccovmwzrwrad.instrumentBranch(0, 0, true);
            bjccovmwzrwrad.instrumentRegion(0, 2);
            row = entry.values;
        }
        else {
            bjccovmwzrwrad.instrumentBranch(0, 0, false);
        }
    }
    bjccovmwzrwrad.instrumentRegion(0, 3);
    const offset: number = dark ? (bjccovmwzrwrad.instrumentBranch(0, 1, true), 4) : (bjccovmwzrwrad.instrumentBranch(0, 1, false), 0);
    const palette: AccentPalette = {
        accent: row[offset],
        strong: row[offset + 1],
        text: row[offset + 2],
        soft: row[offset + 3]
    };
    return palette;
}
/** 主题色选择器里的色点（不分明暗，取 strong） */
export function accentSwatch(theme: AccentTheme): string {
    bjccovmwzrwrad.instrumentFunction(1);
    bjccovmwzrwrad.instrumentRegion(1, 1);
    return accentPalette(theme, false).strong;
}
