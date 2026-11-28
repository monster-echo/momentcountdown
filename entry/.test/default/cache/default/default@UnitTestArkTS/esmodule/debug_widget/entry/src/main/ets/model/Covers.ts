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
let bjccovmwzrwqkr = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/model/Covers.ets", hash: "276d043c123a9a22006d3799c60723074d63e9dbd17c8aedac59281a26711b9d", lineCnt: 254, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "base", count: 0, regions: { 0: { startLoc: { line: 62, col: 1 }, endLoc: { line: 69, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 64, col: 3 }, endLoc: { line: 69, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 0 }, 1: { name: "illus", count: 0, regions: { 0: { startLoc: { line: 71, col: 1 }, endLoc: { line: 78, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 73, col: 3 }, endLoc: { line: 78, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 }, 2: { name: "blob", count: 0, regions: { 0: { startLoc: { line: 80, col: 1 }, endLoc: { line: 82, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 81, col: 3 }, endLoc: { line: 82, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "dot", count: 0, regions: { 0: { startLoc: { line: 84, col: 1 }, endLoc: { line: 86, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 85, col: 3 }, endLoc: { line: 86, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 3 }, 4: { name: "stripe", count: 0, regions: { 0: { startLoc: { line: 88, col: 1 }, endLoc: { line: 90, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 89, col: 3 }, endLoc: { line: 90, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 4 }, 5: { name: "ring", count: 0, regions: { 0: { startLoc: { line: 92, col: 1 }, endLoc: { line: 94, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 93, col: 3 }, endLoc: { line: 94, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 5 }, 6: { name: "allCovers", count: 0, regions: { 0: { startLoc: { line: 168, col: 1 }, endLoc: { line: 170, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 169, col: 3 }, endLoc: { line: 170, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 6 }, 7: { name: "baseCovers", count: 0, regions: { 0: { startLoc: { line: 172, col: 1 }, endLoc: { line: 174, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 173, col: 3 }, endLoc: { line: 174, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 7 }, 8: { name: "illustrationCovers", count: 0, regions: { 0: { startLoc: { line: 176, col: 1 }, endLoc: { line: 178, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 177, col: 3 }, endLoc: { line: 178, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 8 }, 9: { name: "seriesCovers", count: 0, regions: { 0: { startLoc: { line: 180, col: 1 }, endLoc: { line: 182, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 181, col: 3 }, endLoc: { line: 182, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 9 }, 10: { name: "coverById", count: 0, regions: { 0: { startLoc: { line: 184, col: 1 }, endLoc: { line: 191, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 185, col: 3 }, endLoc: { line: 189, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 186, col: 26 }, endLoc: { line: 188, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 190, col: 3 }, endLoc: { line: 191, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 186, col: 9 }, endLoc: { line: 186, col: 24 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 10 }, 11: { name: "isProCover", count: 0, regions: { 0: { startLoc: { line: 193, col: 1 }, endLoc: { line: 195, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 194, col: 3 }, endLoc: { line: 195, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 11 }, 12: { name: "categoryById", count: 0, regions: { 0: { startLoc: { line: 197, col: 1 }, endLoc: { line: 204, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 198, col: 3 }, endLoc: { line: 202, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 199, col: 29 }, endLoc: { line: 201, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 203, col: 3 }, endLoc: { line: 204, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 199, col: 9 }, endLoc: { line: 199, col: 27 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 12 }, 13: { name: "emojiOfCategory", count: 0, regions: { 0: { startLoc: { line: 206, col: 1 }, endLoc: { line: 209, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 207, col: 3 }, endLoc: { line: 209, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 208, col: 26 }, endLoc: { line: 208, col: 57 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 13 }, 14: { name: "cardSkinById", count: 0, regions: { 0: { startLoc: { line: 246, col: 1 }, endLoc: { line: 253, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 247, col: 3 }, endLoc: { line: 251, col: 4 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 248, col: 25 }, endLoc: { line: 250, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 252, col: 3 }, endLoc: { line: 253, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 248, col: 9 }, endLoc: { line: 248, col: 23 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 14 } }, exeLine: { 0: 9, 1: 10, 2: 12, 3: 13, 4: 15, 5: 16, 6: 18, 7: 19, 8: 22, 9: 23, 10: 24, 11: 25, 12: 27, 13: 28, 14: 29, 15: 30, 16: 32, 17: 33, 18: 35, 19: 39, 20: 40, 21: 41, 22: 42, 23: 43, 24: 46, 25: 47, 26: 48, 27: 49, 28: 50, 29: 51, 30: 52, 31: 53, 32: 54, 33: 57, 34: 58, 35: 59, 36: 60, 37: 62, 38: 63, 39: 64, 40: 65, 41: 66, 42: 68, 43: 71, 44: 72, 45: 73, 46: 74, 47: 75, 48: 77, 49: 80, 50: 81, 51: 84, 52: 85, 53: 88, 54: 89, 55: 92, 56: 93, 57: 96, 58: 98, 59: 99, 60: 100, 61: 101, 62: 102, 63: 104, 64: 105, 65: 106, 66: 108, 67: 109, 68: 110, 69: 112, 70: 113, 71: 114, 72: 115, 73: 117, 74: 118, 75: 119, 76: 121, 77: 122, 78: 123, 79: 125, 80: 126, 81: 127, 82: 129, 83: 130, 84: 131, 85: 132, 86: 135, 87: 136, 88: 137, 89: 138, 90: 139, 91: 140, 92: 141, 93: 142, 94: 143, 95: 144, 96: 145, 97: 146, 98: 147, 99: 148, 100: 149, 101: 150, 102: 151, 103: 154, 104: 155, 105: 156, 106: 157, 107: 158, 108: 161, 109: 162, 110: 163, 111: 166, 112: 168, 113: 169, 114: 172, 115: 173, 116: 176, 117: 177, 118: 180, 119: 181, 120: 184, 121: 185, 122: 186, 123: 187, 124: 190, 125: 193, 126: 194, 127: 197, 128: 198, 129: 199, 130: 200, 131: 203, 132: 206, 133: 207, 134: 208, 135: 213, 136: 215, 137: 216, 138: 217, 139: 219, 140: 220, 141: 222, 142: 224, 143: 226, 144: 228, 145: 235, 146: 236, 147: 237, 148: 238, 149: 239, 150: 240, 151: 241, 152: 242, 153: 243, 154: 246, 155: 247, 156: 248, 157: 249, 158: 252 } });
/**
 * 封面目录：24 款基础 + 16 款插画 + 4 款系列（Pro）+ 相册（Pro），全部代码绘制，零图片资源。
 *
 * fg 决定压在封面上的文字颜色：浅色封面（奶油、浅黄、浅粉、浅蓝）必须用深色字（设计规范 §2.1.1）。
 * 基础封面 = 渐变 + 装饰（圆斑 / 条纹 / 星点 / 圆环）+ 分类 emoji 水印；
 * 插画 / 系列封面 = 渐变 + 矢量场景，场景在 CoverPainter 里画。
 */
export type CoverKind = 'base' | 'illus' | 'series' | 'photo';
export type CoverFg = 'light' | 'dark';
export interface DecoSpec {
    kind: 'blob' | 'stripe' | 'dot' | 'ring';
    /** 圆心 / 左上角，占封面宽高的百分比 */
    x: number;
    y: number;
    /** 直径占封面短边的比例 */
    size: number;
    color: string;
}
export interface CoverSpec {
    id: string;
    name: string;
    kind: CoverKind;
    /** 归属分类；系列封面为 any */
    categoryId: string;
    fg: CoverFg;
    pro: boolean;
    emoji: string;
    /** 135° 渐变，从左上到右下 */
    colors: string[];
    deco: DecoSpec[];
    /** 场景 ID，空串 = 无插画 */
    scene: string;
}
/** 内置分类。顺序即首页分类条的顺序。 */
export interface CategoryDef {
    id: string;
    name: string;
    emoji: string;
    defaultCoverId: string;
}
export const BUILTIN_CATEGORIES: CategoryDef[] = [
    { id: 'exam', name: '考试', emoji: '📚', defaultCoverId: 'b_exam_night' },
    { id: 'love', name: '纪念', emoji: '💕', defaultCoverId: 'b_love_rose' },
    { id: 'bday', name: '生日', emoji: '🎂', defaultCoverId: 'b_bday_cream' },
    { id: 'fest', name: '节日', emoji: '🧧', defaultCoverId: 'b_fest_crimson' },
    { id: 'work', name: '工作', emoji: '💼', defaultCoverId: 'b_work_sunny' },
    { id: 'trip', name: '旅行', emoji: '✈️', defaultCoverId: 'b_trip_sky' },
    { id: 'life', name: '生活', emoji: '🏠', defaultCoverId: 'b_life_sage' },
    { id: 'goal', name: '目标', emoji: '🎯', defaultCoverId: 'b_goal_mint' }
];
const W33: string = 'rgba(255,255,255,0.33)';
const W25: string = 'rgba(255,255,255,0.25)';
const W15: string = 'rgba(255,255,255,0.15)';
const W10: string = 'rgba(255,255,255,0.1)';
function base(id: string, name: string, categoryId: string, emoji: string, fg: CoverFg, colors: string[], deco: DecoSpec[]): CoverSpec {
    bjccovmwzrwqkr.instrumentFunction(0);
    bjccovmwzrwqkr.instrumentRegion(0, 1);
    const spec: CoverSpec = {
        id: id, name: name, kind: 'base', categoryId: categoryId, fg: fg, pro: false, emoji: emoji,
        colors: colors, deco: deco, scene: ''
    };
    return spec;
}
function illus(id: string, name: string, categoryId: string, emoji: string, fg: CoverFg, colors: string[], scene: string, pro: boolean): CoverSpec {
    bjccovmwzrwqkr.instrumentFunction(1);
    bjccovmwzrwqkr.instrumentRegion(1, 1);
    const spec: CoverSpec = {
        id: id, name: name, kind: 'illus', categoryId: categoryId, fg: fg, pro: pro, emoji: emoji,
        colors: colors, deco: [], scene: scene
    };
    return spec;
}
function blob(x: number, y: number, size: number, color: string): DecoSpec {
    bjccovmwzrwqkr.instrumentFunction(2);
    bjccovmwzrwqkr.instrumentRegion(2, 1);
    return { kind: 'blob', x: x, y: y, size: size, color: color };
}
function dot(x: number, y: number, size: number, color: string): DecoSpec {
    bjccovmwzrwqkr.instrumentFunction(3);
    bjccovmwzrwqkr.instrumentRegion(3, 1);
    return { kind: 'dot', x: x, y: y, size: size, color: color };
}
function stripe(color: string): DecoSpec {
    bjccovmwzrwqkr.instrumentFunction(4);
    bjccovmwzrwqkr.instrumentRegion(4, 1);
    return { kind: 'stripe', x: 0, y: 0, size: 0, color: color };
}
function ring(x: number, y: number, size: number, color: string): DecoSpec {
    bjccovmwzrwqkr.instrumentFunction(5);
    bjccovmwzrwqkr.instrumentRegion(5, 1);
    return { kind: 'ring', x: x, y: y, size: size, color: color };
}
const BASE_COVERS: CoverSpec[] = [
    // 考试
    base('b_exam_night', '夜空', 'exam', '📚', 'light', ['#4361EE', '#8B4FD9'], [dot(75, 20, 0.03, W33), dot(30, 60, 0.02, W25), dot(85, 70, 0.015, W15)]),
    base('b_exam_star', '星点', 'exam', '✏️', 'light', ['#1E2A78', '#3B4FD9'], [dot(20, 22, 0.025, W33), dot(70, 14, 0.02, W25), dot(84, 48, 0.03, W33), dot(42, 76, 0.018, W15), dot(12, 58, 0.015, W25)]),
    base('b_exam_ink', '墨蓝', 'exam', '🎓', 'light', ['#27364F', '#15202F'], [ring(78, 28, 0.46, W15)]),
    // 纪念
    base('b_love_rose', '心动', 'love', '💕', 'light', ['#CC3D69', '#B82A55'], [blob(80, 30, 0.29, W25)]),
    base('b_love_blush', '粉雾', 'love', '🌸', 'dark', ['#FF8FB4', '#E85D8A'], [blob(22, 78, 0.32, 'rgba(255,255,255,0.5)')]),
    base('b_love_plum', '玫瑰', 'love', '🌹', 'light', ['#8E2A55', '#5E1636'], [blob(82, 26, 0.26, 'rgba(255,179,199,0.3)')]),
    // 生日
    base('b_bday_cream', '奶油', 'bday', '🎂', 'dark', ['#FFD9A8', '#FFB3C7'], [blob(20, 80, 0.21, 'rgba(255,255,255,0.5)')]),
    base('b_bday_peach', '蜜桃', 'bday', '🎈', 'dark', ['#FFC9A3', '#FF9E7A'], [blob(80, 24, 0.28, 'rgba(255,255,255,0.4)'), blob(14, 88, 0.12, 'rgba(255,255,255,0.3)')]),
    base('b_bday_mint', '薄荷', 'bday', '🎁', 'dark', ['#B9E8D2', '#7CCBB0'], [ring(76, 30, 0.42, 'rgba(255,255,255,0.6)')]),
    // 节日
    base('b_fest_crimson', '喜庆', 'fest', '🧧', 'light', ['#D93A41', '#A81820'], [blob(85, 25, 0.25, 'rgba(255,211,110,0.4)')]),
    base('b_fest_gold', '灯笼', 'fest', '🏮', 'light', ['#E8452C', '#B3201C'], [stripe('rgba(255,211,110,0.22)')]),
    base('b_fest_pine', '松绿', 'fest', '🎄', 'light', ['#1F6B4A', '#0F3F2C'], [dot(22, 26, 0.025, 'rgba(255,211,110,0.5)'), dot(70, 18, 0.02, 'rgba(255,211,110,0.4)'), dot(84, 60, 0.028, 'rgba(255,211,110,0.5)')]),
    // 工作
    base('b_work_sunny', '暖阳', 'work', '💰', 'dark', ['#FFDF7E', '#F0A73B'], [stripe('rgba(255,255,255,0.14)')]),
    base('b_work_graphite', '石墨', 'work', '💼', 'light', ['#4A4F5A', '#2E323A'], [blob(80, 22, 0.34, W10)]),
    base('b_work_teal', '海蓝', 'work', '📈', 'light', ['#1F7A8C', '#14596A'], [ring(20, 80, 0.5, W15)]),
    // 旅行
    base('b_trip_sky', '晴空', 'trip', '✈️', 'light', ['#2872BD', '#245FA3'], [blob(30, 30, 0.29, 'rgba(255,255,255,0.7)')]),
    base('b_trip_sea', '海风', 'trip', '🌊', 'light', ['#2AA6C4', '#1B7FA8'], [stripe('rgba(255,255,255,0.14)')]),
    base('b_trip_dusk', '远山', 'trip', '🗺️', 'light', ['#3F6FB5', '#7A5FB0'], [blob(78, 24, 0.24, 'rgba(255,217,168,0.3)')]),
    // 生活
    base('b_life_sage', '鼠尾草', 'life', '🏠', 'dark', ['#C9D8B8', '#9DB88A'], [ring(24, 78, 0.4, 'rgba(255,255,255,0.5)')]),
    base('b_life_oat', '燕麦', 'life', '🪴', 'dark', ['#EBDCC8', '#D8C2A6'], [stripe('rgba(255,255,255,0.3)')]),
    base('b_life_terra', '陶土', 'life', '☕', 'light', ['#BF5F3F', '#8F4128'], [blob(80, 26, 0.3, W15)]),
    // 目标
    base('b_goal_mint', '青柠', 'goal', '🎯', 'dark', ['#7ED6A0', '#3E9E63'], [ring(76, 28, 0.38, 'rgba(255,255,255,0.4)')]),
    base('b_goal_field', '麦田', 'goal', '🏆', 'dark', ['#F2C94C', '#D9A32E'], [stripe('rgba(255,255,255,0.2)')]),
    base('b_goal_deep', '深海', 'goal', '🚀', 'light', ['#234E70', '#10293F'], [dot(24, 24, 0.02, W25), dot(66, 16, 0.015, W15), dot(82, 44, 0.022, W25)])
];
const ILLUSTRATION_COVERS: CoverSpec[] = [
    illus('i_exam_desk', '夜空书桌', 'exam', '📚', 'light', ['#3B4FD9', '#7C4FD6'], 'desk', false),
    illus('i_exam_books', '书山', 'exam', '📖', 'light', ['#1F2A6B', '#4A3FA5'], 'books', true),
    illus('i_love_heart', '粉色心动', 'love', '💕', 'light', ['#E2457A', '#B02457'], 'heart', false),
    illus('i_love_letter', '情书', 'love', '💌', 'dark', ['#FF9EBB', '#F0679A'], 'letter', true),
    illus('i_bday_cake', '生日蛋糕', 'bday', '🎂', 'dark', ['#FFC9A3', '#FF8FA3'], 'cake', false),
    illus('i_bday_gift', '礼物', 'bday', '🎁', 'light', ['#6C7BF0', '#4A55C8'], 'gift', true),
    illus('i_fest_lantern', '红灯笼', 'fest', '🧧', 'light', ['#D93A41', '#8E1218'], 'lantern', false),
    illus('i_fest_moon', '满月', 'fest', '🥮', 'light', ['#1B2A5E', '#3D2E7A'], 'moon', true),
    illus('i_work_payday', '发薪日', 'work', '💰', 'dark', ['#F5C84B', '#E09A2B'], 'payday', true),
    illus('i_work_coffee', '咖啡', 'work', '☕', 'light', ['#6B4F3A', '#43301F'], 'coffee', true),
    illus('i_trip_cloud', '云端旅行', 'trip', '✈️', 'light', ['#3D8BD4', '#1F5FA8'], 'plane', true),
    illus('i_trip_mountain', '山与路', 'trip', '🏔️', 'light', ['#2F7D6B', '#174F45'], 'mountain', true),
    illus('i_life_window', '窗边', 'life', '🪴', 'dark', ['#F2C9A0', '#E39A6B'], 'window', true),
    illus('i_life_tea', '一杯茶', 'life', '🍵', 'dark', ['#8FAE9A', '#5C7D69'], 'tea', true),
    illus('i_goal_flag', '登顶', 'goal', '🏅', 'light', ['#3E9E63', '#1F6B45'], 'flag', true),
    illus('i_goal_target', '靶心', 'goal', '🎯', 'light', ['#E5533D', '#A82A22'], 'target', true)
];
const SERIES_COVERS: CoverSpec[] = [
    illus('s_night_galaxy', '星夜 · 银河', 'any', '✨', 'light', ['#0E1230', '#2B1E5C'], 'galaxy', true),
    illus('s_night_meteor', '星夜 · 流星', 'any', '🌠', 'light', ['#101736', '#241650'], 'meteor', true),
    illus('s_mag_autumn', '杂志 · 秋', 'any', '🍂', 'dark', ['#B8A488', '#7D6A52'], 'paper', true),
    illus('s_mag_field', '杂志 · 山野', 'any', '⛰️', 'dark', ['#8FAE9A', '#5C7D69'], 'paper', true)
];
export const PHOTO_COVER: CoverSpec = {
    id: 'photo', name: '我的照片', kind: 'photo', categoryId: 'any', fg: 'light', pro: true, emoji: '📷',
    colors: ['#4E7D6B', '#2F5447'], deco: [], scene: ''
};
const ALL_COVERS: CoverSpec[] = BASE_COVERS.concat(ILLUSTRATION_COVERS).concat(SERIES_COVERS).concat([PHOTO_COVER]);
export function allCovers(): CoverSpec[] {
    bjccovmwzrwqkr.instrumentFunction(6);
    bjccovmwzrwqkr.instrumentRegion(6, 1);
    return ALL_COVERS;
}
export function baseCovers(): CoverSpec[] {
    bjccovmwzrwqkr.instrumentFunction(7);
    bjccovmwzrwqkr.instrumentRegion(7, 1);
    return BASE_COVERS;
}
export function illustrationCovers(): CoverSpec[] {
    bjccovmwzrwqkr.instrumentFunction(8);
    bjccovmwzrwqkr.instrumentRegion(8, 1);
    return ILLUSTRATION_COVERS;
}
export function seriesCovers(): CoverSpec[] {
    bjccovmwzrwqkr.instrumentFunction(9);
    bjccovmwzrwqkr.instrumentRegion(9, 1);
    return SERIES_COVERS;
}
export function coverById(id: string): CoverSpec {
    bjccovmwzrwqkr.instrumentFunction(10);
    for (const cover of ALL_COVERS) {
        bjccovmwzrwqkr.instrumentRegion(10, 1);
        if (cover.id === id) {
            bjccovmwzrwqkr.instrumentBranch(10, 0, true);
            bjccovmwzrwqkr.instrumentRegion(10, 2);
            return cover;
        }
        else {
            bjccovmwzrwqkr.instrumentBranch(10, 0, false);
        }
    }
    bjccovmwzrwqkr.instrumentRegion(10, 3);
    return BASE_COVERS[0];
}
export function isProCover(id: string): boolean {
    bjccovmwzrwqkr.instrumentFunction(11);
    bjccovmwzrwqkr.instrumentRegion(11, 1);
    return coverById(id).pro;
}
export function categoryById(id: string): CategoryDef | null {
    bjccovmwzrwqkr.instrumentFunction(12);
    for (const category of BUILTIN_CATEGORIES) {
        bjccovmwzrwqkr.instrumentRegion(12, 1);
        if (category.id === id) {
            bjccovmwzrwqkr.instrumentBranch(12, 0, true);
            bjccovmwzrwqkr.instrumentRegion(12, 2);
            return category;
        }
        else {
            bjccovmwzrwqkr.instrumentBranch(12, 0, false);
        }
    }
    bjccovmwzrwqkr.instrumentRegion(12, 3);
    return null;
}
export function emojiOfCategory(categoryId: string, customEmoji: string): string {
    bjccovmwzrwqkr.instrumentFunction(13);
    bjccovmwzrwqkr.instrumentRegion(13, 1);
    const category: CategoryDef | null = categoryById(categoryId);
    return customEmoji || (category ? (bjccovmwzrwqkr.instrumentBranch(13, 0, true), category.emoji) : (bjccovmwzrwqkr.instrumentBranch(13, 0, false), '✨'));
}
// ------------------------------------------------------------------ 桌面卡片皮肤
export type CardSkinKind = 'cover' | 'solid' | 'gradient' | 'scene';
export interface CardSkin {
    id: string;
    name: string;
    /** 系列：基础（免费）/ 高级（Pro） */
    pro: boolean;
    kind: CardSkinKind;
    /** 跟随事件封面 */
    coverId: string;
    /** 渐变皮肤的两个颜色 */
    colors: string[];
    /** 文字颜色：light = 白字，dark = 深色字 */
    fg: CoverFg;
    /** 皮肤馆里的示例事件封面 */
    sampleCoverId: string;
}
/**
 * 2×2 / 2×4 卡片皮肤。基础 4 款免费（极简白、深空黑、暖纸米、柔和渐变）+「跟随封面」；
 * 星夜 / 杂志 / 新春 / 我的照片为 Pro（仅在 2×4 卡上可选）。
 */
export const CARD_SKINS: CardSkin[] = [
    { id: 'skin_cover', name: '跟随封面', pro: false, kind: 'cover', coverId: '', colors: [], fg: 'light', sampleCoverId: 'b_exam_night' },
    { id: 'skin_white', name: '极简白', pro: false, kind: 'solid', coverId: '', colors: ['#FFFFFF', '#FFFFFF'], fg: 'dark', sampleCoverId: 'b_exam_night' },
    { id: 'skin_black', name: '深空黑', pro: false, kind: 'solid', coverId: '', colors: ['#1B1B20', '#101014'], fg: 'light', sampleCoverId: 'b_exam_night' },
    { id: 'skin_paper', name: '暖纸米', pro: false, kind: 'solid', coverId: '', colors: ['#F4EAD8', '#E9DAC2'], fg: 'dark', sampleCoverId: 'b_exam_night' },
    { id: 'skin_gradient', name: '柔和渐变', pro: false, kind: 'gradient', coverId: '', colors: ['#F08F5A', '#D9552A'], fg: 'light', sampleCoverId: 'b_exam_night' },
    { id: 'skin_night', name: '星夜', pro: true, kind: 'cover', coverId: 's_night_galaxy', colors: [], fg: 'light', sampleCoverId: 's_night_galaxy' },
    { id: 'skin_mag', name: '杂志', pro: true, kind: 'cover', coverId: 's_mag_autumn', colors: [], fg: 'dark', sampleCoverId: 's_mag_autumn' },
    { id: 'skin_spring', name: '新春', pro: true, kind: 'cover', coverId: 'b_fest_gold', colors: [], fg: 'light', sampleCoverId: 'b_fest_gold' }
];
export function cardSkinById(id: string): CardSkin {
    bjccovmwzrwqkr.instrumentFunction(14);
    for (const skin of CARD_SKINS) {
        bjccovmwzrwqkr.instrumentRegion(14, 1);
        if (skin.id === id) {
            bjccovmwzrwqkr.instrumentBranch(14, 0, true);
            bjccovmwzrwqkr.instrumentRegion(14, 2);
            return skin;
        }
        else {
            bjccovmwzrwqkr.instrumentBranch(14, 0, false);
        }
    }
    bjccovmwzrwqkr.instrumentRegion(14, 3);
    return CARD_SKINS[0];
}
