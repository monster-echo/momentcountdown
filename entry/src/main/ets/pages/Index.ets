import { common } from '@kit.AbilityKit';
import { EditRouteParams, LegalDocParams } from '../common/Types';
import { Layout } from '../common/Layout';
import { AppStore } from '../data/AppStore';
import { PrivacyDialog } from '../components/PrivacyDialog';
import { BottomSheet, ProBadge } from '../components/Ui';
import { EventView } from '../common/Types';
import { defaultView } from '../components/EventCards';
import { WidgetGuideSheet } from '../components/WidgetGuide';
import { HomeView } from '../views/HomeView';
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
 * 应用外壳：手机 / 折叠屏是「底部三 Tab + 各自导航栈」；
 * 平板横屏与 2in1 换成左侧导航栏，首页那条栈用 Navigation 分栏（列表 | 详情）。
 * 所有二级页面都挂在三条栈上，由 pageMap 统一构建。
 */
@Entry
@ComponentV2
struct Index {
  @Local store: AppStore = AppStore.getInstance();
  @Local guideView: EventView = defaultView();
  @Local homeBarVisible: boolean = true;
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

  /**
   * lg 分栏的右侧需要有一页垫底，否则是一块空白：栈里没有任何页面时放一张「选一个日子」占位页；
   * 离开 lg（窗口变窄）时把它撤掉，免得手机布局上多出一层。
   */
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
      // 跨零点：每 30 秒看一眼日期有没有变，变了才触发重算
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
    } else if (target === 'archive') {
      this.store.activeTab = 2;
      this.store.meStack.pushPath({ name: 'archive' });
    } else {
      this.store.activeTab = 1;
    }
  }

  private isLg(): boolean {
    return Layout.useSidebar(this.store.currentBreakpoint);
  }

  @Monitor('store.currentBreakpoint')
  onBreakpointChange(): void {
    this.ensureSplitPlaceholder();
  }

  /**
   * 首次保存后的「加到桌面」引导：面板统一挂在窗口根部，任何断点都覆盖整个宽度。
   * 不用系统 bindSheet——lg 分栏时它会被挤进左侧列表栏。
   */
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

  /** 引导面板开着时，系统返回键先收面板。 */
  onBackPress(): boolean {
    if (this.store.guideVisible) {
      this.store.guideVisible = false;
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
        templateId: param ? (param as EditRouteParams).templateId : ''
      })
    } else if (name === 'archive') {
      ArchivePage()
    } else if (name === 'pro') {
      ProStorePage()
    } else if (name === 'legal') {
      LegalDocPage({ docType: param ? (param as LegalDocParams).docType : 'privacy' })
    }
  }

  /** lg 分栏右侧还没选日子时的占位。 */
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
      // 手机 / 折叠屏上，推入二级页后要把底部标签栏让出来（分栏时标签在侧边，不受影响）。
      // 这个 SDK 的 Navigation 没有 onStackSizeChange，用「首页栏是否可见」来判断
      .onNavBarStateChange((visible: boolean) => {
        this.homeBarVisible = visible;
      })
      .backgroundColor($r('app.color.bg_primary'))
    } else if (this.store.activeTab === 1) {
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
      this.store.activeTab = index;
    })
  }

  @Builder
  bottomBar() {
    Row() {
      this.tabItem(0, '倒数', $r('sys.symbol.hourglass'), $r('sys.symbol.hourglass'))
      this.tabItem(1, '皮肤馆', $r('sys.symbol.paintpalette'), $r('sys.symbol.paintpalette_fill'))
      this.tabItem(2, '我的', $r('sys.symbol.person'), $r('sys.symbol.person_fill'))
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
      if (index === 2 && !this.store.isPro) {
        ProBadge({ label: 'PRO' })
      }
    }
    .width('100%')
    .height(48)
    .padding({ left: 12, right: 12 })
    .borderRadius(Layout.R_CONTROL)
    .backgroundColor(this.store.activeTab === index ? $r('app.color.accent_soft') : Color.Transparent)
    .onClick(() => {
      this.store.activeTab = index;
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
        Text('时光倒数')
          .fontSize(17)
          .fontWeight(FontWeight.Bold)
          .fontColor($r('app.color.ink_primary'))
      }
      .width('100%')
      .padding({ left: 8, right: 8, top: 16, bottom: 16 })

      this.sideItem(0, '倒数', $r('sys.symbol.hourglass'), $r('sys.symbol.hourglass'))
      this.sideItem(1, '皮肤馆', $r('sys.symbol.paintpalette'), $r('sys.symbol.paintpalette_fill'))
      this.sideItem(2, '我的', $r('sys.symbol.person'), $r('sys.symbol.person_fill'))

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
        // 标签栏盖在页面底部（而不是排在页面下面）：各标签页里的底部面板才能连标签栏一起罩住，
        // 页面内容则在底部多留 Layout.tabBarInset()
        Stack({ alignContent: Alignment.Bottom }) {
          Column() {
            this.tabContent()
          }
          .width('100%')
          .height('100%')

          // 有页内面板展开时标签栏先让位（面板画在它下面）
          if (this.homeBarVisible && this.skinsBarVisible && this.meBarVisible
            && this.store.tabSheetDepth === 0) {
            this.bottomBar()
          }
        }
        .width('100%')
        .height('100%')
      }

      if (this.store.initialized && !this.store.privacyAccepted) {
        PrivacyDialog({
          onAccept: () => {
            this.store.acceptPrivacy().catch(() => {});
          },
          onDecline: () => {
            const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
            ctx.terminateSelf();
          },
          onOpenDoc: (docType: string) => {
            const params: LegalDocParams = { docType: docType === 'agreement' ? 'agreement' : 'privacy' };
            this.store.meStack.pushPath({ name: 'legal', param: params });
          }
        })
      }

      BottomSheet({
        show: this.store.guideVisible,
        title: '放到桌面',
        panelHeight: this.store.currentBreakpoint === 'sm' ? 420 : 400,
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
    }
    .width('100%')
    .height('100%')
    .backgroundColor($r('app.color.bg_primary'))
  }
}
