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

function base(id: string, name: string, categoryId: string, emoji: string, fg: CoverFg, colors: string[],
  deco: DecoSpec[]): CoverSpec {
  const spec: CoverSpec = {
    id: id, name: name, kind: 'base', categoryId: categoryId, fg: fg, pro: false, emoji: emoji,
    colors: colors, deco: deco, scene: ''
  };
  return spec;
}

function illus(id: string, name: string, categoryId: string, emoji: string, fg: CoverFg, colors: string[],
  scene: string, pro: boolean): CoverSpec {
  const spec: CoverSpec = {
    id: id, name: name, kind: 'illus', categoryId: categoryId, fg: fg, pro: pro, emoji: emoji,
    colors: colors, deco: [], scene: scene
  };
  return spec;
}

function blob(x: number, y: number, size: number, color: string): DecoSpec {
  return { kind: 'blob', x: x, y: y, size: size, color: color };
}

function dot(x: number, y: number, size: number, color: string): DecoSpec {
  return { kind: 'dot', x: x, y: y, size: size, color: color };
}

function stripe(color: string): DecoSpec {
  return { kind: 'stripe', x: 0, y: 0, size: 0, color: color };
}

function ring(x: number, y: number, size: number, color: string): DecoSpec {
  return { kind: 'ring', x: x, y: y, size: size, color: color };
}

const BASE_COVERS: CoverSpec[] = [
  // 考试
  base('b_exam_night', '夜空', 'exam', '📚', 'light', ['#4361EE', '#8B4FD9'],
    [dot(75, 20, 0.03, W33), dot(30, 60, 0.02, W25), dot(85, 70, 0.015, W15)]),
  base('b_exam_star', '星点', 'exam', '✏️', 'light', ['#1E2A78', '#3B4FD9'],
    [dot(20, 22, 0.025, W33), dot(70, 14, 0.02, W25), dot(84, 48, 0.03, W33), dot(42, 76, 0.018, W15), dot(12, 58, 0.015, W25)]),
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
  base('b_fest_pine', '松绿', 'fest', '🎄', 'light', ['#1F6B4A', '#0F3F2C'],
    [dot(22, 26, 0.025, 'rgba(255,211,110,0.5)'), dot(70, 18, 0.02, 'rgba(255,211,110,0.4)'), dot(84, 60, 0.028, 'rgba(255,211,110,0.5)')]),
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
  base('b_goal_deep', '深海', 'goal', '🚀', 'light', ['#234E70', '#10293F'],
    [dot(24, 24, 0.02, W25), dot(66, 16, 0.015, W15), dot(82, 44, 0.022, W25)])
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
  return ALL_COVERS;
}

export function baseCovers(): CoverSpec[] {
  return BASE_COVERS;
}

export function illustrationCovers(): CoverSpec[] {
  return ILLUSTRATION_COVERS;
}

export function seriesCovers(): CoverSpec[] {
  return SERIES_COVERS;
}

export function coverById(id: string): CoverSpec {
  for (const cover of ALL_COVERS) {
    if (cover.id === id) {
      return cover;
    }
  }
  return BASE_COVERS[0];
}

export function isProCover(id: string): boolean {
  return coverById(id).pro;
}

export function categoryById(id: string): CategoryDef | null {
  for (const category of BUILTIN_CATEGORIES) {
    if (category.id === id) {
      return category;
    }
  }
  return null;
}

export function emojiOfCategory(categoryId: string, customEmoji: string): string {
  const category: CategoryDef | null = categoryById(categoryId);
  return customEmoji || (category ? category.emoji : '✨');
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
  for (const skin of CARD_SKINS) {
    if (skin.id === id) {
      return skin;
    }
  }
  return CARD_SKINS[0];
}
