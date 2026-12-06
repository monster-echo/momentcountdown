import { AbilityConstant, UIAbility, Want } from '@kit.AbilityKit';
import { display, window } from '@kit.ArkUI';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { AppStore } from '../data/AppStore';
import { ThemeManager } from '../common/ThemeManager';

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
    if (!want.parameters) {
      return '';
    }
    const value: Object | undefined = want.parameters[key];
    if (typeof value === 'string') {
      return value;
    }
    if (typeof value === 'number') {
      return `${value}`;
    }
    return '';
  }

  private intake(want: Want): void {
    const menuCode: string = this.readParam(want, 'menuCode');
    const eventId: string = this.readParam(want, 'eventId');
    if (menuCode === 'create') {
      this.store.requestNav('create');
    } else if (menuCode === 'event' || eventId) {
      this.store.requestNav('event', eventId);
    } else if (menuCode === 'skins') {
      this.store.requestNav('skins');
    } else if (menuCode === 'tools') {
      this.store.requestNav('tools');
    }
  }

  onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    hilog.info(DOMAIN, TAG, 'onCreate');
    AppStorage.setOrCreate('currentBreakpoint', 'sm');
    ThemeManager.init(this.context.getApplicationContext(), null);
    this.intake(want);
  }

  onNewWant(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    hilog.info(DOMAIN, TAG, 'onNewWant');
    this.intake(want);
  }

  /** 断点只认窗口宽度（vp = px ÷ 密度），由 AppStore 统一解析，带滞回防折叠抖动。 */
  private updateWindow(widthPx: number, heightPx: number = 0): void {
    try {
      const d = display.getDefaultDisplaySync();
      const scale: number = d.densityPixels > 0 ? d.densityPixels : 2;
      this.store.updateWindow(widthPx / scale, heightPx / scale);
    } catch (_e) {
      this.store.updateWindow(360, 780);
    }
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    hilog.info(DOMAIN, TAG, 'onWindowStageCreate');
    windowStage.getMainWindow((err, win) => {
      const errCode: number = err ? err.code : 0;
      if (errCode === 0 && win) {
        this.mainWindow = win;
        ThemeManager.init(this.context.getApplicationContext(), win);
        this.updateWindow(win.getWindowProperties().windowRect.width, win.getWindowProperties().windowRect.height);
        try {
          const scale: number = display.getDefaultDisplaySync().densityPixels || 2;
          this.store.updateSafeArea(
            win.getWindowAvoidArea(window.AvoidAreaType.TYPE_SYSTEM).topRect.height / scale,
            win.getWindowAvoidArea(window.AvoidAreaType.TYPE_NAVIGATION_INDICATOR).bottomRect.height / scale);
        } catch (_e) {
          // Non-fatal
        }
        try {
          win.on('windowSizeChange', (size) => {
            this.updateWindow(size.width, size.height);
          });
        } catch (_e) {
          // Non-fatal
        }
      }
    });
    this.store.init(this.context).then(() => {
      ThemeManager.applyMode(this.store.settings.themeMode);
    }).catch((e: Error) => {
      hilog.error(DOMAIN, TAG, 'store init failed: %{public}s', e.message);
    });
    windowStage.loadContent('pages/Index', (err) => {
      if (err.code) {
        hilog.error(DOMAIN, TAG, 'loadContent failed: %{public}s', JSON.stringify(err));
      }
    });
  }

  /** 回到前台：跨零点后天数要重算，提醒也要按新的「今天」重排。 */
  onForeground(): void {
    this.store.refreshToday();
  }

  onWindowStageDestroy(): void {
    if (this.mainWindow) {
      try {
        this.mainWindow.off('windowSizeChange');
      } catch (_e) {
        // Ignore
      }
      this.mainWindow = null;
    }
  }
}
