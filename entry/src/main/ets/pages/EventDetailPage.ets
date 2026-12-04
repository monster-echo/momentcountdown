import { common } from '@kit.AbilityKit';
import { EditRouteParams, EventView } from '../common/Types';
import { Layout } from '../common/Layout';
import { ThemeManager } from '../common/ThemeManager';
import { AppStore } from '../data/AppStore';
import { addMonths, breakdownDuration, formatDate, formatDisplayDate } from '../model/DateCalc';
import { SolarDate } from '../model/LunarCalendar';
import { BottomSheet, GhostButton, PrimaryButton, Segmented, toast } from '../components/Ui';
import { defaultView, EventText } from '../components/EventCards';
import { coverById } from '../model/Covers';
import { CoverSurface } from '../components/CoverSurface';
import { WidgetGuideSheet } from '../components/WidgetGuide';
import { PosterInput, PosterLayout, PosterService, posterAspectRatio } from '../services/PosterService';
import { PosterCanvasPreview } from '../components/PosterCanvasPreview';

interface PosterFrame {
  width: number;
  height: number;
}

/**
 * 事件详情（P4）：整屏封面 + 92fp 大数字 + 信息条 + 底部三个操作。
 * 左右滑动切换上 / 下一个日子；分享海报（P5）和加桌面引导（P9）是挂在页面上的半屏 Sheet。
 */
@ComponentV2
export struct EventDetailPage {
  @Param eventId: string = '';
  /** 进入后直接执行：share / widget */
  @Param initialAction: string = '';
  @Local store: AppStore = AppStore.getInstance();
  /** 滑动切换时会变，所以不直接用 eventId */
  @Local currentId: string = '';
  /** 正数日点数字循环切换单位：0 天 1 周 2 月 3 年 */
  @Local unitMode: number = 0;
  @Local slideX: number = 0;
  @Local showShare: boolean = false;
  @Local showGuide: boolean = false;
  @Local posterLayout: PosterLayout = 'portrait';
  @Local showSignature: boolean = true;
  @Local busy: boolean = false;
  @Local breatheOn: boolean = false;
  private breatheTimer: number = -1;
  private pathStack: NavPathStack | null = null;

  /** 自己所在的导航栈：从首页或「我的」进来都能正确返回。 */
  private stack(): NavPathStack {
    return this.pathStack ?? this.store.homeStack;
  }

  /** 详情页状态栏底色：取封面渐变的顶部色，深色封面配白字、浅色封面配深字。 */
  private statusBarColor(view: EventView): string {
    const cover = coverById(view.event.coverId);
    if (cover.kind !== 'photo' && cover.colors.length > 0) {
      return cover.colors[0];
    }
    return '#1C1814';
  }

  aboutToAppear(): void {
    this.currentId = this.eventId;
    this.startBreathing();
    // 分栏（平板横屏 / 2in1）时详情只占右栏，不能让整个窗口铺到状态栏下面
    if (!Layout.useSidebar(this.store.currentBreakpoint)) {
      ThemeManager.setImmersive(true, !EventText.isDarkInk(this.current()), this.statusBarColor(this.current()));
    }
    if (this.initialAction === 'share') {
      setTimeout(() => {
        this.showShare = true;
      }, 280);
    } else if (this.initialAction === 'widget') {
      setTimeout(() => {
        this.showGuide = true;
      }, 280);
    }
  }

  aboutToDisappear(): void {
    ThemeManager.setImmersive(false, false);
    if (this.breatheTimer >= 0) {
      clearInterval(this.breatheTimer);
      this.breatheTimer = -1;
    }
  }

  /** 封面呼吸：每 4 秒切换一次透明度，由属性动画平滑过渡；系统减弱动效时不启动。 */
  private startBreathing(): void {
    if (!ThemeManager.loopMotionAllowed() || this.breatheTimer >= 0) {
      return;
    }
    this.breatheTimer = setInterval(() => {
      this.breatheOn = !this.breatheOn;
    }, 4000);
  }

  /** 当前展示的日子；被删除时返回占位，页面据此显示「已删除」。 */
  private current(): EventView {
    return this.store.viewById(this.currentId) ?? defaultView();
  }

  private missing(): boolean {
    return this.store.viewById(this.currentId) === null;
  }

  /** 数字 ≥ 5 位时字号自动缩小一档（设计规范 §6）。 */
  private numberSize(text: string): number {
    return text.length >= 5 ? 68 : 92;
  }

  /** 正数日按单位模式显示的 [数字, 单位]。 */
  private upDisplay(view: EventView): string[] {
    const parts = breakdownDuration(view.base, this.store.today, view.days);
    if (this.unitMode === 1) {
      return [`${parts.weeks}`, parts.weeks > 0 ? `周 ${parts.weekRemainder} 天` : '天'];
    }
    if (this.unitMode === 2) {
      return [`${parts.totalMonths}`, '个月'];
    }
    if (this.unitMode === 3) {
      return [`${parts.years}`, parts.months > 0 ? `年 ${parts.months} 个月` : '年'];
    }
    return [`${view.days}`, '天'];
  }

  private numberTextOf(view: EventView): string {
    if (view.state === 'up') {
      return this.upDisplay(view)[0];
    }
    return view.state === 'today' ? '今天' : `${view.days}`;
  }

  private unitTextOf(view: EventView): string {
    if (view.state === 'up') {
      return this.upDisplay(view)[1];
    }
    return view.state === 'today' ? '' : '天';
  }

  private cycleUnit(): void {
    const view: EventView = this.current();
    if (view.state !== 'up') {
      return;
    }
    this.getUIContext().animateTo({ duration: 180, curve: Curve.EaseOut }, () => {
      this.unitMode = (this.unitMode + 1) % 4;
    });
  }

  /** 下一个周年：2027-07-05（第 2 个纪念日） */
  private nextAnniversary(view: EventView): string {
    const years: number = breakdownDuration(view.base, this.store.today, Math.max(0, view.days)).years + 1;
    return `${formatDate(addMonths(view.base, years * 12))}（第 ${years} 个）`;
  }

  /** 左滑看列表里的下一个，右滑看上一个；只有两个以内时不动。 */
  private slide(direction: number): void {
    const ids: string[] = [];
    for (const view of this.store.activeViews) {
      ids.push(view.event.id);
    }
    if (ids.length < 2) {
      return;
    }
    const index: number = ids.indexOf(this.currentId);
    const nextIndex: number = (index + direction + ids.length) % ids.length;
    if (nextIndex === index) {
      return;
    }
    const width: number = this.store.windowWidthVp;
    this.getUIContext().animateTo({ duration: 150, curve: Curve.EaseIn }, () => {
      this.slideX = -direction * width * 0.3;
    });
    setTimeout(() => {
      this.currentId = ids[nextIndex];
      this.unitMode = 0;
      this.slideX = direction * width * 0.3;
      if (!Layout.useSidebar(this.store.currentBreakpoint)) {
        ThemeManager.setImmersive(true, !EventText.isDarkInk(this.current()), this.statusBarColor(this.current()));
      }
      setTimeout(() => {
        this.getUIContext().animateTo({ duration: 200, curve: Curve.EaseOut }, () => {
          this.slideX = 0;
        });
      }, 16);
    }, 160);
  }

  private openEdit(): void {
    const params: EditRouteParams = { eventId: this.currentId, templateId: '' };
    this.store.homeStack.pushPath({ name: 'edit', param: params });
  }

  private posterInput(view: EventView): PosterInput {
    const input: PosterInput = {
      caption: view.event.direction === 'up' ? '' : '距',
      title: view.event.title,
      numberText: view.state === 'today' ? '今天' : view.numberText,
      unitText: view.state === 'today' ? '就是今天' : view.unitText,
      dateText: formatDisplayDate(view.occurrence) + (view.lunarText ? ` · ${view.lunarText}` : ''),
      coverId: view.event.coverId,
      signature: this.store.isPro ? this.showSignature : true,
      layout: this.posterLayout
    };
    return input;
  }

  /** 生成海报文件 → 交给 action。任何一步失败都给出一句可读的提示。 */
  private async withPosterFile(action: (path: string) => Promise<boolean>, failText: string,
    successText: string, cancelText: string): Promise<void> {
    if (this.busy) {
      return;
    }
    const view: EventView = this.current();
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    this.busy = true;
    try {
      const path: string = await PosterService.renderToFile(ctx, this.posterInput(view), `moment_poster_${view.event.id}`);
      if (!path) {
        toast(this.getUIContext(), failText);
        return;
      }
      const ok: boolean = await action(path);
      toast(this.getUIContext(), ok ? successText : cancelText);
    } catch (e) {
      toast(this.getUIContext(), failText);
    } finally {
      this.busy = false;
    }
  }

  private savePoster(): void {
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    this.withPosterFile((path: string) => {
      return PosterService.saveToAlbum(ctx, path, `${this.current().event.title} · 时光倒数`);
    }, '保存失败，请重试', '已保存到相册', '已取消');
  }

  private sharePoster(): void {
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    this.withPosterFile((path: string) => {
      return PosterService.share(ctx, path, `${this.current().event.title} · 时光倒数`);
    }, '暂不可用', '', '');
  }

  private convertToCountUp(): void {
    this.store.convertToCountUp(this.currentId).then(() => {
      toast(this.getUIContext(), '已转为正数日');
    }).catch(() => {});
  }

  private finishGuide(dontRemind: boolean): void {
    this.showGuide = false;
    if (dontRemind && !this.store.settings.guideDismissed) {
      const next = this.store.cloneSettings();
      next.guideDismissed = true;
      this.store.persistSettings(next).catch(() => {});
    }
  }

  // ------------------------------------------------------------------ 各区块

  @Builder
  actionButton(symbol: Resource, label: string, ink: string, action: () => void) {
    Button({ type: ButtonType.Normal, stateEffect: true }) {
      Column({ space: Layout.S4 }) {
        SymbolGlyph(symbol)
          .fontSize(22)
          .fontColor([ink])
        Text(label)
          .fontSize(12)
          .fontColor(ink)
          .maxLines(1)
      }
    }
    .layoutWeight(1)
    .constraintSize({ maxWidth: 96 })
    .height(56)
    .borderRadius(Layout.R_CONTROL)
    .backgroundColor(ink === '#3A2A1E' ? '#8CFFFFFF' : '#30FFFFFF')
    .accessibilityText(label)
    .onClick(() => {
      action();
    })
  }

  @Builder
  glassButton(symbol: Resource, a11y: string, ink: string, action: () => void) {
    Button({ type: ButtonType.Circle }) {
      SymbolGlyph(symbol)
        .fontSize(20)
        .fontColor([ink])
    }
    .width(44)
    .height(44)
    .backgroundColor(ink === '#3A2A1E' ? '#8CFFFFFF' : '#33FFFFFF')
    .accessibilityText(a11y)
    .onClick(() => {
      action();
    })
  }

  /** 重复事件的信息前缀：每月 / 每周 / 第 N 次。 */
  private infoPrefix(view: EventView): string {
    if (view.event.repeat === 'monthly') {
      return '每月 · ';
    }
    if (view.event.repeat === 'weekly') {
      return '每周 · ';
    }
    if (view.event.repeat === 'yearly' && view.occurrenceIndex > 0) {
      return view.event.categoryId === 'bday' ? `${view.occurrenceIndex} 岁生日 · ` : `第 ${view.occurrenceIndex} 次 · `;
    }
    return '';
  }

  /** 只有真的有信息可讲时才占一条：今天、非周年的正数日都不显示。 */
  private hasInfo(view: EventView): boolean {
    if (view.state === 'today') {
      return false;
    }
    if (view.state === 'up') {
      return view.event.repeat === 'yearly';
    }
    return true;
  }

  @Builder
  infoBar(view: EventView) {
    Column({ space: Layout.S8 }) {
      if (view.state === 'past') {
        Row({ space: Layout.S12 }) {
          Text(`已过去 ${view.days} 天`)
            .fontSize(13)
            .fontColor(EventText.inkOf(view))
            .fontFeature('"tnum" on')
            .layoutWeight(1)
          Button({ type: ButtonType.Normal, stateEffect: true }) {
            Text('转为正数日')
              .fontSize(13)
              .fontWeight(FontWeight.Medium)
              .fontColor($r('app.color.bg_card'))
          }
          .height(36)
          .padding({ left: Layout.S16, right: Layout.S16 })
          .borderRadius(99)
          .backgroundColor($r('app.color.ink_primary'))
          .onClick(() => {
            this.convertToCountUp();
          })
        }
        .width('100%')
        .alignItems(VerticalAlign.Center)
      } else if (view.state === 'up') {
        Text(`下一个纪念日 · ${this.nextAnniversary(view)}`)
          .fontSize(13)
          .fontColor(EventText.inkOf(view))
          .fontFeature('"tnum" on')
      } else if (view.state === 'upPending') {
        Text(`${view.days} 天后开始`)
          .fontSize(13)
          .fontColor(EventText.inkOf(view))
      } else {
        Column({ space: Layout.S8 }) {
          Row({ space: 4 }) {
            if (view.event.repeat === 'yearly') {
              SymbolGlyph($r('sys.symbol.arrow_clockwise'))
                .fontSize(14)
                .fontColor([EventText.inkOf(view)])
            }
            Text(this.infoPrefix(view))
              .fontSize(13)
              .fontColor(EventText.inkOf(view))
            Text(`已等待 ${Math.max(0, view.elapsedDays)} 天`)
              .fontSize(13)
              .fontColor(EventText.inkOf(view))
              .fontFeature('"tnum" on')
          }
          .width('100%')
          if (view.elapsedDays > 0 && view.progressPercent > 0) {
            Progress({ value: view.progressPercent, total: 100, type: ProgressType.Linear })
              .color(EventText.inkOf(view))
              .backgroundColor(EventText.isDarkInk(view) ? '#26000000' : '#40FFFFFF')
              .height(4)
              .borderRadius(2)
              .width('100%')
          }
        }
        .width('100%')
        .padding(view.elapsedDays > 0 && view.progressPercent > 0
          ? { left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S12 }
          : { left: 0, right: 0, top: 0, bottom: 0 })
        .borderRadius(Layout.R_CONTROL)
        .backgroundColor(view.elapsedDays > 0 && view.progressPercent > 0
          ? (EventText.isDarkInk(view) ? '#66FFFFFF' : '#26FFFFFF') : Color.Transparent)
        .alignItems(HorizontalAlign.Start)
      }
    }
    .width('100%')
    .alignItems(HorizontalAlign.Start)
    .margin({ left: Layout.S24, right: Layout.S24 })
  }

  /** 宽屏（平板 / 2in1 的详情栏足够宽）时，分享面板改成左图右控件，海报能放大不少。 */
  private shareWide(): boolean {
    return Layout.useSidebar(this.store.currentBreakpoint) && this.store.windowWidthVp >= 1100;
  }

  private shareSheetHeight(): number {
    return Math.min(this.shareWide() ? 700 : 560, this.store.windowHeightVp - (this.shareWide() ? 60 : 120));
  }

  /** 海报预览尺寸：高度受面板控制，宽度受屏幕控制（长条版式按宽度算）。 */
  private posterSize(): PosterFrame {
    const ratio: number = posterAspectRatio(this.posterLayout);
    const availWidth: number = this.shareWide()
      ? this.store.windowWidthVp * 0.42 : Math.min(this.store.windowWidthVp, 480) - 64;
    let height: number = Math.max(200, this.shareSheetHeight() - (this.shareWide() ? 150 : 206) - this.store.safeBottomVp);
    let width: number = height * ratio;
    if (width > availWidth) {
      width = availWidth;
      height = width / ratio;
    }
    const frame: PosterFrame = { width: width, height: height };
    return frame;
  }

  @Builder
  posterFrame(view: EventView) {
    Stack() {
      PosterCanvasPreview({
        coverId: view.event.coverId,
        caption: view.event.direction === 'up' ? '' : '距',
        title: view.event.title,
        numberText: view.state === 'today' ? '今天' : view.numberText,
        unitText: view.state === 'today' ? '就是今天' : view.unitText,
        dateText: formatDisplayDate(view.occurrence) + (view.lunarText ? ` · ${view.lunarText}` : ''),
        signature: this.store.isPro ? this.showSignature : true,
        layout: this.posterLayout
      })
    }
    .width(this.posterSize().width)
    .height(this.posterSize().height)
    .borderRadius(16)
    .clip(true)
    .shadow({ radius: 30, color: '#33000000', offsetX: 0, offsetY: 10 })
  }

  @Builder
  shareControls(stacked: boolean) {
    Segmented({
      options: ['竖版 9:16', '方图', '长条'],
      selected: this.posterLayout === 'portrait' ? 0 : (this.posterLayout === 'square' ? 1 : 2),
      onSelect: (index: number) => {
        const next: PosterLayout = index === 1 ? 'square' : (index === 2 ? 'strip' : 'portrait');
        if (next !== 'portrait' && !this.store.isPro) {
          toast(this.getUIContext(), '方图 / 长条是 Pro 版式');
          this.showShare = false;
          setTimeout(() => {
            this.stack().pushPath({ name: 'pro' });
          }, 120);
          return;
        }
        this.posterLayout = next;
      }
    })

    if (this.store.isPro) {
      Row({ space: 12 }) {
        Text('显示 App 署名')
          .fontSize(15)
          .fontColor($r('app.color.ink_primary'))
          .layoutWeight(1)
        Toggle({ type: ToggleType.Switch, isOn: this.showSignature })
          .selectedColor(this.store.palette.accent)
          .switchPointColor($r('app.color.bg_card'))
          .onChange((isOn: boolean) => {
            this.showSignature = isOn;
          })
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 8, bottom: 8 })
      .backgroundColor($r('app.color.bg_card'))
      .borderRadius(12)
    } else {
      Text('免费版海报带有「时光倒数」署名，Pro 可去掉')
        .fontSize(12)
        .fontColor($r('app.color.ink_secondary'))
        .width('100%')
        .textAlign(TextAlign.Center)
    }

    if (stacked) {
      PrimaryButton({
        label: this.busy ? '请稍候…' : '保存到相册',
        busy: this.busy,
        onTap: () => {
          this.savePoster();
        }
      })
      GhostButton({
        label: '分享',
        onTap: () => {
          this.sharePoster();
        }
      })
    } else {
      Row({ space: 12 }) {
        Column() {
          PrimaryButton({
            label: this.busy ? '请稍候…' : '保存到相册',
            busy: this.busy,
            onTap: () => {
              this.savePoster();
            }
          })
        }
        .layoutWeight(1)

        Column() {
          GhostButton({
            label: '分享',
            onTap: () => {
              this.sharePoster();
            }
          })
        }
        .layoutWeight(0.8)
      }
      .width('100%')
      .alignItems(VerticalAlign.Top)
    }
  }

  @Builder
  shareSheet(view: EventView) {
    if (this.shareWide()) {
      Row({ space: 24 }) {
        this.posterFrame(view)
        Column({ space: 16 }) {
          this.shareControls(true)
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Center)
        .justifyContent(FlexAlign.Center)
      }
      .width('100%')
      .layoutWeight(1)
      .justifyContent(FlexAlign.Center)
      .padding({ left: 24, right: 24 })
    } else {
      Column({ space: 16 }) {
        this.posterFrame(view)
        this.shareControls(false)
      }
      .width('100%')
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Center)
    }
  }

  @Builder
  topBar(view: EventView) {
    Row({ space: 8 }) {
      Button({ type: ButtonType.Circle }) {
        Image($r('app.media.ic_chevron_left'))
          .width(16)
          .height(16)
          .fillColor(EventText.inkOf(view))
          .draggable(false)
      }
      .width(44)
      .height(44)
      .backgroundColor(EventText.isDarkInk(view) ? '#8CFFFFFF' : '#33FFFFFF')
      .accessibilityText('返回')
      .onClick(() => {
        this.stack().pop();
      })

      Blank()

      this.glassButton($r('sys.symbol.arrow_left_arrow_right'), '切到下一个日子', EventText.inkOf(view), () => {
        this.slide(1);
      })
    }
    .width('100%')
    .padding({
      left: 12,
      right: 12,
      top: (Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeTopVp) + 8
    })
  }

  @Builder
  mainContent(view: EventView) {
    Column({ space: 4 }) {
      Text(EventText.heading(view))
        .fontSize(22)
        .fontWeight(FontWeight.Bold)
        .fontColor(EventText.inkOf(view))
        .maxLines(2)
        .textAlign(TextAlign.Center)
        .width('100%')

      Row({ space: 4 }) {
        Text(this.numberTextOf(view))
          .fontSize(view.state === 'today' ? 64 : this.numberSize(this.numberTextOf(view)))
          .fontWeight(900)
          .fontColor(EventText.inkOf(view))
          .fontFeature('"tnum" on')
          .maxLines(1)
          .minFontSize(40)
          .maxFontSize(view.state === 'today' ? 64 : this.numberSize(this.numberTextOf(view)))
        Row({ space: 4 }) {
          Text(this.unitTextOf(view))
            .fontSize(20)
            .fontWeight(FontWeight.Medium)
            .fontColor(EventText.inkOf(view))
            .maxLines(1)
          if (view.state !== 'today') {
            Image($r('app.media.ic_chevron_down'))
              .width(14)
              .height(14)
              .fillColor(EventText.inkOf(view))
              .opacity(0.7)
              .draggable(false)
          }
        }
        .margin({ bottom: 12 })
        .alignItems(VerticalAlign.Center)
      }
      .alignItems(VerticalAlign.Bottom)
      .width('100%')
      .justifyContent(FlexAlign.Center)
      .accessibilityText('切换单位')
      .onClick(() => {
        this.cycleUnit();
      })

      Text(`${EventText.directionLabel(view) !== '' ? EventText.directionLabel(view) + ' · ' : ''}${view.dateText}`)
        .fontSize(14)
        .fontColor(EventText.inkOf(view))
        .textAlign(TextAlign.Center)
        .width('100%')
        .margin({ top: 12 })
    }
    .width('100%')
    .layoutWeight(1)
    .justifyContent(FlexAlign.Center)
    .padding({ left: 24, right: 24 })
  }

  @Builder
  missingBody() {
    Column({ space: 16 }) {
      Text('🗂️')
        .fontSize(64)
      Text('这个日子已经被删除了')
        .fontSize(16)
        .fontWeight(FontWeight.Medium)
        .fontColor($r('app.color.ink_primary'))
      Column() {
        GhostButton({
          label: '返回',
          onTap: () => {
            this.stack().pop();
          }
        })
      }
      .width(180)
    }
    .width('100%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
    .padding({ left: 32, right: 32 })
    .backgroundColor($r('app.color.bg_primary'))
  }

  @Builder
  detailBody(view: EventView) {
    Stack({ alignContent: Alignment.Top }) {
      // 整屏封面；缓慢呼吸（8s 循环），系统开了「减弱动态效果」时静止
      Stack() {
        CoverSurface({
          coverId: view.event.coverId,
          tall: true,
          photoPath: view.event.coverId === 'photo' ? view.event.customBgPath : ''
        })
        Column()
          .width('100%')
          .height('100%')
          .backgroundColor('#14FFFFFF')
          .hitTestBehavior(HitTestMode.Transparent)
          .opacity(this.breatheOn ? 1 : 0)
          .animation({ duration: 4000, curve: Curve.EaseInOut, iterations: 1 })
      }
      .width('100%')
      .height('100%')

      // 底部压暗，保证信息条和操作区的小字可读
      Column()
        .width('100%')
        .height('46%')
        .linearGradient({
          angle: 180,
          colors: [['#00000000', 0], [EventText.isDarkInk(view) ? '#1A000000' : '#40000000', 1]]
        })
        .position({ x: 0, y: '54%' })
        .hitTestBehavior(HitTestMode.Transparent)

      Column() {
        this.topBar(view)

        this.mainContent(view)

        if (this.hasInfo(view)) {
          this.infoBar(view)
        }

        Row({ space: 16 }) {
          this.actionButton($r('sys.symbol.square_and_pencil'), '编辑', EventText.inkOf(view), () => {
            this.openEdit();
          })
          this.actionButton($r('sys.symbol.arrowshape_turn_up_right'), '分享', EventText.inkOf(view), () => {
            this.showShare = true;
          })
          this.actionButton($r('sys.symbol.square_grid_2x2'), '加到桌面', EventText.inkOf(view), () => {
            this.showGuide = true;
          })
        }
        .width('100%')
        .justifyContent(FlexAlign.Center)
        .padding({
          left: Layout.S16,
          right: Layout.S16,
          top: Layout.S16,
          bottom: Layout.S24 + (Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp)
        })
      }
      .width('100%')
      .height('100%')
      .translate({ x: this.slideX })
    }
    .width('100%')
    .height('100%')
    .expandSafeArea(Layout.useSidebar(this.store.currentBreakpoint)
      ? [] : [SafeAreaType.SYSTEM], [SafeAreaEdge.TOP, SafeAreaEdge.BOTTOM])
    .gesture(
      PanGesture({ direction: PanDirection.Horizontal, distance: 24, fingers: 1 })
        .onActionEnd((event: GestureEvent) => {
          if (Math.abs(event.offsetX) > 60) {
            this.slide(event.offsetX < 0 ? 1 : -1);
          }
        })
    )
  }

  build() {
    NavDestination() {
      Stack({ alignContent: Alignment.Top }) {
        if (this.missing()) {
          this.missingBody()
        } else {
          this.detailBody(this.current())
        }

        // 面板挂在页面根上：手机盖住整屏，平板分栏时盖住右侧详情栏
        BottomSheet({
          show: this.showShare,
          title: '分享海报',
          panelHeight: this.shareSheetHeight(),
          bottomInset: Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp,
          onClose: () => {
            this.showShare = false;
          }
        }) {
          this.shareSheet(this.current())
        }

        BottomSheet({
          show: this.showGuide,
          title: '放到桌面',
          panelHeight: Math.min(440, this.store.windowHeightVp - 120),
          bottomInset: Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp,
          onClose: () => {
            this.showGuide = false;
          }
        }) {
          WidgetGuideSheet({
            view: this.current(),
            embedded: true,
            onDone: (dontRemind: boolean) => {
              this.finishGuide(dontRemind);
            }
          })
        }
      }
      .width('100%')
      .height('100%')
      .backgroundColor($r('app.color.bg_primary'))
    }
    .hideTitleBar(true)
    .backgroundColor($r('app.color.bg_primary'))
    .onReady((ctx: NavDestinationContext) => {
      this.pathStack = ctx.pathStack;
    })
    // 推入编辑页 / 返回首页时把状态栏还给页面底色，回到详情再按封面重新上色
    .onShown(() => {
      if (!Layout.useSidebar(this.store.currentBreakpoint)) {
        const view: EventView = this.current();
        ThemeManager.setImmersive(true, !EventText.isDarkInk(view), this.statusBarColor(view));
      }
    })
    .onHidden(() => {
      ThemeManager.setImmersive(false, false);
    })
    .onBackPressed(() => {
      // 面板开着时先关面板，而不是退出页面
      if (this.showShare) {
        this.showShare = false;
        return true;
      }
      if (this.showGuide) {
        this.showGuide = false;
        return true;
      }
      return false;
    })
  }

}
