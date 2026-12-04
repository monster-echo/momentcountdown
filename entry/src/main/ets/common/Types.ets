import { SolarDate } from '../model/LunarCalendar';

/** 计时方向：down = 倒数日（距离某天还有 N 天），up = 正数日（已经 / 在一起第 N 天）。 */
export type EventDirection = 'down' | 'up';

/** 重复周期。农历事件只允许 none / yearly。 */
export type EventRepeat = 'none' | 'weekly' | 'monthly' | 'yearly';

export type EventState = 'future' | 'today' | 'past' | 'up' | 'upPending';

export type CountFromMode = 'day1' | 'day0';

/** 首页排序：日期由近到远 / 创建时间 / 拖拽后的自定义顺序。 */
export type SortMode = 'smart' | 'created' | 'custom';

/** 2 月 29 日生日在平年怎么过。 */
export type LeapDayRule = 'feb28' | 'mar1';

/** 主题色 5 选 1（设计规范「我的 → 主题色」）。 */
export type AccentTheme = 'orange' | 'pink' | 'terra' | 'blue' | 'green';

export type ThemeMode = 'system' | 'light' | 'dark';

export type BreakpointType = 'sm' | 'md' | 'lg';

/**
 * 一个日子。存库时字段一一对应列，卡片进程也会原样读到它。
 * targetDate 始终是公历：倒数日存「原始目标日」，正数日存「起始日」；
 * 重复事件每次展示时再按 repeat 推算最近一次，所以不用回写库。
 */
export interface CountdownEvent {
  id: string;
  title: string;
  /** 公历日期 YYYY-MM-DD */
  targetDate: string;
  /** 是否按农历记录。为 true 时 lunarYear/Month/Day/IsLeap 才有意义，且 targetDate 是创建时换算出的公历日。 */
  isLunar: boolean;
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  isLeapMonth: boolean;
  direction: EventDirection;
  repeat: EventRepeat;
  categoryId: string;
  pinned: boolean;
  archived: boolean;
  /** 封面 ID，见 Covers.ets */
  coverId: string;
  /** 自定义照片封面在应用沙箱里的绝对路径；空串表示没有。 */
  customBgPath: string;
  /** 提前提醒天数：0 = 当天 */
  remindDays: number[];
  /** 提醒时间 HH:mm */
  remindTime: string;
  note: string;
  createdAt: number;
  updatedAt: number;
  /** 手动排序值，越小越靠前；默认 0 表示按日期排 */
  sortOrder: number;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  /** 内置分类不可删除，可隐藏 */
  builtin: boolean;
  sortOrder: number;
}

export interface AppSettings {
  defaultRemindTime: string;
  countFrom: CountFromMode;
  leapDayRule: LeapDayRule;
  accent: AccentTheme;
  themeMode: ThemeMode;
  pro: boolean;
  privacyAccepted: boolean;
  /** 「加到桌面」引导是否不再提示 */
  guideDismissed: boolean;
  /** 已完成过一次「首次保存后弹引导」 */
  guideShownOnce: boolean;
  /** 桌面卡片默认皮肤 ID */
  cardSkin1x2: string;
  cardSkin2x2: string;
  cardSkin2x4: string;
  /** 新日子的默认封面 */
  defaultCoverId: string;
}

export interface CategoryStat {
  category: Category;
  total: number;
}

/** 页面与桌面卡片共用的只读计算结果。 */
export interface EventView {
  event: CountdownEvent;
  /** 当前生效的目标日：重复事件 = 今天或之后的最近一次 */
  occurrence: SolarDate;
  /** 库里存的原始日期 */
  base: SolarDate;
  state: EventState;
  /** 天数（非负） */
  days: number;
  /** 大数字：22 / 今天 */
  numberText: string;
  /** 单位：天 */
  unitText: string;
  /** 列表右侧小字：还有 · 天 / 已经 · 天 / 已过 · 可转正数 */
  captionText: string;
  /** 2026.12.20 周日 */
  dateText: string;
  /** 农历事件生效目标日的农历文本：正月初一；非农历为空 */
  lunarText: string;
  /** 每年重复：第 N 次（N 岁 / 第 N 个纪念日）；非每年重复为 0 */
  occurrenceIndex: number;
  /** 倒数进度（以创建日为起点，0–100） */
  progressPercent: number;
  elapsedDays: number;
  totalDays: number;
}

export interface DurationBreakdown {
  days: number;
  weeks: number;
  weekRemainder: number;
  totalMonths: number;
  years: number;
  months: number;
}

/** 路由参数 */
export interface EditRouteParams {
  eventId: string;
  templateId: string;
}

export interface EventRouteParams {
  eventId: string;
  /** 进入详情后直接执行的动作：分享海报 / 加到桌面引导 */
  action: string;
}

export interface LegalDocParams {
  docType: 'privacy' | 'agreement';
}

export type NavTarget = 'event' | 'create' | 'archive' | 'skins';

/** 导航请求：桌面卡片 / 快捷方式 / 提醒通知 → 页面 */
export interface NavRequest {
  target: NavTarget;
  eventId: string;
}

/** 桌面卡片绑定：一张卡片展示哪几个日子、用什么皮肤。 */
export interface CardBinding {
  formId: string;
  formName: string;
  /** 1 = 1×2，2 = 2×2，3 = 2×4 */
  dimension: number;
  primaryEventId: string;
  secondaryEventId: string;
  skinId: string;
  updatedAt: number;
}
