import { AccentTheme } from './Types';

/**
 * 应用级常量。改名 / 改包名 / 改商品 ID 只动这里；
 * bundleName 同时写在 module.json5 与 shortcuts_config.json，改的时候三处一起改。
 */
export class AppConstants {
  static readonly APP_NAME: string = '时光倒数';
  static readonly BUNDLE_NAME: string = 'tech.zhongbei.momentcountdown';
  static readonly DB_NAME: string = 'moment_countdown.db';
  /** 卡片进程首帧用的「最近日子」快照放在 Preferences，读得到就立刻画，读不到再查库 */
  static readonly PREFS_NAME: string = 'moment_prefs';
  static readonly CARD_DEFAULTS_KEY: string = 'card.defaults';
  /** 首页排序模式，跟卡片快照放同一个 Preferences */
  static readonly SORT_MODE_KEY: string = 'home.sortMode';
  /** 冷启动首帧同步判定是否启用隐私密码锁 */
  static readonly PIN_ENABLED_KEY: string = 'security.pinEnabled';

  /** 华为 IAP 非消耗型商品。上架前与 AGC「商品运营」里的 ID 核对一致。 */
  static readonly IAP_PRO_PRODUCT: string = 'moment_pro_lifetime';
  static readonly PRO_PRICE_TEXT: string = '';
  static readonly PRO_ORIGINAL_PRICE_TEXT: string = '';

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
  static readonly POLICY_UPDATED_DATE: string = '2026年12月6日';
  /** 应用市场详情页，评分 / 分享 App 用；未上架时打不开会回落成提示 */
  static readonly STORE_DETAIL_URL: string =
    'store://appgallery.huawei.com/app/detail?id=tech.zhongbei.momentcountdown';
}

export interface AccentPalette {
  /** 装饰色：插画、图标、选中描边。亮色不能直接承载白字 */
  accent: string;
  /** 白字按钮底：主按钮、FAB（对比度 ≥ 4.9:1） */
  strong: string;
  /** 强调色文字：标签、Tab 选中、价格（对比度 ≥ 4.8:1） */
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
  { theme: 'orange', values: ['#FF7A45', '#C24616', '#A84215', 'rgba(255,122,69,0.1)', '#FF8F5E', '#C24616', '#FF9A6E', 'rgba(255,143,94,0.15)'] },
  { theme: 'pink', values: ['#FF6E8E', '#B82D56', '#A6244B', 'rgba(255,110,142,0.1)', '#FF8AA3', '#B82D56', '#FF9DB3', 'rgba(255,138,163,0.16)'] },
  { theme: 'terra', values: ['#C75B39', '#A84324', '#963A1E', 'rgba(199,91,57,0.1)', '#E8845F', '#A84324', '#F09A78', 'rgba(232,132,95,0.16)'] },
  { theme: 'blue', values: ['#5B8DEF', '#2457C5', '#1E4EB8', 'rgba(91,141,239,0.1)', '#8FB3F7', '#2457C5', '#9DBFF9', 'rgba(143,179,247,0.16)'] },
  { theme: 'green', values: ['#3E8E55', '#266D3B', '#216335', 'rgba(62,142,85,0.1)', '#7CC493', '#266D3B', '#8FD3A5', 'rgba(124,196,147,0.16)'] }
];

export const ACCENT_THEME_IDS: AccentTheme[] = ['orange', 'pink', 'terra', 'blue', 'green'];

export function accentPalette(theme: AccentTheme, dark: boolean): AccentPalette {
  let row: string[] = ACCENT_TABLE[0].values;
  for (const entry of ACCENT_TABLE) {
    if (entry.theme === theme) {
      row = entry.values;
    }
  }
  const offset: number = dark ? 4 : 0;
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
  return accentPalette(theme, false).strong;
}
