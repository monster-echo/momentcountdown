import { common } from '@kit.AbilityKit';
import { pasteboard } from '@kit.BasicServicesKit';
import { AppConstants } from '../common/Constants';
import { ChecklistItem, CountdownEvent, EditRouteParams, EventView } from '../common/Types';
import { Layout } from '../common/Layout';
import { ThemeManager } from '../common/ThemeManager';
import { AppStore } from '../data/AppStore';
import { formatEventAlmanacLine } from '../model/AlmanacInfo';
import { formatDisplayDate, formatUnitCycle, nextCountUpAnniversary } from '../model/DateCalc';
import { SolarDate } from '../model/LunarCalendar';
import { MilestoneItem, computeAnniversaryMilestones, computeCountdownCheckpoints } from '../model/Milestones';
import { exportEventsToIcs } from '../model/IcsCodec';
import { buildShareCodeMessage } from '../model/ShareCode';
import { BottomSheet, GhostButton, PrimaryButton, Segmented, toast } from '../components/Ui';
import { defaultView, EventText } from '../components/EventCards';
import { coverById } from '../model/Covers';
import { COVER_MUTED_TOP } from '../components/CoverPainter';
import { CoverSurface } from '../components/CoverSurface';
import { WidgetGuideSheet } from '../components/WidgetGuide';
import { BackupService } from '../services/BackupService';
import { PosterInput, PosterLayout, PosterService, posterAspectRatio } from '../services/PosterService';
import { PosterCanvasPreview } from '../components/PosterCanvasPreview';

interface PosterFrame {
  width: number;
  height: number;
}

/**
 * 事件详情（P4）：整屏封面 + 92fp 大数字（全状态可切单位）+ 今日庆贺横幅 + 备注展示
 * + 纪念里程碑 / 倒数节点半屏 + 准备清单半屏 + 海报/口令/.ics 分享。
 */
@ComponentV2
export struct EventDetailPage {
  @Param eventId: string = '';
  /** 进入后直接执行：share / widget */
  @Param initialAction: string = '';
  @Local store: AppStore = AppStore.getInstance();
  @Local currentId: string = '';
  /** 点击大数字循环切换单位：0 天 1 周+天 2 个月+天 3 年+个月 */
  @Local unitMode: number = 0;
  @Local slideX: number = 0;
  @Local showShare: boolean = false;
  @Local showGuide: boolean = false;
  @Local showMilestones: boolean = false;
  @Local milestoneTab: number = 0;
  @Local showChecklist: boolean = false;
  @Local newCheckText: string = '';
  @Local posterLayout: PosterLayout = 'portrait';
  @Local showSignature: boolean = true;
  @Local showPosterDate: boolean = true;
  @Local busy: boolean = false;
  @Local breatheOn: boolean = false;
  private breatheTimer: number = -1;
  private pathStack: NavPathStack | null = null;

  private stack(): NavPathStack {
    return this.pathStack ?? this.store.homeStack;
  }

  private statusBarColor(view: EventView): string {
    if (view.state === 'past') {
      return COVER_MUTED_TOP;
    }
    const cover = coverById(view.event.coverId);
    if (cover.kind !== 'photo' && cover.colors.length > 0) {
      return cover.colors[0];
    }
    return '#1C1814';
  }

  aboutToAppear(): void {
    this.currentId = this.eventId;
    this.syncDefaultMilestoneTab();
    this.startBreathing();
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

  private syncDefaultMilestoneTab(): void {
    const view: EventView = this.current();
    this.milestoneTab = view.state === 'future' ? 0 : 1;
  }

  private startBreathing(): void {
    if (!ThemeManager.loopMotionAllowed() || this.breatheTimer >= 0) {
      return;
    }
    this.breatheTimer = setInterval(() => {
      this.breatheOn = !this.breatheOn;
    }, 4000);
  }

  private current(): EventView {
    return this.store.viewById(this.currentId) ?? defaultView();
  }

  private missing(): boolean {
    return this.store.viewById(this.currentId) === null;
  }

  private numberSize(text: string): number {
    return text.length >= 5 ? 68 : 92;
  }

  /** 对所有非「今天」状态（future / past / up / upPending）统一计算单位切换拆解。 */
  private unitPair(view: EventView): string[] {
    if (view.state === 'today') {
      return ['今天', ''];
    }
    let from: SolarDate = this.store.today;
    let to: SolarDate = view.occurrence;
    if (view.state === 'up') {
      from = view.base;
      to = this.store.today;
    } else if (view.state === 'past') {
      from = view.occurrence;
      to = this.store.today;
    } else if (view.state === 'upPending') {
      from = this.store.today;
      to = view.base;
    }
    return formatUnitCycle(from, to, view.days, this.unitMode);
  }

  private numberTextOf(view: EventView): string {
    return this.unitPair(view)[0];
  }

  private unitTextOf(view: EventView): string {
    return this.unitPair(view)[1];
  }

  private cycleUnit(): void {
    const view: EventView = this.current();
    if (view.state === 'today') {
      return;
    }
    this.getUIContext().animateTo({ duration: 180, curve: Curve.EaseOut }, () => {
      this.unitMode = (this.unitMode + 1) % 4;
    });
  }

  /** 下一个周年：农历事件按农历月日推算，公历按公历年推算。 */
  private nextAnniversary(view: EventView): string {
    const ann = nextCountUpAnniversary(view.event, this.store.today, this.store.settings.leapDayRule);
    if (!ann) {
      return '';
    }
    const lunarPart: string = ann.lunarText ? ` · 农历${ann.lunarText}` : '';
    return `${ann.dateText}${lunarPart}（第 ${ann.years} 周年）`;
  }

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
      this.syncDefaultMilestoneTab();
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
    this.stack().pushPath({ name: 'edit', param: params });
  }

  private posterInput(view: EventView): PosterInput {
    const input: PosterInput = {
      caption: view.event.direction === 'up' ? '已' : '距',
      title: view.event.title,
      numberText: view.state === 'today' ? '今天' : view.numberText,
      unitText: view.state === 'today' ? '就是今天' : view.unitText,
      dateText: formatDisplayDate(view.occurrence) + (view.lunarText ? ` · ${view.lunarText}` : ''),
      showDate: this.showPosterDate,
      coverId: view.event.coverId,
      photoPath: view.event.coverId === 'photo' ? view.event.customBgPath : '',
      signature: this.store.isPro ? this.showSignature : true,
      layout: this.posterLayout
    };
    return input;
  }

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
      const feedback: string = ok ? successText : cancelText;
      if (feedback) {
        toast(this.getUIContext(), feedback);
      }
    } catch (_e) {
      toast(this.getUIContext(), failText);
    } finally {
      this.busy = false;
    }
  }

  private savePoster(): void {
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    this.withPosterFile((path: string) => {
      return PosterService.saveToAlbum(ctx, path, `${this.current().event.title} · ${AppConstants.APP_NAME}`);
    }, '保存失败，请重试', '已保存到相册', '已取消');
  }

  private sharePoster(): void {
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    this.withPosterFile((path: string) => {
      return PosterService.share(ctx, path, `${this.current().event.title} · ${AppConstants.APP_NAME}`);
    }, '暂不可用', '', '');
  }

  private copyShareCode(view: EventView): void {
    const summary: string = view.state === 'today'
      ? '就是今天'
      : (view.state === 'up' ? `已经 ${view.days} 天` : (view.state === 'past' ? `已过 ${view.days} 天` : `还有 ${view.days} 天`));
    const msg: string = buildShareCodeMessage(view.event, summary, AppConstants.APP_NAME);
    try {
      const data: pasteboard.PasteData = pasteboard.createData(pasteboard.MIMETYPE_TEXT_PLAIN, msg);
      pasteboard.getSystemPasteboard().setDataSync(data);
      toast(this.getUIContext(), '分享口令已复制');
    } catch (_e) {
      toast(this.getUIContext(), '复制失败，请重试');
    }
  }

  private exportSingleIcs(view: EventView): void {
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    const ics: string = exportEventsToIcs([view.event], this.store.categories, Date.now(), AppConstants.APP_NAME);
    const name: string = BackupService.icsFileName(Date.now(), view.event.title);
    BackupService.exportIcsFile(ctx, ics, name).then((ok: boolean) => {
      toast(this.getUIContext(), ok ? '日历文件 (.ics) 已导出' : '已取消');
    }).catch(() => {
      toast(this.getUIContext(), '导出失败，请重试');
    });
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

  private saveMilestoneAsEvent(view: EventView, item: MilestoneItem): void {
    const ev: CountdownEvent = this.store.newEvent();
    ev.title = item.saveTitle;
    ev.targetDate = item.solarDate;
    ev.direction = 'down';
    ev.repeat = 'none';
    ev.categoryId = view.event.categoryId;
    ev.coverId = view.event.coverId === 'photo' ? 'b_life_sage' : view.event.coverId;
    ev.remindDays = [0];
    ev.remindTime = this.store.settings.defaultRemindTime;
    ev.note = `源自「${view.event.title}」的${item.label}`;
    this.store.saveEvent(ev, true).then(() => {
      toast(this.getUIContext(), `已存为倒数日：${ev.title}`);
    }).catch(() => {
      toast(this.getUIContext(), '保存失败，请重试');
    });
  }

  private checklistOf(view: EventView): ChecklistItem[] {
    return view.event.checklist ?? [];
  }

  private checklistBadgeText(view: EventView): string {
    const items: ChecklistItem[] = this.checklistOf(view);
    if (items.length === 0) {
      return '准备清单';
    }
    let done: number = 0;
    for (const item of items) {
      if (item.done) {
        done++;
      }
    }
    return `清单 · 已完成 ${done}/${items.length}`;
  }

  private addChecklistItem(view: EventView): void {
    const trimmed: string = this.newCheckText.trim().substring(0, 60);
    if (!trimmed) {
      return;
    }
    const next: ChecklistItem[] = this.checklistOf(view).slice();
    if (next.length >= 50) {
      toast(this.getUIContext(), '最多添加 50 项');
      return;
    }
    next.push({ id: this.store.newId(), text: trimmed, done: false });
    this.newCheckText = '';
    this.store.updateChecklist(view.event.id, next).catch(() => {});
  }

  private toggleChecklistItem(view: EventView, itemId: string): void {
    const next: ChecklistItem[] = this.checklistOf(view).map((item: ChecklistItem): ChecklistItem => {
      if (item.id === itemId) {
        return { id: item.id, text: item.text, done: !item.done };
      }
      return { id: item.id, text: item.text, done: item.done };
    });
    this.store.updateChecklist(view.event.id, next).catch(() => {});
  }

  private removeChecklistItem(view: EventView, itemId: string): void {
    const next: ChecklistItem[] = this.checklistOf(view).filter((item: ChecklistItem) => item.id !== itemId);
    this.store.updateChecklist(view.event.id, next).catch(() => {});
  }

  private milestoneItems(view: EventView): MilestoneItem[] {
    if (view.state === 'future' && this.milestoneTab === 0) {
      return computeCountdownCheckpoints(view.event, this.store.today, this.store.settings.leapDayRule);
    }
    return computeAnniversaryMilestones(
      view.event,
      this.store.today,
      this.store.settings.countFrom,
      this.store.settings.leapDayRule
    );
  }

  // ------------------------------------------------------------------ 各区块

  @Builder
  actionButton(symbol: Resource, label: string, view: EventView, action: () => void) {
    Button({ type: ButtonType.Normal, stateEffect: true }) {
      Column({ space: Layout.S4 }) {
        SymbolGlyph(symbol)
          .fontSize(22)
          .fontColor([EventText.inkOf(view)])
        Text(label)
          .fontSize(12)
          .fontColor(EventText.inkOf(view))
          .maxLines(1)
      }
    }
    .layoutWeight(1)
    .constraintSize({ maxWidth: 96 })
    .height(56)
    .borderRadius(Layout.R_CONTROL)
    .backgroundColor(EventText.isDarkInk(view) ? '#8CFFFFFF' : '#30FFFFFF')
    .accessibilityText(label)
    .onClick(() => {
      action();
    })
  }

  @Builder
  glassButton(symbol: Resource, a11y: string, view: EventView, action: () => void) {
    Button({ type: ButtonType.Circle }) {
      SymbolGlyph(symbol)
        .fontSize(20)
        .fontColor([EventText.inkOf(view)])
    }
    .width(44)
    .height(44)
    .backgroundColor(EventText.isDarkInk(view) ? '#8CFFFFFF' : '#33FFFFFF')
    .accessibilityText(a11y)
    .onClick(() => {
      action();
    })
  }

  @Builder
  featurePill(symbol: Resource, label: string, view: EventView, onTap: () => void) {
    Button({ type: ButtonType.Normal, stateEffect: true }) {
      Row({ space: 6 }) {
        SymbolGlyph(symbol)
          .fontSize(15)
          .fontColor([EventText.inkOf(view)])
        Text(label)
          .fontSize(13)
          .fontWeight(FontWeight.Medium)
          .fontColor(EventText.inkOf(view))
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
      }
      .padding({ left: Layout.S12, right: Layout.S12 })
    }
    .layoutWeight(1)
    .height(44)
    .borderRadius(Layout.R_CONTROL)
    .backgroundColor(EventText.isDarkInk(view) ? '#85FFFFFF' : '#2EFFFFFF')
    .accessibilityText(label)
    .onClick(() => {
      onTap();
    })
  }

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

  @Builder
  infoBar(view: EventView) {
    Column({ space: Layout.S12 }) {
      Row({ space: 6 }) {
        SymbolGlyph($r('sys.symbol.calendar'))
          .fontSize(14)
          .fontColor([EventText.inkOf(view)])
        Text(formatEventAlmanacLine(view.event, view.occurrence, this.store.today, this.store.settings.leapDayRule))
          .fontSize(12)
          .fontWeight(FontWeight.Medium)
          .fontColor(EventText.inkOf(view))
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .layoutWeight(1)
      }
      .width('100%')
      .padding({ left: Layout.S12, right: Layout.S12, top: Layout.S8, bottom: Layout.S8 })
      .borderRadius(Layout.R_CONTROL)
      .backgroundColor(EventText.isDarkInk(view) ? '#78FFFFFF' : '#29000000')
      .alignItems(VerticalAlign.Center)

      if (view.event.note.trim() !== '') {
        Text(view.event.note.trim())
          .fontSize(13)
          .lineHeight(20)
          .fontColor(EventText.inkOf(view))
          .maxLines(3)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .width('100%')
          .padding({ left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S12 })
          .borderRadius(Layout.R_CONTROL)
          .backgroundColor(EventText.isDarkInk(view) ? '#78FFFFFF' : '#29000000')
      }

      if (view.inSpan) {
        Column({ space: Layout.S8 }) {
          Text(view.spanStatusText)
            .fontSize(13)
            .fontWeight(FontWeight.Bold)
            .fontColor(EventText.inkOf(view))
            .fontFeature('"tnum" on')
            .width('100%')
          Progress({ value: view.spanProgressPercent, total: 100, type: ProgressType.Linear })
            .color(EventText.inkOf(view))
            .backgroundColor(EventText.isDarkInk(view) ? '#26000000' : '#40FFFFFF')
            .height(6)
            .borderRadius(3)
            .width('100%')
        }
        .width('100%')
        .padding({ left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S12 })
        .borderRadius(Layout.R_CONTROL)
        .backgroundColor(EventText.isDarkInk(view) ? '#78FFFFFF' : '#29000000')
        .alignItems(HorizontalAlign.Start)
      } else if (view.state === 'past') {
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
          .height(44)
          .padding({ left: Layout.S16, right: Layout.S16 })
          .borderRadius(99)
          .backgroundColor($r('app.color.ink_primary'))
          .onClick(() => {
            this.convertToCountUp();
          })
        }
        .width('100%')
        .alignItems(VerticalAlign.Center)
      } else if (view.state === 'up' && view.event.repeat === 'yearly' && this.nextAnniversary(view) !== '') {
        Text(`下一个纪念日 · ${this.nextAnniversary(view)}`)
          .fontSize(13)
          .fontColor(EventText.inkOf(view))
          .fontFeature('"tnum" on')
      } else if (view.state === 'upPending') {
        Text(`${view.days} 天后开始`)
          .fontSize(13)
          .fontColor(EventText.inkOf(view))
      } else if (view.state === 'future') {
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

      Row({ space: Layout.S12 }) {
        this.featurePill(
          $r('sys.symbol.flag_fill'),
          view.state === 'future' ? '倒数与里程碑' : '纪念里程碑',
          view,
          () => {
            this.syncDefaultMilestoneTab();
            this.showMilestones = true;
          }
        )
        this.featurePill(
          $r('sys.symbol.list_bullet'),
          this.checklistBadgeText(view),
          view,
          () => {
            this.showChecklist = true;
          }
        )
      }
      .width('100%')
    }
    .width('100%')
    .alignItems(HorizontalAlign.Start)
    .padding({ left: Layout.S24, right: Layout.S24 })
  }

  @Builder
  milestoneSheet(view: EventView) {
    Column({ space: Layout.S12 }) {
      if (view.state === 'future') {
        Segmented({
          options: ['倒数关键节点', '纪念里程碑'],
          selected: this.milestoneTab,
          onSelect: (idx: number) => {
            this.milestoneTab = idx;
          }
        })
      }

      List({ space: Layout.S8 }) {
        ForEach(this.milestoneItems(view), (item: MilestoneItem) => {
          ListItem() {
            Row({ space: Layout.S12 }) {
              Column({ space: 4 }) {
                Row({ space: Layout.S8 }) {
                  Text(item.label)
                    .fontSize(15)
                    .fontWeight(FontWeight.Bold)
                    .fontColor($r('app.color.ink_primary'))
                  Text(item.statusText)
                    .fontSize(12)
                    .fontWeight(FontWeight.Medium)
                    .fontColor(item.status === 'reached' ? $r('app.color.ink_secondary') : $r('app.color.accent_text'))
                }
                Text(`${item.displayDate}${item.lunarText ? ' · ' + item.lunarText : ''}`)
                  .fontSize(12)
                  .fontColor($r('app.color.ink_secondary'))
                  .maxLines(1)
                  .textOverflow({ overflow: TextOverflow.Ellipsis })
              }
              .layoutWeight(1)
              .alignItems(HorizontalAlign.Start)

              if (item.status === 'upcoming') {
                Button({ type: ButtonType.Normal, stateEffect: true }) {
                  Text('存为倒数日')
                    .fontSize(12)
                    .fontWeight(FontWeight.Medium)
                    .fontColor($r('app.color.accent_text'))
                }
                .height(44)
                .padding({ left: Layout.S12, right: Layout.S12 })
                .borderRadius(Layout.R_CONTROL)
                .backgroundColor($r('app.color.accent_soft'))
                .accessibilityText(`存为倒数日 ${item.label}`)
                .onClick(() => {
                  this.saveMilestoneAsEvent(view, item);
                })
              }
            }
            .width('100%')
            .padding({ left: Layout.S16, right: Layout.S12, top: Layout.S12, bottom: Layout.S12 })
            .borderRadius(Layout.R_CONTROL)
            .backgroundColor($r('app.color.bg_card'))
            .alignItems(VerticalAlign.Center)
          }
        }, (item: MilestoneItem) => `${item.id}_${item.solarDate}_${item.status}`)
      }
      .width('100%')
      .layoutWeight(1)
      .scrollBar(BarState.Off)
      .edgeEffect(EdgeEffect.Spring)
    }
    .width('100%')
    .layoutWeight(1)
  }

  @Builder
  checklistSheet(view: EventView) {
    Column({ space: Layout.S12 }) {
      Row({ space: Layout.S8 }) {
        TextInput({ text: this.newCheckText, placeholder: '添加准备事项（如复习真题、买礼物）' })
          .layoutWeight(1)
          .height(44)
          .fontSize(14)
          .fontColor($r('app.color.ink_primary'))
          .placeholderColor($r('app.color.ink_secondary'))
          .caretColor(this.store.palette.accent)
          .backgroundColor($r('app.color.bg_card'))
          .borderRadius(Layout.R_CONTROL)
          .border({ width: 1, color: $r('app.color.field_border') })
          .maxLength(60)
          .enterKeyType(EnterKeyType.Done)
          .onSubmit(() => {
            this.addChecklistItem(view);
          })
          .onChange((val: string) => {
            this.newCheckText = val;
          })

        Button({ type: ButtonType.Normal, stateEffect: true }) {
          Text('添加')
            .fontSize(14)
            .fontWeight(FontWeight.Bold)
            .fontColor($r('app.color.on_accent'))
        }
        .height(44)
        .padding({ left: Layout.S16, right: Layout.S16 })
        .borderRadius(Layout.R_CONTROL)
        .backgroundColor(this.store.palette.strong)
        .onClick(() => {
          this.addChecklistItem(view);
        })
      }
      .width('100%')

      if (this.checklistOf(view).length === 0) {
        Column({ space: Layout.S8 }) {
          SymbolGlyph($r('sys.symbol.list_bullet'))
            .fontSize(32)
            .fontColor([$r('app.color.ink_secondary')])
          Text('还没有准备事项')
            .fontSize(15)
            .fontWeight(FontWeight.Medium)
            .fontColor($r('app.color.ink_primary'))
          Text('把备考任务、心愿清单或出行物品记在这里')
            .fontSize(13)
            .fontColor($r('app.color.ink_secondary'))
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        List({ space: Layout.S8 }) {
          ForEach(this.checklistOf(view), (item: ChecklistItem) => {
            ListItem() {
              Row({ space: Layout.S12 }) {
                Row({ space: Layout.S12 }) {
                  SymbolGlyph(item.done ? $r('sys.symbol.checkmark_circle_fill') : $r('sys.symbol.circle'))
                    .fontSize(20)
                    .fontColor([item.done ? $r('app.color.accent_text') : $r('app.color.ink_secondary')])
                  Text(item.text)
                    .fontSize(15)
                    .fontColor(item.done ? $r('app.color.ink_secondary') : $r('app.color.ink_primary'))
                    .decoration({ type: item.done ? TextDecorationType.LineThrough : TextDecorationType.None })
                    .layoutWeight(1)
                    .maxLines(2)
                    .textOverflow({ overflow: TextOverflow.Ellipsis })
                }
                .layoutWeight(1)
                .constraintSize({ minHeight: 44 })
                .alignItems(VerticalAlign.Center)
                .onClick(() => {
                  this.toggleChecklistItem(view, item.id);
                })

                Button({ type: ButtonType.Circle }) {
                  SymbolGlyph($r('sys.symbol.trash'))
                    .fontSize(16)
                    .fontColor([$r('app.color.danger')])
                }
                .width(44)
                .height(44)
                .backgroundColor(Color.Transparent)
                .accessibilityText('删除此项')
                .onClick(() => {
                  this.removeChecklistItem(view, item.id);
                })
              }
              .width('100%')
              .padding({ left: Layout.S16, right: Layout.S4, top: Layout.S4, bottom: Layout.S4 })
              .borderRadius(Layout.R_CONTROL)
              .backgroundColor($r('app.color.bg_card'))
            }
          }, (item: ChecklistItem) => `${item.id}_${item.done}_${item.text}`)
        }
        .width('100%')
        .layoutWeight(1)
        .scrollBar(BarState.Off)
        .edgeEffect(EdgeEffect.Spring)
      }
    }
    .width('100%')
    .layoutWeight(1)
  }

  private shareWide(): boolean {
    return Layout.useSidebar(this.store.currentBreakpoint) && this.store.windowWidthVp >= 1100;
  }

  private shareSheetHeight(): number {
    return Math.min(this.shareWide() ? 720 : 640, this.store.windowHeightVp - (this.shareWide() ? 50 : 80));
  }

  private posterSize(): PosterFrame {
    const ratio: number = posterAspectRatio(this.posterLayout);
    const availWidth: number = this.shareWide()
      ? this.store.windowWidthVp * 0.42 : Math.min(this.store.windowWidthVp, 480) - 64;
    let height: number = Math.max(176, this.shareSheetHeight() - (this.shareWide() ? 150 : 300) - this.store.safeBottomVp);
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
        photoPath: view.event.coverId === 'photo' ? view.event.customBgPath : '',
        caption: view.event.direction === 'up' ? '已' : '距',
        title: view.event.title,
        numberText: view.state === 'today' ? '今天' : view.numberText,
        unitText: view.state === 'today' ? '就是今天' : view.unitText,
        dateText: formatDisplayDate(view.occurrence) + (view.lunarText ? ` · ${view.lunarText}` : ''),
        showDate: this.showPosterDate,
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
  shareControls(view: EventView) {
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

    Column() {
      Row({ space: 12 }) {
        Text('显示目标日期')
          .fontSize(14)
          .fontColor($r('app.color.ink_primary'))
          .layoutWeight(1)
        Toggle({ type: ToggleType.Switch, isOn: this.showPosterDate })
          .selectedColor(this.store.palette.accent)
          .switchPointColor($r('app.color.bg_card'))
          .onChange((isOn: boolean) => {
            this.showPosterDate = isOn;
          })
      }
      .width('100%')
      .constraintSize({ minHeight: 44 })
      .padding({ left: Layout.S16, right: Layout.S16, top: 4, bottom: 4 })

      if (this.store.isPro) {
        Divider().color($r('app.color.line')).strokeWidth(0.8).margin({ left: Layout.S16 })
        Row({ space: 12 }) {
          Text('显示 App 署名')
            .fontSize(14)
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
        .constraintSize({ minHeight: 44 })
        .padding({ left: Layout.S16, right: Layout.S16, top: 4, bottom: 4 })
      }
    }
    .width('100%')
    .backgroundColor($r('app.color.bg_card'))
    .borderRadius(Layout.R_CONTROL)

    if (!this.store.isPro) {
      Text(`免费版海报带有「${AppConstants.APP_NAME}」署名，Pro 可去掉`)
        .fontSize(12)
        .fontColor($r('app.color.ink_secondary'))
        .width('100%')
        .textAlign(TextAlign.Center)
    }

    Row({ space: Layout.S12 }) {
      Column() {
        PrimaryButton({
          label: this.busy ? '请稍候…' : '保存海报',
          busy: this.busy,
          onTap: () => {
            this.savePoster();
          }
        })
      }
      .layoutWeight(1)

      Column() {
        GhostButton({
          label: '分享海报',
          onTap: () => {
            this.sharePoster();
          }
        })
      }
      .layoutWeight(1)
    }
    .width('100%')

    Row({ space: Layout.S12 }) {
      Column() {
        GhostButton({
          label: '复制分享口令',
          onTap: () => {
            this.copyShareCode(view);
          }
        })
      }
      .layoutWeight(1)

      Column() {
        GhostButton({
          label: '导出日程 (.ics)',
          onTap: () => {
            this.exportSingleIcs(view);
          }
        })
      }
      .layoutWeight(1)
    }
    .width('100%')
  }

  @Builder
  shareSheet(view: EventView) {
    if (this.shareWide()) {
      Row({ space: 24 }) {
        this.posterFrame(view)
        Scroll() {
          Column({ space: Layout.S12 }) {
            this.shareControls(view)
          }
          .width('100%')
          .alignItems(HorizontalAlign.Center)
        }
        .layoutWeight(1)
        .scrollBar(BarState.Off)
      }
      .width('100%')
      .layoutWeight(1)
      .justifyContent(FlexAlign.Center)
      .padding({ left: 24, right: 24 })
    } else {
      Scroll() {
        Column({ space: Layout.S12 }) {
          this.posterFrame(view)
          this.shareControls(view)
        }
        .width('100%')
        .alignItems(HorizontalAlign.Center)
      }
      .width('100%')
      .layoutWeight(1)
      .scrollBar(BarState.Off)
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

      this.glassButton($r('sys.symbol.arrow_left_arrow_right'), '切到下一个日子', view, () => {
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
    Column({ space: 6 }) {
      Text(EventText.heading(view))
        .fontSize(22)
        .fontWeight(FontWeight.Bold)
        .fontColor(EventText.inkOf(view))
        .maxLines(2)
        .textAlign(TextAlign.Center)
        .width('100%')

      if (view.state === 'today') {
        Row({ space: 6 }) {
          SymbolGlyph($r('sys.symbol.star_fill'))
            .fontSize(14)
            .fontColor([EventText.inkOf(view)])
          Text('就是今天 · 重要时刻')
            .fontSize(13)
            .fontWeight(FontWeight.Bold)
            .fontColor(EventText.inkOf(view))
        }
        .padding({ left: Layout.S16, right: Layout.S16, top: 6, bottom: 6 })
        .borderRadius(99)
        .backgroundColor(EventText.isDarkInk(view) ? '#85FFFFFF' : '#33FFFFFF')
        .margin({ top: 4, bottom: 2 })
      }

      Row({ space: 4 }) {
        Text(this.numberTextOf(view))
          .fontSize(view.state === 'today' ? 64 : this.numberSize(this.numberTextOf(view)))
          .fontWeight(900)
          .fontColor(EventText.inkOf(view))
          .fontFeature('"tnum" on')
          .maxLines(1)
          .minFontSize(36)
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
              .opacity(0.75)
              .draggable(false)
          }
        }
        .margin({ bottom: 12 })
        .alignItems(VerticalAlign.Center)
      }
      .constraintSize({ minHeight: 48 })
      .alignItems(VerticalAlign.Bottom)
      .width('100%')
      .justifyContent(FlexAlign.Center)
      .accessibilityText(view.state === 'today' ? '今天' : '点击切换时间单位')
      .onClick(() => {
        this.cycleUnit();
      })

      Text(`${EventText.directionLabel(view) !== '' ? EventText.directionLabel(view) + ' · ' : ''}${view.dateText}`)
        .fontSize(14)
        .fontColor(EventText.inkOf(view))
        .textAlign(TextAlign.Center)
        .width('100%')
        .margin({ top: 8 })
    }
    .width('100%')
    .layoutWeight(1)
    .justifyContent(FlexAlign.Center)
    .padding({ left: 24, right: 24 })
  }

  @Builder
  missingBody() {
    Column({ space: 16 }) {
      SymbolGlyph($r('sys.symbol.archivebox'))
        .fontSize(48)
        .fontColor([$r('app.color.ink_secondary')])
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
      Stack() {
        CoverSurface({
          coverId: view.event.coverId,
          muted: view.state === 'past',
          tall: true,
          photoPath: view.event.coverId === 'photo' ? view.event.customBgPath : ''
        })
        Column()
          .width('100%')
          .height('100%')
          .backgroundColor('#14FFFFFF')
          .hitTestBehavior(HitTestMode.Transparent)
          .opacity(this.breatheOn && view.state !== 'past' ? 1 : 0)
          .animation({ duration: 4000, curve: Curve.EaseInOut, iterations: 1 })
      }
      .width('100%')
      .height('100%')

      Column()
        .width('100%')
        .height('46%')
        .linearGradient({
          angle: 180,
          colors: [['#00000000', 0], [EventText.isDarkInk(view) ? '#14000000' : '#40000000', 1]]
        })
        .position({ x: 0, y: '54%' })
        .hitTestBehavior(HitTestMode.Transparent)

      Column() {
        this.topBar(view)

        this.mainContent(view)

        this.infoBar(view)

        Row({ space: 16 }) {
          this.actionButton($r('sys.symbol.square_and_pencil'), '编辑', view, () => {
            this.openEdit();
          })
          this.actionButton($r('sys.symbol.arrowshape_turn_up_right'), '分享', view, () => {
            this.showShare = true;
          })
          this.actionButton($r('sys.symbol.square_grid_2x2'), '加到桌面', view, () => {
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

        BottomSheet({
          show: this.showShare,
          title: '分享与导出',
          panelHeight: this.shareSheetHeight(),
          bottomInset: Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp,
          onClose: () => {
            this.showShare = false;
          }
        }) {
          this.shareSheet(this.current())
        }

        BottomSheet({
          show: this.showMilestones,
          title: this.current().state === 'future' ? '倒数节点与里程碑' : '纪念里程碑',
          panelHeight: Math.min(540, this.store.windowHeightVp - 100),
          bottomInset: Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp,
          floating: Layout.useSidebar(this.store.currentBreakpoint),
          maxWidth: 560,
          onClose: () => {
            this.showMilestones = false;
          }
        }) {
          this.milestoneSheet(this.current())
        }

        BottomSheet({
          show: this.showChecklist,
          title: '准备清单',
          panelHeight: Math.min(520, this.store.windowHeightVp - 100),
          bottomInset: Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp,
          floating: Layout.useSidebar(this.store.currentBreakpoint),
          maxWidth: 560,
          onClose: () => {
            this.showChecklist = false;
          }
        }) {
          this.checklistSheet(this.current())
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
    .onReady((ctx: NavDestinationContext) => {
      this.pathStack = ctx.pathStack;
    })
    .onShown(() => {
      if (!this.missing() && !Layout.useSidebar(this.store.currentBreakpoint)) {
        ThemeManager.setImmersive(true, !EventText.isDarkInk(this.current()), this.statusBarColor(this.current()));
      }
    })
    .onHidden(() => {
      ThemeManager.setImmersive(false, false);
    })
    .onBackPressed(() => {
      if (this.showShare || this.showMilestones || this.showChecklist || this.showGuide) {
        this.showShare = false;
        this.showMilestones = false;
        this.showChecklist = false;
        this.showGuide = false;
        return true;
      }
      return false;
    })
    .backgroundColor($r('app.color.bg_primary'))
  }
}
