import { AppConstants } from '../common/Constants';
import { EditRouteParams, EventView, LegalDocParams } from '../common/Types';
import { Layout } from '../common/Layout';
import { AppStore } from '../data/AppStore';
import { BottomSheet, ProBadge } from '../components/Ui';
import { PinLockOverlay } from '../components/PinLockOverlay';
import { defaultView } from '../components/EventCards';
import { WidgetGuideSheet } from '../components/WidgetGuide';
import { HomeView } from '../views/HomeView';
import { ToolsView } from '../views/ToolsView';
import { SkinsView } from '../views/SkinsView';
import { MeView } from '../views/MeView';
import { EventDetailPage } from './EventDetailPage';
import { EventEditPage } from './EventEditPage';
import { ArchivePage } from './ArchivePage';
import { ProStorePage } from './ProStorePage';
import { LegalDocPage } from './LegalDocPage';

interface DetailParams {
  eventId: string;
  action: string;
}

/**
 * 应用外壳：手机 / 折叠屏是「底部四 Tab（倒数 / 工具 / 皮肤馆 / 我的）+ 各自导航栈」；
 * 平板横屏与 2in1 换成左侧导航栏，首页那条栈用 Navigation 分栏（列表 | 详情）。
 */
@Entry
@ComponentV2
struct Index {
  @Local store: AppStore = AppStore.getInstance();
  @Local guideView: EventView = defaultView();
  @Local homeBarVisible: boolean = true;
  @Local toolsBarVisible: boolean = true;
  @Local skinsBarVisible: boolean = true;
  @Local meBarVisible: boolean = true;
  private ticker: number = -1;

  aboutToAppear(): void {
    this.store.registerNavHandler((req) => {
      this.handleNav(req.target, req.eventId, '');
    });
    setTimeout(() => {
      this.ensureSplitPlaceholder();
    }, 80);
  }

  private ensureSplitPlaceholder(): void {
    const stack: NavPathStack = this.store.homeStack;
    const names: string[] = stack.getAllPathName();
    if (this.isLg() && names.length === 0) {
      stack.pushPath({ name: 'placeholder' });
    } else if (!this.isLg() && names.length === 1 && names[0] === 'placeholder') {
      stack.pop();
    }
  }

  onPageShow(): void {
    this.store.refreshToday();
    if (this.ticker < 0) {
      this.ticker = setInterval(() => {
        this.store.refreshToday();
      }, 30000);
    }
  }

  onPageHide(): void {
    if (this.ticker >= 0) {
      clearInterval(this.ticker);
      this.ticker = -1;
    }
  }

  private handleNav(target: string, eventId: string, action: string = ''): void {
    if (target === 'create') {
      this.store.activeTab = 0;
      const params: EditRouteParams = { eventId: '', templateId: '' };
      this.store.homeStack.pushPath({ name: 'edit', param: params });
    } else if (target === 'event' && eventId) {
      this.store.activeTab = 0;
      const params: DetailParams = { eventId: eventId, action: action };
      this.store.homeStack.pushPath({ name: 'detail', param: params });
    } else if (target === 'tools') {
      this.store.activeTab = 1;
      this.store.toolsSubTab = 1;
      this.store.toolsSubTabTick++;
    } else if (target === 'archive') {
      this.store.activeTab = 3;
      this.store.meStack.pushPath({ name: 'archive' });
    } else {
      this.store.activeTab = 2;
    }
  }

  private isLg(): boolean {
    return Layout.useSidebar(this.store.currentBreakpoint);
  }

  @Monitor('store.currentBreakpoint')
  onBreakpointChange(): void {
    this.ensureSplitPlaceholder();
  }

  @Monitor('store.guideTick')
  onGuideTick(): void {
    const view: EventView | null = this.store.viewById(this.store.highlightId);
    if (!view || this.store.settings.guideDismissed) {
      return;
    }
    this.guideView = view;
    setTimeout(() => {
      this.store.guideVisible = true;
    }, 650);
  }

  /** 系统物理返回键 / 侧滑返回手势统一拦截：密码锁遮罩 → 引导层 → 我的二级分区 → 首页批量管理。 */
  onBackPress(): boolean {
    if (this.store.appLocked) {
      return true;
    }
    if (this.store.mePinOverlayOpen) {
      this.store.mePinOverlayOpen = false;
      return true;
    }
    if (this.store.guideVisible) {
      this.store.guideVisible = false;
      return true;
    }
    if (this.store.activeTab === 3 && this.store.meSection !== '') {
      this.store.meSection = '';
      return true;
    }
    if (this.store.activeTab === 0 && this.store.homeBatchMode) {
      this.store.homeBatchMode = false;
      return true;
    }
    return false;
  }

  @Builder
  pageMap(name: string, param: Object) {
    if (name === 'placeholder') {
      NavDestination() {
        this.detailPlaceholder()
      }
      .hideTitleBar(true)
      .backgroundColor($r('app.color.bg_primary'))
    } else if (name === 'detail') {
      EventDetailPage({
        eventId: param ? (param as DetailParams).eventId : '',
        initialAction: param ? (param as DetailParams).action : ''
      })
    } else if (name === 'edit') {
      EventEditPage({
        eventId: param ? (param as EditRouteParams).eventId : '',
        templateId: param ? (param as EditRouteParams).templateId : '',
        initialDate: param ? ((param as EditRouteParams).initialDate ?? '') : ''
      })
    } else if (name === 'archive') {
      ArchivePage()
    } else if (name === 'pro') {
      ProStorePage()
    } else if (name === 'legal') {
      LegalDocPage({ docType: param ? (param as LegalDocParams).docType : 'privacy' })
    }
  }

  @Builder
  detailPlaceholder() {
    Column({ space: 12 }) {
      Image($r('app.media.app_icon'))
        .width(96)
        .height(96)
        .borderRadius(Layout.R_CARD)
        .draggable(false)
      Text('选一个日子')
        .fontSize(16)
        .fontWeight(FontWeight.Medium)
        .fontColor($r('app.color.ink_primary'))
    }
    .width('100%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
    .padding(32)
  }

  @Builder
  tabContent() {
    if (this.store.activeTab === 0) {
      Navigation(this.store.homeStack) {
        HomeView()
      }
      .navDestination(this.pageMap)
      .hideTitleBar(true)
      .hideToolBar(true)
      .mode(this.isLg() ? NavigationMode.Split : NavigationMode.Stack)
      .navBarWidth(Layout.HOME_LIST_WIDTH)
      .onNavBarStateChange((visible: boolean) => {
        this.homeBarVisible = visible;
      })
      .backgroundColor($r('app.color.bg_primary'))
    } else if (this.store.activeTab === 1) {
      Navigation(this.store.toolsStack) {
        ToolsView()
      }
      .navDestination(this.pageMap)
      .hideTitleBar(true)
      .hideToolBar(true)
      .mode(NavigationMode.Stack)
      .onNavBarStateChange((visible: boolean) => {
        this.toolsBarVisible = visible;
      })
      .backgroundColor($r('app.color.bg_primary'))
    } else if (this.store.activeTab === 2) {
      Navigation(this.store.skinsStack) {
        SkinsView()
      }
      .navDestination(this.pageMap)
      .hideTitleBar(true)
      .hideToolBar(true)
      .mode(NavigationMode.Stack)
      .onNavBarStateChange((visible: boolean) => {
        this.skinsBarVisible = visible;
      })
      .backgroundColor($r('app.color.bg_primary'))
    } else {
      Navigation(this.store.meStack) {
        MeView()
      }
      .navDestination(this.pageMap)
      .hideTitleBar(true)
      .hideToolBar(true)
      .mode(NavigationMode.Stack)
      .onNavBarStateChange((visible: boolean) => {
        this.meBarVisible = visible;
      })
      .backgroundColor($r('app.color.bg_primary'))
    }
  }

  private switchTab(index: number): void {
    if (index === 3 && this.store.activeTab === 3 && this.store.meSection !== '') {
      this.store.meSection = '';
      return;
    }
    this.store.activeTab = index;
  }

  @Builder
  tabItem(index: number, label: string, symbol: Resource, filled: Resource) {
    Column({ space: 4 }) {
      SymbolGlyph(this.store.activeTab === index ? filled : symbol)
        .fontSize(22)
        .fontColor([this.store.activeTab === index ? this.store.palette.text : $r('app.color.ink_secondary')])
      Text(label)
        .fontSize(12)
        .fontWeight(this.store.activeTab === index ? FontWeight.Bold : FontWeight.Normal)
        .fontColor(this.store.activeTab === index ? this.store.palette.text : $r('app.color.ink_secondary'))
        .maxLines(1)
    }
    .layoutWeight(1)
    .height('100%')
    .justifyContent(FlexAlign.Center)
    .accessibilityText(label)
    .onClick(() => {
      this.switchTab(index);
    })
  }

  @Builder
  bottomBar() {
    Row() {
      this.tabItem(0, '倒数', $r('sys.symbol.hourglass'), $r('sys.symbol.hourglass'))
      this.tabItem(1, '工具', $r('sys.symbol.calendar'), $r('sys.symbol.calendar_fill'))
      this.tabItem(2, '皮肤馆', $r('sys.symbol.paintpalette'), $r('sys.symbol.paintpalette_fill'))
      this.tabItem(3, '我的', $r('sys.symbol.person'), $r('sys.symbol.person_fill'))
    }
    .width('100%')
    .height(56)
    .backgroundColor($r('app.color.bg_bar'))
    .border({ width: { top: 0.6 }, color: $r('app.color.line') })
  }

  @Builder
  sideItem(index: number, label: string, symbol: Resource, filled: Resource) {
    Row({ space: 12 }) {
      SymbolGlyph(this.store.activeTab === index ? filled : symbol)
        .fontSize(20)
        .fontColor([this.store.activeTab === index ? this.store.palette.text : $r('app.color.ink_secondary')])
      Text(label)
        .fontSize(15)
        .fontWeight(this.store.activeTab === index ? FontWeight.Bold : FontWeight.Normal)
        .fontColor(this.store.activeTab === index ? $r('app.color.ink_primary') : $r('app.color.ink_secondary'))
        .layoutWeight(1)
      if (index === 3 && !this.store.isPro) {
        ProBadge({ label: 'PRO' })
      }
    }
    .width('100%')
    .height(48)
    .padding({ left: 12, right: 12 })
    .borderRadius(Layout.R_CONTROL)
    .backgroundColor(this.store.activeTab === index ? $r('app.color.accent_soft') : Color.Transparent)
    .onClick(() => {
      this.switchTab(index);
    })
  }

  @Builder
  sideBar() {
    Column({ space: 8 }) {
      Row({ space: 12 }) {
        Image($r('app.media.app_icon'))
          .width(34)
          .height(34)
          .borderRadius(8)
          .draggable(false)
        Text(AppConstants.APP_NAME)
          .fontSize(17)
          .fontWeight(FontWeight.Bold)
          .fontColor($r('app.color.ink_primary'))
      }
      .width('100%')
      .padding({ left: 8, right: 8, top: 16, bottom: 16 })

      this.sideItem(0, '倒数', $r('sys.symbol.hourglass'), $r('sys.symbol.hourglass'))
      this.sideItem(1, '工具', $r('sys.symbol.calendar'), $r('sys.symbol.calendar_fill'))
      this.sideItem(2, '皮肤馆', $r('sys.symbol.paintpalette'), $r('sys.symbol.paintpalette_fill'))
      this.sideItem(3, '我的', $r('sys.symbol.person'), $r('sys.symbol.person_fill'))

      Blank()
    }
    .width(Layout.SIDEBAR_WIDTH)
    .height('100%')
    .padding({ left: Layout.S12, right: Layout.S12, bottom: Layout.S16 })
    .backgroundColor($r('app.color.bg_card'))
    .border({ width: { right: 0.6 }, color: $r('app.color.line') })
  }

  build() {
    Stack() {
      if (this.isLg()) {
        Row() {
          this.sideBar()
          Column() {
            this.tabContent()
          }
          .layoutWeight(1)
          .height('100%')
        }
        .width('100%')
        .height('100%')
      } else {
        Stack({ alignContent: Alignment.Bottom }) {
          Column() {
            this.tabContent()
          }
          .width('100%')
          .height('100%')

          if (this.homeBarVisible && this.toolsBarVisible && this.skinsBarVisible && this.meBarVisible
            && this.store.tabSheetDepth === 0 && !this.store.homeBatchMode) {
            this.bottomBar()
          }
        }
        .width('100%')
        .height('100%')
      }

      BottomSheet({
        show: this.store.guideVisible,
        title: '放到桌面',
        panelHeight: this.store.currentBreakpoint === 'sm' ? 440 : 420,
        bottomInset: this.isLg() ? 0 : this.store.safeBottomVp,
        floating: this.isLg(),
        onClose: () => {
          this.store.guideVisible = false;
        }
      }) {
        WidgetGuideSheet({
          view: this.guideView,
          showDismissOption: true,
          embedded: true,
          onDone: (dontRemind: boolean) => {
            this.store.guideVisible = false;
            if (dontRemind) {
              const next = this.store.cloneSettings();
              next.guideDismissed = true;
              this.store.persistSettings(next).catch(() => {});
            }
          }
        })
      }

      if (this.store.appLocked) {
        PinLockOverlay({
          mode: 'unlock',
          onUnlocked: () => {
            this.store.appLocked = false;
          }
        })
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor($r('app.color.bg_primary'))
  }
}
