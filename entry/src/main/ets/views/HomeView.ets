import { pasteboard } from '@kit.BasicServicesKit';
import { LengthMetrics } from '@kit.ArkUI';
import { AppConstants } from '../common/Constants';
import { AppStore } from '../data/AppStore';
import { Category, CountdownEvent, EditRouteParams, EventRouteParams, EventView } from '../common/Types';
import { Layout } from '../common/Layout';
import { EventRow, HeroCard, menuResponseType, menuStyle } from '../components/EventCards';
import { EventCalendarGrid } from '../components/EventCalendarGrid';
import { CoverSurface } from '../components/CoverSurface';
import { COVER_INK_DARK, coverInk } from '../components/CoverPainter';
import { todayLocal } from '../model/DateCalc';
import { decodeShareCode } from '../model/ShareCode';
import { BottomSheet, Chip, ConfirmOverlay, IconCircleButton, PrimaryButton, toast } from '../components/Ui';
import { EventTemplate, EVENT_TEMPLATES, ONBOARDING_TEMPLATE_IDS, resolveTemplate } from '../model/Templates';

/**
 * 首页（倒数 Tab）：顶栏 + 分类条 + 置顶大卡 + 列表 + 悬浮新建按钮。
 * 支持全字段搜索（标题/备注/日期/分类）、批量管理、口令导入、自定义分类管理与页内删除确认层。
 */
@ComponentV2
export struct HomeView {
  @Local store: AppStore = AppStore.getInstance();
  @Local category: string = 'all';
  @Local query: string = '';
  @Local searching: boolean = false;
  @Local calendarMode: boolean = false;
  @Local fabVisible: boolean = true;
  @Local heroIndex: number = 0;
  @Local highlightId: string = '';

  // 分类管理（新建 / 重命名 / 删除）
  @Local showCategorySheet: boolean = false;
  @Local newCategoryName: string = '';
  @Local editingCategoryId: string = '';
  @Local editingCategoryName: string = '';
  @Local pendingDeleteCategory: Category | null = null;

  // 批量管理
  @Local selectedIds: string[] = [];
  @Local showBatchCategory: boolean = false;
  @Local pendingDeleteEvent: EventView | null = null;
  @Local pendingBatchDeleteCount: number = 0;

  // 分享口令导入
  @Local showShareImport: boolean = false;
  @Local shareCodeInput: string = '';

  private scroller: Scroller = new Scroller();
  @Local appeared: boolean = false;
  @Local dragId: string = '';
  @Local dragFrom: number = -1;
  @Local dragTo: number = -1;
  @Local arrange: boolean = false;

  aboutToAppear(): void {
    setTimeout(() => {
      this.appeared = true;
    }, 40);
  }

  @Monitor('store.homeBatchMode')
  onBatchModeChanged(): void {
    if (this.store.homeBatchMode) {
      this.calendarMode = false;
    } else {
      this.selectedIds = [];
    }
  }

  private templateInk(coverId: string): ResourceColor {
    return coverInk(coverId, false) === COVER_INK_DARK ? '#3A2A1E' : '#FFFFFF';
  }

  @Monitor('store.searchFocusTick')
  onSearchTick(): void {
    this.searching = true;
    setTimeout(() => {
      this.getUIContext().getFocusController().requestFocus('homeSearch');
    }, 60);
  }

  @Monitor('store.highlightTick')
  onHighlight(): void {
    const id: string = this.store.highlightId;
    if (!id) {
      return;
    }
    this.highlightId = id;
    setTimeout(() => {
      if (this.highlightId === id) {
        this.highlightId = '';
      }
    }, 1400);
    setTimeout(() => {
      const index: number = this.indexOfRow(id);
      if (index >= 0) {
        this.scroller.scrollToIndex(index, true, ScrollAlign.AUTO);
      }
    }, 120);
  }

  private matchesSearch(view: EventView, keyword: string): boolean {
    if (!keyword) {
      return true;
    }
    if (view.event.title.toLowerCase().indexOf(keyword) >= 0) {
      return true;
    }
    if (view.event.note && view.event.note.toLowerCase().indexOf(keyword) >= 0) {
      return true;
    }
    if (view.event.targetDate.toLowerCase().indexOf(keyword) >= 0 || view.dateText.toLowerCase().indexOf(keyword) >= 0) {
      return true;
    }
    const cat: Category | null = this.store.categoryOf(view.event.categoryId);
    if (cat && cat.name.toLowerCase().indexOf(keyword) >= 0) {
      return true;
    }
    return false;
  }

  private filtered(): EventView[] {
    const keyword: string = this.query.trim().toLowerCase();
    const source: EventView[] = this.store.activeViews;
    const out: EventView[] = [];
    for (const view of source) {
      if (this.category !== 'all' && view.event.categoryId !== this.category) {
        continue;
      }
      if (!this.matchesSearch(view, keyword)) {
        continue;
      }
      out.push(view);
    }
    if (this.store.sortMode === 'created') {
      out.sort((a: EventView, b: EventView) => {
        const pa: number = a.event.pinned ? 0 : 1;
        const pb: number = b.event.pinned ? 0 : 1;
        return pa !== pb ? pa - pb : b.event.createdAt - a.event.createdAt;
      });
    }
    return out;
  }

  private pinnedOf(list: EventView[]): EventView[] {
    const out: EventView[] = [];
    for (const view of list) {
      if (view.event.pinned) {
        out.push(view);
      }
    }
    return out;
  }

  /** 搜索或批量管理时，置顶项统一并入列表行以便勾选和定位。 */
  private rowsOf(list: EventView[]): EventView[] {
    if (this.searching || this.store.homeBatchMode) {
      return list;
    }
    const out: EventView[] = [];
    for (const view of list) {
      if (!view.event.pinned) {
        out.push(view);
      }
    }
    return out;
  }

  private indexOfRow(id: string): number {
    const list: EventView[] = this.filtered();
    const pinned: EventView[] = this.pinnedOf(list);
    let offset: number = !this.searching && !this.store.homeBatchMode && pinned.length > 0 ? 1 : 0;
    const rows: EventView[] = this.rowsOf(list);
    for (let i: number = 0; i < rows.length; i++) {
      if (rows[i].event.id === id) {
        return offset + i;
      }
    }
    return !this.searching && this.pinnedOf(list).some((view: EventView) => view.event.id === id) ? 0 : -1;
  }

  private dragOffset(): number {
    return !this.searching && !this.store.homeBatchMode && this.pinnedOf(this.filtered()).length > 0 ? 1 : 0;
  }

  private dragRowOf(itemIndex: number): number {
    if (this.searching || this.store.homeBatchMode) {
      return -1;
    }
    const row: number = itemIndex - this.dragOffset();
    return row >= 0 && row < this.rowsOf(this.filtered()).length ? row : -1;
  }

  private dropRowOf(insertIndex: number): number {
    const count: number = this.rowsOf(this.filtered()).length;
    return Math.max(0, Math.min(count - 1, insertIndex - this.dragOffset()));
  }

  private resetDrag(): void {
    this.dragId = '';
    this.dragFrom = -1;
    this.dragTo = -1;
  }

  private dragGlow(): ShadowOptions {
    return {
      radius: 10,
      color: `#40${this.store.palette.accent.substring(1)}`,
      offsetX: 0,
      offsetY: 0
    };
  }

  private fullOrder(): string[] {
    const views: EventView[] = [];
    for (const view of this.store.activeViews) {
      if (!view.event.pinned) {
        views.push(view);
      }
    }
    if (this.store.sortMode === 'created') {
      views.sort((a: EventView, b: EventView) => b.event.createdAt - a.event.createdAt);
    }
    const out: string[] = [];
    for (const view of views) {
      out.push(view.event.id);
    }
    return out;
  }

  private mergedOrder(visibleIds: string[]): string[] {
    const full: string[] = this.fullOrder();
    if (visibleIds.length === full.length) {
      return visibleIds;
    }
    const slots: number[] = [];
    for (let i: number = 0; i < full.length; i++) {
      if (visibleIds.indexOf(full[i]) >= 0) {
        slots.push(i);
      }
    }
    if (slots.length !== visibleIds.length) {
      return full;
    }
    const out: string[] = full.slice();
    for (let i: number = 0; i < slots.length; i++) {
      out[slots[i]] = visibleIds[i];
    }
    return out;
  }

  private moveRow(from: number, to: number): void {
    const rows: EventView[] = this.rowsOf(this.filtered());
    if (from < 0 || from >= rows.length) {
      return;
    }
    const ids: string[] = [];
    for (const view of rows) {
      ids.push(view.event.id);
    }
    const moved: string = ids.splice(from, 1)[0];
    ids.splice(Math.min(to, ids.length), 0, moved);
    this.store.reorder(this.mergedOrder(ids)).catch(() => {});
  }

  private openDetail(view: EventView, action: string = ''): void {
    const params: EventRouteParams = { eventId: view.event.id, action: action };
    this.store.homeStack.pushPath({ name: 'detail', param: params });
  }

  private openEdit(view: EventView | null, templateId: string = '', initialDate: string = ''): void {
    const params: EditRouteParams = {
      eventId: view ? view.event.id : '',
      templateId: templateId,
      initialDate: initialDate
    };
    this.store.homeStack.pushPath({ name: 'edit', param: params });
  }

  private calendarEvents(): CountdownEvent[] {
    const out: CountdownEvent[] = [];
    for (const ev of this.store.events) {
      if (ev.archived) {
        continue;
      }
      if (this.category !== 'all' && ev.categoryId !== this.category) {
        continue;
      }
      out.push(ev);
    }
    return out;
  }

  private togglePin(view: EventView): void {
    this.store.togglePin(view.event.id).catch(() => {});
  }

  private confirmDelete(view: EventView): void {
    this.pendingDeleteEvent = view;
  }

  // ------------------------------------------------------------------ 批量操作

  private isSelected(id: string): boolean {
    return this.selectedIds.indexOf(id) >= 0;
  }

  private toggleSelect(id: string): void {
    const idx: number = this.selectedIds.indexOf(id);
    if (idx >= 0) {
      const next: string[] = this.selectedIds.slice();
      next.splice(idx, 1);
      this.selectedIds = next;
    } else {
      this.selectedIds = this.selectedIds.concat([id]);
    }
  }

  private toggleSelectAll(): void {
    const vis: EventView[] = this.filtered();
    if (vis.length === 0) {
      return;
    }
    if (this.selectedIds.length === vis.length) {
      this.selectedIds = [];
      return;
    }
    this.selectedIds = vis.map((v: EventView): string => v.event.id);
  }

  private allSelectedPinned(): boolean {
    if (this.selectedIds.length === 0) {
      return false;
    }
    for (const id of this.selectedIds) {
      const ev: CountdownEvent | null = this.store.eventById(id);
      if (ev && !ev.pinned) {
        return false;
      }
    }
    return true;
  }

  private exitBatch(): void {
    this.store.homeBatchMode = false;
    this.selectedIds = [];
  }

  private runBatchPin(): void {
    if (this.selectedIds.length === 0) {
      return;
    }
    const targetPinned: boolean = !this.allSelectedPinned();
    const ids: string[] = this.selectedIds.slice();
    this.store.batchSetPinned(ids, targetPinned).then(() => {
      toast(this.getUIContext(), targetPinned ? `已置顶 ${ids.length} 项` : `已取消置顶 ${ids.length} 项`);
      this.exitBatch();
    }).catch(() => {});
  }

  private runBatchArchive(): void {
    if (this.selectedIds.length === 0) {
      return;
    }
    const ids: string[] = this.selectedIds.slice();
    this.store.batchSetArchived(ids, true).then(() => {
      toast(this.getUIContext(), `已归档 ${ids.length} 项`);
      this.exitBatch();
    }).catch(() => {});
  }

  private runBatchCategory(categoryId: string): void {
    if (this.selectedIds.length === 0) {
      this.showBatchCategory = false;
      return;
    }
    const ids: string[] = this.selectedIds.slice();
    this.showBatchCategory = false;
    this.store.batchSetCategory(ids, categoryId).then(() => {
      const cat = this.store.categoryOf(categoryId);
      toast(this.getUIContext(), `已移入「${cat ? cat.name : '分类'}」`);
      this.exitBatch();
    }).catch(() => {});
  }

  private executeConfirmDelete(): void {
    if (this.pendingDeleteCategory) {
      const cat: Category = this.pendingDeleteCategory;
      this.pendingDeleteCategory = null;
      if (this.category === cat.id) {
        this.category = 'all';
      }
      this.store.removeCategory(cat.id).then(() => {
        toast(this.getUIContext(), `已删除分类「${cat.name}」`);
      }).catch(() => {});
      return;
    }
    if (this.pendingBatchDeleteCount > 0 && this.selectedIds.length > 0) {
      const ids: string[] = this.selectedIds.slice();
      this.pendingBatchDeleteCount = 0;
      this.exitBatch();
      this.store.batchDelete(ids).then(() => {
        toast(this.getUIContext(), `已删除 ${ids.length} 项`);
      }).catch(() => {});
      return;
    }
    if (this.pendingDeleteEvent) {
      const id: string = this.pendingDeleteEvent.event.id;
      this.pendingDeleteEvent = null;
      this.store.deleteEvent(id).then(() => {
        toast(this.getUIContext(), '已删除');
      }).catch(() => {});
    }
  }

  private cancelConfirmDelete(): void {
    this.pendingDeleteEvent = null;
    this.pendingBatchDeleteCount = 0;
    this.pendingDeleteCategory = null;
  }

  private confirmTitle(): string {
    if (this.pendingDeleteCategory) {
      return `删除分类「${this.pendingDeleteCategory.name}」？`;
    }
    if (this.pendingBatchDeleteCount > 0) {
      return `删除选中的 ${this.pendingBatchDeleteCount} 个日子？`;
    }
    return '删除这个日子？';
  }

  private confirmMessage(): string {
    if (this.pendingDeleteCategory) {
      return '该分类下的日子不会丢失，会自动归入「生活」。';
    }
    if (this.pendingBatchDeleteCount > 0) {
      return '选中的日子及其到期提醒会一起删除，且无法恢复。';
    }
    return this.pendingDeleteEvent
      ? `「${this.pendingDeleteEvent.event.title}」及其提醒会一起删除，且无法恢复。`
      : '';
  }

  // ------------------------------------------------------------------ 分享口令导入

  private openShareImport(): void {
    this.shareCodeInput = '';
    this.showShareImport = true;
  }

  private importFromShareText(raw: string): void {
    const parsed: CountdownEvent | null = decodeShareCode(raw, this.store.newId(), Date.now());
    if (!parsed) {
      toast(this.getUIContext(), '未识别到有效的 MCD1 分享口令');
      return;
    }
    this.showShareImport = false;
    this.shareCodeInput = '';
    this.store.saveEvent(parsed, true).then(() => {
      toast(this.getUIContext(), `已导入「${parsed.title}」`);
    }).catch(() => {
      toast(this.getUIContext(), '导入失败，请重试');
    });
  }

  // ------------------------------------------------------------------ 自定义分类管理

  private customCategories(): Category[] {
    return this.store.categories.filter((c: Category) => !c.builtin);
  }

  private startRenameCategory(cat: Category): void {
    this.editingCategoryId = cat.id;
    this.editingCategoryName = cat.name;
    this.showCategorySheet = true;
  }

  private saveRenameCategory(): void {
    if (!this.editingCategoryId) {
      return;
    }
    this.store.renameCategory(this.editingCategoryId, this.editingCategoryName).then((ok: boolean) => {
      if (ok) {
        this.editingCategoryId = '';
        this.editingCategoryName = '';
        toast(this.getUIContext(), '分类已重命名');
      } else {
        toast(this.getUIContext(), '分类名不能为空');
      }
    }).catch(() => {});
  }

  // ------------------------------------------------------------------ 各区块

  @Builder
  topBar() {
    Row({ space: 4 }) {
      if (this.store.homeBatchMode) {
        Button({ type: ButtonType.Normal, stateEffect: true }) {
          Text(this.selectedIds.length === this.filtered().length && this.filtered().length > 0 ? '取消全选' : '全选')
            .fontSize(14)
            .fontWeight(FontWeight.Medium)
            .fontColor($r('app.color.accent_text'))
        }
        .height(44)
        .padding({ left: Layout.S8, right: Layout.S8 })
        .backgroundColor(Color.Transparent)
        .onClick(() => {
          this.toggleSelectAll();
        })

        Text(`已选 ${this.selectedIds.length} 项`)
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor($r('app.color.ink_primary'))
          .layoutWeight(1)
          .textAlign(TextAlign.Center)

        Button({ type: ButtonType.Normal, stateEffect: true }) {
          Text('完成')
            .fontSize(14)
            .fontWeight(FontWeight.Bold)
            .fontColor($r('app.color.accent_text'))
        }
        .height(44)
        .padding({ left: Layout.S12, right: Layout.S12 })
        .backgroundColor(Color.Transparent)
        .onClick(() => {
          this.exitBatch();
        })
      } else if (this.searching) {
        TextInput({ text: this.query, placeholder: '搜索标题、备注、日期或分类' })
          .id('homeSearch')
          .layoutWeight(1)
          .height(40)
          .fontSize(15)
          .fontColor($r('app.color.ink_primary'))
          .placeholderColor($r('app.color.ink_secondary'))
          .placeholderFont({ size: 14 })
          .caretColor(this.store.palette.accent)
          .backgroundColor($r('app.color.bg_card'))
          .borderRadius(99)
          .border({ width: 1, color: $r('app.color.field_border') })
          .padding({ left: 16, right: 16 })
          .enterKeyType(EnterKeyType.Search)
          .onChange((value: string) => {
            this.query = value;
          })
        Text('取消')
          .fontSize(14)
          .fontWeight(FontWeight.Medium)
          .fontColor($r('app.color.accent_text'))
          .height(44)
          .padding({ left: 12, right: 8 })
          .onClick(() => {
            this.searching = false;
            this.query = '';
          })
      } else {
        Text(AppConstants.APP_NAME)
          .fontSize(28)
          .fontWeight(FontWeight.Bold)
          .fontColor($r('app.color.ink_primary'))
          .layoutWeight(1)
        IconCircleButton({
          symbol: this.calendarMode ? $r('sys.symbol.list_bullet') : $r('sys.symbol.calendar'),
          iconSize: 20,
          tint: this.calendarMode ? this.store.palette.text : $r('app.color.ink_primary'),
          bg: this.calendarMode ? $r('app.color.accent_soft') : Color.Transparent,
          a11y: this.calendarMode ? '切换列表视图' : '切换月历视图',
          onTap: () => {
            this.arrange = false;
            this.calendarMode = !this.calendarMode;
          }
        })
        IconCircleButton({
          symbol: $r('sys.symbol.magnifyingglass'),
          iconSize: 20,
          a11y: '搜索日子',
          onTap: () => {
            this.searching = true;
            setTimeout(() => {
              this.getUIContext().getFocusController().requestFocus('homeSearch');
            }, 60);
          }
        })
        Stack() {
          SymbolGlyph($r('sys.symbol.ellipsis_circle'))
            .fontSize(20)
            .fontColor([$r('app.color.ink_primary')])
        }
        .width(44)
        .height(44)
        .borderRadius(22)
        .accessibilityText('更多操作')
        .bindMenu(this.moreMenu())
      }
    }
    .width('100%')
    .height(56)
    .padding({ left: Layout.gutter(this.store.currentBreakpoint), right: 8, top: 4, bottom: 4 })
    .alignItems(VerticalAlign.Center)
  }

  @Builder
  moreMenu() {
    Menu() {
      MenuItem({ content: this.calendarMode ? '切换为列表视图' : '切换为月历视图' })
        .onClick(() => {
          this.arrange = false;
          this.calendarMode = !this.calendarMode;
        })
      MenuItem({ content: '粘贴口令导入' })
        .onClick(() => {
          this.openShareImport();
        })
      MenuItem({ content: '批量管理' })
        .enabled(this.store.activeViews.length > 0)
        .onClick(() => {
          this.arrange = false;
          this.selectedIds = [];
          this.store.homeBatchMode = true;
        })
      MenuItem({ content: '管理分类' })
        .onClick(() => {
          this.editingCategoryId = '';
          this.showCategorySheet = true;
        })
      MenuItemGroup({ header: '排序' }) {
        MenuItem({ content: this.store.sortMode === 'smart' ? '✓ 日期由近到远' : '日期由近到远' })
          .onClick(() => {
            this.store.setSortMode('smart').catch(() => {});
          })
        MenuItem({ content: this.store.sortMode === 'created' ? '✓ 创建时间' : '创建时间' })
          .onClick(() => {
            this.store.setSortMode('created').catch(() => {});
          })
        if (this.store.sortMode === 'custom') {
          MenuItem({ content: '✓ 自定义顺序' })
        }
        MenuItem({ content: '拖动调整顺序' })
          .enabled(this.rowsOf(this.filtered()).length > 1 && !this.searching)
          .onClick(() => {
            this.arrange = true;
          })
      }
    }
  }

  @Builder
  customCategoryMenu(cat: Category) {
    Menu() {
      MenuItem({ content: '重命名分类' })
        .onClick(() => {
          this.startRenameCategory(cat);
        })
      MenuItem({ content: '删除分类' })
        .contentFontColor($r('app.color.danger'))
        .onClick(() => {
          this.pendingDeleteCategory = cat;
        })
    }
  }

  @Builder
  chips() {
    Scroll() {
      Row({ space: 8 }) {
        Chip({
          label: '全部',
          selected: this.category === 'all',
          onTap: () => {
            this.category = 'all';
          }
        })
        ForEach(this.store.categories, (category: Category) => {
          if (category.builtin) {
            Chip({
              label: category.name,
              selected: this.category === category.id,
              onTap: () => {
                this.category = this.category === category.id ? 'all' : category.id;
              }
            })
          } else {
            Column() {
              Chip({
                label: category.name,
                selected: this.category === category.id,
                onTap: () => {
                  this.category = this.category === category.id ? 'all' : category.id;
                }
              })
            }
            .bindContextMenu(this.customCategoryMenu(category), menuResponseType(), menuStyle())
          }
        }, (category: Category) => `${category.id}_${category.name}_${this.category === category.id}`)
      }
      .padding({ left: Layout.gutter(this.store.currentBreakpoint), right: Layout.gutter(this.store.currentBreakpoint) })
    }
    .width('100%')
    .scrollable(ScrollDirection.Horizontal)
    .scrollBar(BarState.Off)
    .edgeEffect(EdgeEffect.Spring)
    .align(Alignment.Start)
    .padding({ top: 4, bottom: Layout.S12 })
  }

  @Builder
  heroSection(pinned: EventView[]) {
    Column({ space: Layout.S12 }) {
      Swiper() {
        ForEach(pinned, (view: EventView) => {
          HeroCard({
            view: view,
            pinnedCount: pinned.length,
            onOpen: () => {
              this.openDetail(view);
            }
          })
            .bindContextMenu(this.eventMenu(view), menuResponseType(), menuStyle())
        }, (view: EventView) => `${view.event.id}_${view.event.pinned}_${view.days}_${view.event.updatedAt}`)
      }
      .width('100%')
      .height(208)
      .indicator(false)
      .loop(false)
      .cachedCount(2)
      .onChange((index: number) => {
        this.heroIndex = index;
      })

      if (pinned.length > 1) {
        Row({ space: 4 }) {
          ForEach(pinned, (view: EventView, index: number) => {
            Column()
              .width(index === this.heroIndex ? 16 : 6)
              .height(6)
              .borderRadius(3)
              .backgroundColor(index === this.heroIndex ? this.store.palette.accent : $r('app.color.line'))
          }, (view: EventView, index: number) => `${view.event.id}_${index === this.heroIndex}`)
        }
        .width('100%')
        .justifyContent(FlexAlign.Center)
        .padding({ top: 4, bottom: 4 })
      }
    }
    .width('100%')
  }

  @Builder
  eventMenu(view: EventView) {
    Menu() {
      MenuItem({ content: view.event.pinned ? '取消置顶' : '置顶' })
        .onClick(() => {
          this.togglePin(view);
        })
      MenuItem({ content: '编辑' })
        .onClick(() => {
          this.openEdit(view);
        })
      MenuItem({ content: '分享海报 / 口令' })
        .onClick(() => {
          this.openDetail(view, 'share');
        })
      MenuItem({ content: '加到桌面' })
        .onClick(() => {
          this.openDetail(view, 'widget');
        })
      MenuItem({ content: '归档' })
        .onClick(() => {
          this.store.setArchived(view.event.id, true).then(() => {
            toast(this.getUIContext(), '已归档，可在「我的 → 数据 → 归档的日子」找回');
          }).catch(() => {});
        })
      MenuItem({ content: '删除' })
        .contentFontColor($r('app.color.danger'))
        .onClick(() => {
          this.confirmDelete(view);
        })
    }
  }

  @Builder
  swipeEnd(view: EventView) {
    Row({ space: 8 }) {
      Column({ space: 4 }) {
        SymbolGlyph(view.event.pinned ? $r('sys.symbol.pin_slash') : $r('sys.symbol.pin'))
          .fontSize(18)
          .fontColor([$r('app.color.accent_text')])
        Text(view.event.pinned ? '取消置顶' : '置顶')
          .fontSize(12)
          .fontColor($r('app.color.accent_text'))
      }
      .width(64)
      .height(76)
      .borderRadius(12)
      .backgroundColor($r('app.color.accent_soft'))
      .justifyContent(FlexAlign.Center)
      .onClick(() => {
        this.togglePin(view);
      })

      Column({ space: 4 }) {
        SymbolGlyph($r('sys.symbol.trash'))
          .fontSize(18)
          .fontColor([$r('app.color.danger')])
        Text('删除')
          .fontSize(12)
          .fontColor($r('app.color.danger'))
      }
      .width(64)
      .height(76)
      .borderRadius(12)
      .backgroundColor($r('app.color.danger_soft'))
      .justifyContent(FlexAlign.Center)
      .onClick(() => {
        this.confirmDelete(view);
      })
    }
    .height('100%')
    .padding({ left: 8 })
  }

  private swipeActionOf(view: EventView): SwipeActionOptions {
    const item: SwipeActionItem = {
      builder: () => {
        this.swipeEnd(view)
      }
    };
    const options: SwipeActionOptions = {
      end: item,
      edgeEffect: SwipeEdgeEffect.Spring
    };
    return options;
  }

  @Builder
  templateTile(template: EventTemplate, index: number) {
    Stack({ alignContent: Alignment.BottomStart }) {
      CoverSurface({ coverId: template.coverId, legible: true })
      Column({ space: 2 }) {
        Text(template.title)
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(this.templateInk(template.coverId))
          .maxLines(1)
        Text(resolveTemplate(template, todayLocal()).blurb)
          .fontSize(12)
          .fontColor(this.templateInk(template.coverId))
          .maxLines(1)
      }
      .alignItems(HorizontalAlign.Start)
      .padding(Layout.S16)
    }
    .height(112)
    .borderRadius(Layout.R_CARD)
    .clip(true)
    .opacity(this.appeared ? 1 : 0)
    .translate({ y: this.appeared ? 0 : 16 })
    .animation({ duration: 420, delay: 80 + index * 60, curve: Curve.Friction })
    .onClick(() => {
      this.openEdit(null, template.id);
    })
  }

  @Builder
  emptyState() {
    Column({ space: Layout.S24 }) {
      Text('记下第一个重要的日子')
        .fontSize(20)
        .fontWeight(FontWeight.Bold)
        .fontColor($r('app.color.ink_primary'))
        .padding({ top: 32 })

      Grid() {
        ForEach(ONBOARDING_TEMPLATE_IDS, (id: string, index: number) => {
          GridItem() {
            this.templateTile(this.templateOf(id), index)
          }
        }, (id: string) => id)
      }
      .columnsTemplate('1fr 1fr')
      .columnsGap(Layout.S12)
      .rowsGap(Layout.S12)
      .height(236)
      .width('100%')
    }
    .width('100%')
    .alignItems(HorizontalAlign.Center)
    .padding({ bottom: Layout.S24 })
  }

  @Builder
  noResult(symbol: Resource, title: string, subtitle: string, button: string) {
    Column({ space: Layout.S12 }) {
      SymbolGlyph(symbol)
        .fontSize(40)
        .fontColor([$r('app.color.ink_secondary')])
        .padding({ top: Layout.S32 })
      Text(title)
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor($r('app.color.ink_primary'))
      if (subtitle !== '') {
        Text(subtitle)
          .fontSize(13)
          .fontColor($r('app.color.ink_secondary'))
      }
      if (button !== '') {
        Row() {
          PrimaryButton({
            label: button,
            onTap: () => {
              this.openEdit(null);
            }
          })
        }
        .width(180)
        .margin({ top: 8 })
      }
    }
    .width('100%')
    .alignItems(HorizontalAlign.Center)
    .padding({ top: 24, bottom: 24 })
  }

  @Builder
  batchBar() {
    Row({ space: Layout.S8 }) {
      Button({ type: ButtonType.Normal, stateEffect: true }) {
        Text(this.allSelectedPinned() ? '取消置顶' : '置顶')
          .fontSize(13)
          .fontWeight(FontWeight.Medium)
          .fontColor($r('app.color.ink_primary'))
      }
      .layoutWeight(1)
      .height(44)
      .borderRadius(Layout.R_CONTROL)
      .backgroundColor($r('app.color.bg_track'))
      .opacity(this.selectedIds.length > 0 ? 1 : 0.4)
      .enabled(this.selectedIds.length > 0)
      .onClick(() => {
        this.runBatchPin();
      })

      Button({ type: ButtonType.Normal, stateEffect: true }) {
        Text('改分类')
          .fontSize(13)
          .fontWeight(FontWeight.Medium)
          .fontColor($r('app.color.ink_primary'))
      }
      .layoutWeight(1)
      .height(44)
      .borderRadius(Layout.R_CONTROL)
      .backgroundColor($r('app.color.bg_track'))
      .opacity(this.selectedIds.length > 0 ? 1 : 0.4)
      .enabled(this.selectedIds.length > 0)
      .onClick(() => {
        this.showBatchCategory = true;
      })

      Button({ type: ButtonType.Normal, stateEffect: true }) {
        Text('归档')
          .fontSize(13)
          .fontWeight(FontWeight.Medium)
          .fontColor($r('app.color.ink_primary'))
      }
      .layoutWeight(1)
      .height(44)
      .borderRadius(Layout.R_CONTROL)
      .backgroundColor($r('app.color.bg_track'))
      .opacity(this.selectedIds.length > 0 ? 1 : 0.4)
      .enabled(this.selectedIds.length > 0)
      .onClick(() => {
        this.runBatchArchive();
      })

      Button({ type: ButtonType.Normal, stateEffect: true }) {
        Text('删除')
          .fontSize(13)
          .fontWeight(FontWeight.Bold)
          .fontColor($r('app.color.on_accent'))
      }
      .layoutWeight(1)
      .height(44)
      .borderRadius(Layout.R_CONTROL)
      .backgroundColor($r('app.color.danger_solid'))
      .opacity(this.selectedIds.length > 0 ? 1 : 0.4)
      .enabled(this.selectedIds.length > 0)
      .onClick(() => {
        this.pendingBatchDeleteCount = this.selectedIds.length;
      })
    }
    .width('100%')
    .padding({
      left: Layout.gutter(this.store.currentBreakpoint),
      right: Layout.gutter(this.store.currentBreakpoint),
      top: Layout.S8,
      bottom: Layout.S12 + (Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp)
    })
    .backgroundColor($r('app.color.bg_bar'))
    .border({ width: { top: 0.6 }, color: $r('app.color.line') })
  }

  @Builder
  batchCategorySheet() {
    Column({ space: Layout.S12 }) {
      Flex({ wrap: FlexWrap.Wrap, space: { main: LengthMetrics.vp(8), cross: LengthMetrics.vp(8) } }) {
        ForEach(this.store.categories, (cat: Category) => {
          Chip({
            label: cat.name,
            onTap: () => {
              this.runBatchCategory(cat.id);
            }
          })
        }, (cat: Category) => cat.id)
      }
      .width('100%')
    }
    .width('100%')
    .alignItems(HorizontalAlign.Start)
  }

  @Builder
  categoryManageSheet() {
    Column({ space: Layout.S16 }) {
      Row({ space: Layout.S8 }) {
        TextInput({ text: this.newCategoryName, placeholder: '新建分类名称（最多 8 字）' })
          .layoutWeight(1)
          .height(44)
          .fontSize(14)
          .fontColor($r('app.color.ink_primary'))
          .placeholderColor($r('app.color.ink_secondary'))
          .caretColor(this.store.palette.accent)
          .backgroundColor($r('app.color.bg_card'))
          .borderRadius(Layout.R_CONTROL)
          .border({ width: 1, color: $r('app.color.field_border') })
          .maxLength(8)
          .onChange((value: string) => {
            this.newCategoryName = value;
          })

        Button({ type: ButtonType.Normal, stateEffect: true }) {
          Text('创建')
            .fontSize(14)
            .fontWeight(FontWeight.Bold)
            .fontColor($r('app.color.on_accent'))
        }
        .height(44)
        .padding({ left: Layout.S16, right: Layout.S16 })
        .borderRadius(Layout.R_CONTROL)
        .backgroundColor(this.store.palette.strong)
        .onClick(() => {
          this.store.addCategory(this.newCategoryName, '').then((created) => {
            if (created) {
              this.category = created.id;
              this.newCategoryName = '';
              toast(this.getUIContext(), `已创建「${created.name}」`);
            } else {
              toast(this.getUIContext(), '先给分类起个名字');
            }
          }).catch(() => {});
        })
      }
      .width('100%')

      if (this.editingCategoryId !== '') {
        Row({ space: Layout.S8 }) {
          TextInput({ text: this.editingCategoryName, placeholder: '输入新分类名称' })
            .layoutWeight(1)
            .height(44)
            .fontSize(14)
            .fontColor($r('app.color.ink_primary'))
            .placeholderColor($r('app.color.ink_secondary'))
            .caretColor(this.store.palette.accent)
            .backgroundColor($r('app.color.bg_card'))
            .borderRadius(Layout.R_CONTROL)
            .border({ width: 1, color: $r('app.color.field_border') })
            .maxLength(8)
            .onChange((val: string) => {
              this.editingCategoryName = val;
            })
          Button({ type: ButtonType.Normal, stateEffect: true }) {
            Text('保存')
              .fontSize(14)
              .fontWeight(FontWeight.Medium)
              .fontColor($r('app.color.accent_text'))
          }
          .height(44)
          .padding({ left: Layout.S12, right: Layout.S12 })
          .borderRadius(Layout.R_CONTROL)
          .backgroundColor($r('app.color.accent_soft'))
          .onClick(() => {
            this.saveRenameCategory();
          })
        }
        .width('100%')
      }

      if (this.customCategories().length === 0) {
        Text('内置 8 个分类常驻显示；你在上方创建的自定义分类可在此重命名或删除。')
          .fontSize(13)
          .lineHeight(20)
          .fontColor($r('app.color.ink_secondary'))
          .width('100%')
      } else {
        List({ space: Layout.S8 }) {
          ForEach(this.customCategories(), (cat: Category) => {
            ListItem() {
              Row({ space: Layout.S8 }) {
                Text(cat.name)
                  .fontSize(15)
                  .fontWeight(FontWeight.Medium)
                  .fontColor($r('app.color.ink_primary'))
                  .layoutWeight(1)

                Button({ type: ButtonType.Normal, stateEffect: true }) {
                  Text('重命名')
                    .fontSize(13)
                    .fontColor($r('app.color.ink_primary'))
                }
                .height(44)
                .padding({ left: Layout.S12, right: Layout.S12 })
                .borderRadius(Layout.R_CONTROL)
                .backgroundColor($r('app.color.bg_track'))
                .onClick(() => {
                  this.editingCategoryId = cat.id;
                  this.editingCategoryName = cat.name;
                })

                Button({ type: ButtonType.Normal, stateEffect: true }) {
                  Text('删除')
                    .fontSize(13)
                    .fontColor($r('app.color.danger'))
                }
                .height(44)
                .padding({ left: Layout.S12, right: Layout.S12 })
                .borderRadius(Layout.R_CONTROL)
                .backgroundColor($r('app.color.bg_track'))
                .onClick(() => {
                  this.showCategorySheet = false;
                  this.pendingDeleteCategory = cat;
                })
              }
              .width('100%')
              .padding({ left: Layout.S16, right: Layout.S8, top: 4, bottom: 4 })
              .borderRadius(Layout.R_CONTROL)
              .backgroundColor($r('app.color.bg_card'))
              .alignItems(VerticalAlign.Center)
            }
          }, (cat: Category) => `${cat.id}_${cat.name}`)
        }
        .width('100%')
        .layoutWeight(1)
        .scrollBar(BarState.Off)
      }
    }
    .width('100%')
    .layoutWeight(1)
    .alignItems(HorizontalAlign.Start)
  }

  @Builder
  shareImportSheet() {
    Column({ space: Layout.S12 }) {
      TextArea({ text: this.shareCodeInput, placeholder: '粘贴包含 MCD1:... 的分享文案或口令' })
        .width('100%')
        .height(104)
        .fontSize(14)
        .fontColor($r('app.color.ink_primary'))
        .placeholderColor($r('app.color.ink_secondary'))
        .caretColor(this.store.palette.accent)
        .backgroundColor($r('app.color.bg_card'))
        .borderRadius(Layout.R_CONTROL)
        .border({ width: 1, color: $r('app.color.field_border') })
        .onChange((val: string) => {
          this.shareCodeInput = val;
        })

      Row({ space: Layout.S12 }) {
        PasteButton({ text: PasteDescription.PASTE, buttonType: ButtonType.Normal })
          .height(44)
          .borderRadius(Layout.R_CONTROL)
          .fontSize(14)
          .fontColor($r('app.color.ink_primary'))
          .backgroundColor($r('app.color.bg_card'))
          .padding({ left: Layout.S16, right: Layout.S16, top: 10, bottom: 10 })
          .onClick((_event: ClickEvent, result: PasteButtonOnClickResult) => {
            if (result === PasteButtonOnClickResult.SUCCESS) {
              try {
                const data = pasteboard.getSystemPasteboard().getDataSync();
                const txt: string = data.getPrimaryText() || '';
                if (txt) {
                  this.shareCodeInput = txt;
                }
              } catch (_e) {
                toast(this.getUIContext(), '剪贴板为空');
              }
            }
          })

        Column() {
          PrimaryButton({
            label: '立即导入',
            isEnabled: this.shareCodeInput.trim().length > 0,
            onTap: () => {
              this.importFromShareText(this.shareCodeInput);
            }
          })
        }
        .layoutWeight(1)
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
    }
    .width('100%')
    .alignItems(HorizontalAlign.Start)
  }

  private templateOf(id: string): EventTemplate {
    for (const template of EVENT_TEMPLATES) {
      if (template.id === id) {
        return template;
      }
    }
    return EVENT_TEMPLATES[0];
  }

  build() {
    Stack({ alignContent: Alignment.BottomEnd }) {
      Column() {
        this.topBar()
        if (!this.searching && (this.store.activeViews.length > 0 || this.calendarMode)) {
          this.chips()
        }

        if (this.calendarMode && !this.searching && !this.store.homeBatchMode) {
          Scroll() {
            Column({ space: Layout.S12 }) {
              EventCalendarGrid({
                events: this.calendarEvents(),
                onOpenEvent: (view: EventView) => {
                  this.openDetail(view);
                },
                onCreateOnDate: (isoDate: string) => {
                  this.openEdit(null, '', isoDate);
                }
              })
            }
            .width('100%')
            .padding({
              left: Layout.gutter(this.store.currentBreakpoint),
              right: Layout.gutter(this.store.currentBreakpoint),
              top: 4,
              bottom: 96 + Layout.tabBarInset(this.store.currentBreakpoint)
            })
          }
          .width('100%')
          .layoutWeight(1)
          .align(Alignment.Top)
          .edgeEffect(EdgeEffect.Spring)
          .scrollBar(BarState.Off)
        } else {
        List({ space: Layout.S12, scroller: this.scroller }) {
          if (this.store.activeViews.length === 0 && !this.searching) {
            ListItem() {
              this.emptyState()
            }
          } else if (this.filtered().length === 0) {
            ListItem() {
              if (this.searching) {
                this.noResult($r('sys.symbol.magnifyingglass'), `没有找到“${this.query.trim()}”`, '支持匹配标题、备注、日期与分类名', '')
              } else {
                this.noResult($r('sys.symbol.hourglass'), '这个分类还没有日子', '', '新建一个')
              }
            }
          } else {
            if (this.arrange && !this.store.homeBatchMode) {
              ListItem() {
                Row({ space: 8 }) {
                  Text('长按并拖动行可调整顺序')
                    .fontSize(13)
                    .fontColor($r('app.color.ink_secondary'))
                  Blank()
                  Button({ type: ButtonType.Normal, stateEffect: true }) {
                    Text('完成')
                      .fontSize(13)
                      .fontWeight(FontWeight.Medium)
                      .fontColor($r('app.color.accent_text'))
                  }
                  .height(44)
                  .padding({ left: Layout.S16, right: Layout.S16 })
                  .backgroundColor($r('app.color.accent_soft'))
                  .borderRadius(22)
                  .onClick(() => {
                    this.arrange = false;
                  })
                }
                .width('100%')
                .padding({ left: 4, right: 4 })
              }
            }
            if (!this.searching && !this.store.homeBatchMode && this.pinnedOf(this.filtered()).length > 0) {
              ListItem() {
                this.heroSection(this.pinnedOf(this.filtered()))
              }
            }
            if (this.rowsOf(this.filtered()).length > 0 && this.searching) {
              ListItem() {
                Text(`搜索结果 · ${this.rowsOf(this.filtered()).length}`)
                  .fontSize(13)
                  .fontWeight(FontWeight.Medium)
                  .fontColor($r('app.color.ink_secondary'))
                  .padding({ left: 4, top: 8, bottom: 4 })
                  .width('100%')
              }
            }
            ForEach(this.rowsOf(this.filtered()), (view: EventView, index: number) => {
              ListItem() {
                if (this.store.homeBatchMode) {
                  EventRow({
                    view: view,
                    categoryId: view.event.categoryId,
                    selectable: true,
                    selected: this.isSelected(view.event.id),
                    onOpen: () => {
                      this.toggleSelect(view.event.id);
                    }
                  })
                } else if (this.arrange) {
                  EventRow({
                    view: view,
                    categoryId: view.event.categoryId,
                    highlight: this.highlightId === view.event.id,
                    onOpen: () => {}
                  })
                } else {
                  EventRow({
                    view: view,
                    categoryId: view.event.categoryId,
                    highlight: this.highlightId === view.event.id,
                    onOpen: () => {
                      this.openDetail(view);
                    }
                  })
                    .bindContextMenu(this.eventMenu(view), menuResponseType(), menuStyle())
                }
              }
              .borderRadius(Layout.R_CARD)
              .opacity(this.dragId !== '' && this.dragId === view.event.id ? 0.5 : 1)
              .shadow(this.dragFrom >= 0 && this.dragTo === index && this.dragFrom !== index
                ? this.dragGlow()
                : { radius: 0, color: '#00000000', offsetX: 0, offsetY: 0 })
              .swipeAction(this.store.homeBatchMode ? undefined : this.swipeActionOf(view))
            }, (view: EventView) =>
              `${view.event.id}_${view.days}_${view.event.pinned}_${view.event.updatedAt}_` +
              `${this.highlightId === view.event.id}_${this.store.homeBatchMode}_${this.isSelected(view.event.id)}`)
          }
        }
        .width('100%')
        .layoutWeight(1)
        .padding({
          left: Layout.gutter(this.store.currentBreakpoint),
          right: Layout.gutter(this.store.currentBreakpoint),
          top: 4,
          bottom: this.store.homeBatchMode ? 24 : 96 + Layout.tabBarInset(this.store.currentBreakpoint)
        })
        .edgeEffect(EdgeEffect.Spring)
        .scrollBar(BarState.Off)
        .onDidScroll((_offset: number, y: number) => {
          const offset: number = this.scroller.currentOffset().yOffset;
          const next: boolean = y > 1 && offset > 40 ? false : (y < -1 || offset < 40 ? true : this.fabVisible);
          if (next !== this.fabVisible) {
            this.fabVisible = next;
          }
        })
        .onItemDragStart((_event: ItemDragInfo, itemIndex: number) => {
          const row: number = this.dragRowOf(itemIndex);
          this.dragFrom = row;
          this.dragTo = row;
          this.dragId = row >= 0 ? this.rowsOf(this.filtered())[row].event.id : '';
        })
        .onItemDragEnter((_event: ItemDragInfo) => {
          if (this.dragFrom >= 0) {
            this.dragTo = this.dragFrom;
          }
        })
        .onItemDragMove((_event: ItemDragInfo, _itemIndex: number, insertIndex: number) => {
          if (this.dragFrom >= 0) {
            this.dragTo = this.dropRowOf(insertIndex);
          }
        })
        .onItemDragLeave((_event: ItemDragInfo, _itemIndex: number) => {
          this.dragTo = -1;
        })
        .onItemDrop((_event: ItemDragInfo, _itemIndex: number, insertIndex: number, isSuccess: boolean) => {
          const from: number = this.dragFrom;
          const valid: boolean = from >= 0 && insertIndex >= this.dragOffset() && (isSuccess || this.dragTo >= 0);
          const to: number = this.dropRowOf(insertIndex);
          this.resetDrag();
          if (valid) {
            this.moveRow(from, to);
          }
        })
        }

        if (this.store.homeBatchMode) {
          this.batchBar()
        }
      }
      .width('100%')
      .height('100%')

      if (this.fabVisible && !this.searching && !this.store.homeBatchMode) {
        Button({ type: ButtonType.Normal }) {
          SymbolGlyph($r('sys.symbol.plus'))
            .fontSize(28)
            .fontColor([$r('app.color.on_accent')])
        }
        .width(56)
        .height(56)
        .borderRadius(Layout.R_CARD)
        .backgroundColor(this.store.palette.strong)
        .shadow({ radius: 18, color: '#1F000000', offsetX: 0, offsetY: 8 })
        .margin({ right: 16, bottom: 16 + Layout.tabBarInset(this.store.currentBreakpoint) })
        .accessibilityText('新建日子')
        .transition(TransitionEffect.OPACITY.combine(TransitionEffect.translate({ y: 60 }))
          .animation({ duration: 220, curve: Curve.EaseOut }))
        .onClick(() => {
          this.openEdit(null);
        })
      }

      BottomSheet({
        show: this.showCategorySheet,
        title: '管理分类',
        panelHeight: 420,
        bottomInset: Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp,
        floating: Layout.useSidebar(this.store.currentBreakpoint),
        maxWidth: 480,
        onClose: () => {
          this.showCategorySheet = false;
          this.editingCategoryId = '';
        }
      }) {
        this.categoryManageSheet()
      }

      BottomSheet({
        show: this.showBatchCategory,
        title: '移入分类',
        panelHeight: 280,
        bottomInset: Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp,
        floating: Layout.useSidebar(this.store.currentBreakpoint),
        maxWidth: 480,
        onClose: () => {
          this.showBatchCategory = false;
        }
      }) {
        this.batchCategorySheet()
      }

      BottomSheet({
        show: this.showShareImport,
        title: '口令导入',
        panelHeight: 280,
        bottomInset: Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp,
        floating: Layout.useSidebar(this.store.currentBreakpoint),
        maxWidth: 480,
        onClose: () => {
          this.showShareImport = false;
        }
      }) {
        this.shareImportSheet()
      }

      ConfirmOverlay({
        show: this.pendingDeleteEvent !== null || this.pendingBatchDeleteCount > 0 || this.pendingDeleteCategory !== null,
        title: this.confirmTitle(),
        message: this.confirmMessage(),
        confirmText: '删除',
        danger: true,
        onConfirm: () => {
          this.executeConfirmDelete();
        },
        onCancel: () => {
          this.cancelConfirmDelete();
        }
      })
    }
    .width('100%')
    .height('100%')
  }
}
