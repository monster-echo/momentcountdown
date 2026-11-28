import { common, Configuration, ConfigurationConstant, EnvironmentCallback } from '@kit.AbilityKit';
import { resourceManager } from '@kit.LocalizationKit';
import { window } from '@kit.ArkUI';
import { settings } from '@kit.BasicServicesKit';
import { ThemeMode } from './Types';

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
    if (ThemeManager.loopMotion === null) {
      ThemeManager.loopMotion = true;
      try {
        const context = ThemeManager.appContext;
        if (context) {
          const value: string = settings.getValueSync(context, 'animator_duration_scale', '1');
          ThemeManager.loopMotion = Number(value) !== 0;
        }
      } catch (_e) {
        ThemeManager.loopMotion = true;
      }
    }
    return ThemeManager.loopMotion;
  }

  static init(appContext: common.ApplicationContext, mainWindow: window.Window | null): void {
    if (!ThemeManager.appContext || !ThemeManager.mainWindow) {
      ThemeManager.appContext = appContext;
      ThemeManager.mainWindow = mainWindow;
    }
    try {
      const callback: EnvironmentCallback = {
        onConfigurationUpdated: (config: Configuration) => {
          ThemeManager.applyChrome(ThemeManager.isDarkConfig(config.colorMode));
        },
        onMemoryLevel: () => {
        }
      };
      appContext.on('environment', callback);
    } catch (_e) {
      // Non-fatal
    }
  }

  private static isDarkConfig(mode: number | undefined): boolean {
    return mode === ConfigurationConstant.ColorMode.COLOR_MODE_DARK;
  }

  /** 当前生效的是不是深色。读资源管理器已解析好的配置（已包含用户在应用内选的深浅色）。 */
  static isDarkNow(): boolean {
    const context = ThemeManager.appContext;
    if (!context) {
      return false;
    }
    try {
      return context.resourceManager.getConfigurationSync().colorMode === resourceManager.ColorMode.DARK;
    } catch (_e) {
      return false;
    }
  }

  static applyMode(mode: ThemeMode): void {
    const colorMode = mode === 'light'
      ? ConfigurationConstant.ColorMode.COLOR_MODE_LIGHT
      : mode === 'dark'
        ? ConfigurationConstant.ColorMode.COLOR_MODE_DARK
        : ConfigurationConstant.ColorMode.COLOR_MODE_NOT_SET;
    try {
      ThemeManager.appContext?.setColorMode(colorMode);
    } catch (_e) {
      // Non-fatal
    }
    // setColorMode 后立刻读配置可能还是旧值，延后一帧再刷系统栏
    setTimeout(() => {
      ThemeManager.applyChrome(ThemeManager.isDarkNow());
    }, 60);
  }

  /**
   * 详情页：状态栏底色跟着封面顶部色走，文字用封面墨色（深封面白字 / 浅封面深字）。
   * 只改系统栏颜色、不让内容压到栏下：NavDestination 自己会避让状态栏，硬铺会被裁掉，
   * 之前只改文字色不改底色，就出现「白字 + 米色栏」看不清的问题。
   */
  static setImmersive(fullScreen: boolean, lightStatusBarText: boolean, barColor: string = ''): void {
    const win = ThemeManager.mainWindow;
    if (!win) {
      return;
    }
    try {
      win.setWindowLayoutFullScreen(fullScreen).catch(() => {});
      ThemeManager.immersiveLight = fullScreen ? lightStatusBarText : null;
      ThemeManager.immersiveBarColor = fullScreen ? barColor : '';
      ThemeManager.applyChrome(ThemeManager.isDarkNow());
    } catch (_e) {
      // Non-fatal
    }
  }

  private static applyChrome(dark: boolean): void {
    const win = ThemeManager.mainWindow;
    if (!win) {
      return;
    }
    const bg = dark ? '#1C1814' : '#FBF4EC';
    const normalContent = dark ? '#F5ECE1' : '#33291F';
    const immersive: boolean = ThemeManager.immersiveLight !== null;
    const content = immersive
      ? (ThemeManager.immersiveLight ? '#FFFFFF' : '#3A2A1E')
      : normalContent;
    const statusBar = immersive && ThemeManager.immersiveBarColor !== ''
      ? ThemeManager.immersiveBarColor
      : bg;
    try {
      win.setWindowBackgroundColor(bg);
      win.setWindowSystemBarProperties({
        statusBarColor: statusBar,
        statusBarContentColor: content,
        navigationBarColor: bg,
        navigationBarContentColor: normalContent
      }).catch(() => {});
    } catch (_e) {
      // Non-fatal
    }
  }
}
