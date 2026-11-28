import { BreakpointType } from './Types';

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
    if (widthVp >= Layout.BP_LG) {
      return 'lg';
    }
    if (widthVp >= Layout.BP_MD) {
      return 'md';
    }
    return 'sm';
  }

  static resolveBreakpoint(widthVp: number, current: BreakpointType): BreakpointType {
    const next: BreakpointType = Layout.breakpointFor(widthVp);
    if (next === current) {
      return current;
    }
    const boundary: number = next === 'lg' || current === 'lg' ? Layout.BP_LG : Layout.BP_MD;
    return Math.abs(widthVp - boundary) < Layout.BP_HYSTERESIS ? current : next;
  }

  static useSidebar(bp: BreakpointType): boolean {
    return bp === 'lg';
  }

  /**
   * 手机 / 折叠屏上底部标签栏让内容让出的高度。标签栏是盖在页面上的（这样页面里的
   * 底部面板能连标签栏一起罩住），所以每个标签页的滚动内容底部要多留这么多。
   */
  static tabBarInset(bp: BreakpointType): number {
    return bp === 'lg' ? 0 : Layout.TAB_BAR_HEIGHT;
  }

  /** 页面左右留白：手机 16，平板 24 */
  static gutter(bp: BreakpointType): number {
    return bp === 'sm' ? 16 : 24;
  }

  /** 首页列表 / 皮肤馆这类内容流的宽度上限 */
  static contentMax(bp: BreakpointType): number {
    return bp === 'sm' ? 620 : (bp === 'md' ? 760 : 1080);
  }

  /** 设置、表单、法务这类阅读型页面的宽度上限 */
  static readingMax(bp: BreakpointType): number {
    return bp === 'sm' ? 620 : 720;
  }

  /** 封面 / 皮肤网格列数 */
  static gridColumns(bp: BreakpointType): number {
    return bp === 'sm' ? 2 : (bp === 'md' ? 3 : 4);
  }

  static isDarkHex(argb: number): boolean {
    const r: number = (argb >> 16) & 0xFF;
    const g: number = (argb >> 8) & 0xFF;
    const b: number = argb & 0xFF;
    return (0.299 * r + 0.587 * g + 0.114 * b) < 128;
  }
}
