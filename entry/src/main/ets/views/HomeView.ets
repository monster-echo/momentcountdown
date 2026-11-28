import { AppStore } from '../data/AppStore';
import { Category, EditRouteParams, EventRouteParams, EventView } from '../common/Types';
import { LengthMetrics } from '@kit.ArkUI';
import { Layout } from '../common/Layout';
import { EventRow, HeroCard, defaultView, menuResponseType, menuStyle } from '../components/EventCards';
import { CoverSurface } from '../components/CoverSurface';
import { COVER_INK_DARK, coverInk } from '../components/CoverPainter';
import { BottomSheet, Chip, GhostButton, IconCircleButton, PrimaryButton, confirmDialog, toast } from '../components/Ui';
import { EventTemplate, EVENT_TEMPLATES, ONBOARDING_TEMPLATE_IDS } from '../model/Templates';

type SortMode = 'smart' | 'created';

/**
 * 首页（倒数 Tab）：顶栏 + 分类条 + 置顶大卡 + 列表 + 悬浮新建按钮。
 * 作为 Navigation 的导航页放在 Index 里，详情 / 编辑通过 homeStack 推入。
 */
@ComponentV2
export struct HomeView {
  @Local store: AppStore = AppStore.getInstance();
  @Local category: string = 'all';
  @Local query: string = '';
  @Local searching: boolean = false;
  @Local fabVisible: boolean = true;
  @Local sortMode: SortMode = 'smart';
  @Local heroIndex: number = 0;
  @Local highlightId: string = '';
  @Local showNewCategory: boolean = false;
  @Local newCategoryName: string = '';
  private scroller: Scroller = new Scroller();
  @Local appeared: boolean = false;

  aboutToAppear(): void {
    setTimeout(() => {
      this.appeared = true;
    }, 40);
  }

  /** 模板卡的标题墨色跟着封面明暗走（CoverInk）。 */
  private templateInk(coverId: string): ResourceColor {
    return coverInk(coverId) === COVER_INK_DARK ? '#3A2A1E' : '#FFFFFF';
  }

  @Monitor('store.searchFocusTick')
  onSearchTick(): void {
    this.searching = true;
    setTimeout(() => {
      this.getUIContext().getFocusController().requestFocus('homeSearch');
    }, 60);
  }

  /** 保存后：高亮那一张卡片并滚到可见位置。 */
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

  /** 当前筛选下可见的日子（已排序：置顶在前、由近到远）。 */
  private filtered(): EventView[] {
    const keyword: string = this.query.trim().toLowerCase();
    const source: EventView[] = this.store.activeViews;
    const out: EventView[] = [];
    for (const view of source) {
      if (this.category !== 'all' && view.event.categoryId !== this.category) {
        continue;
      }
      if (keyword && view.event.title.toLowerCase().indexOf(keyword) < 0) {
        continue;
      }
      out.push(view);
    }
    if (this.sortMode === 'created') {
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

  /** 列表里逐行展示的日子：置顶的已经在大卡片里，搜索时全部按行展示方便定位。 */
  private rowsOf(list: EventView[]): EventView[] {
    if (this.searching) {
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

  /** 某个日子在列表里的下标（置顶大卡片 + 说明各占一项），用来把它滚到可见。 */
  private indexOfRow(id: string): number {
    const list: EventView[] = this.filtered();
    const pinned: EventView[] = this.pinnedOf(list);
    let offset: number = !this.searching && pinned.length > 0 ? 1 : 0;
    const rows: EventView[] = this.rowsOf(list);
    for (let i: number = 0; i < rows.length; i++) {
      if (rows[i].event.id === id) {
        return offset + i;
      }
    }
    // 搜索时置顶的日子只在搜索结果里；非搜索时它在第一项（大卡片）里
    return !this.searching && this.pinnedOf(list).some((view: EventView) => view.event.id === id) ? 0 : -1;
  }

  private openDetail(view: EventView, action: string = ''): void {
    const params: EventRouteParams = { eventId: view.event.id, action: action };
    this.store.homeStack.pushPath({ name: 'detail', param: params });
  }

  private openEdit(view: EventView | null, templateId: string = ''): void {
    const params: EditRouteParams = {
      eventId: view ? view.event.id : '',
      templateId: templateId
    };
    this.store.homeStack.pushPath({ name: 'edit', param: params });
  }

  private togglePin(view: EventView): void {
    this.store.togglePin(view.event.id).catch(() => {});
  }

  private confirmDelete(view: EventView): void {
    confirmDialog(this.getUIContext(), '删除这个日子', `「${view.event.title}」及其提醒会一起删除，且无法恢复。`, '删除', true,
      () => {
        this.store.deleteEvent(view.event.id).catch(() => {});
        toast(this.getUIContext(), '已删除');
      });
  }

  // ------------------------------------------------------------------ 各区块

  @Builder
  topBar() {
    Row({ space: 4 }) {
      if (this.searching) {
        TextInput({ text: this.query, placeholder: '搜索日子' })
          .id('homeSearch')
          .layoutWeight(1)
          .height(40)
          .fontSize(15)
          .fontColor($r('app.color.ink_primary'))
          .placeholderColor($r('app.color.ink_secondary'))
          .placeholderFont({ size: 15 })
          .backgroundColor($r('app.color.bg_card'))
          .borderRadius(99)
          .padding({ left: 16, right: 16 })
          .enterKeyType(EnterKeyType.Search)
          .onChange((value: string) => {
            this.query = value;
          })
        Text('取消')
          .fontSize(14)
          .fontWeight(FontWeight.Medium)
          .fontColor($r('app.color.accent_text'))
          .padding({ left: 12, right: 8, top: 12, bottom: 12 })
          .onClick(() => {
            this.searching = false;
            this.query = '';
          })
      } else {
        Text('时光倒数')
          .fontSize(28)
          .fontWeight(FontWeight.Bold)
          .fontColor($r('app.color.ink_primary'))
          .layoutWeight(1)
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
        IconCircleButton({
          symbol: $r('sys.symbol.ellipsis_circle'),
          iconSize: 20,
          a11y: '更多操作',
          onTap: () => {
          }
        })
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
      MenuItemGroup({ header: '排序' }) {
        MenuItem({ content: this.sortMode === 'smart' ? '✓ 日期由近到远' : '日期由近到远' })
          .onClick(() => {
            this.sortMode = 'smart';
          })
        MenuItem({ content: this.sortMode === 'created' ? '✓ 创建时间' : '创建时间' })
          .onClick(() => {
            this.sortMode = 'created';
          })
      }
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
          Chip({
            label: category.name,
            selected: this.category === category.id,
            onTap: () => {
              this.category = this.category === category.id ? 'all' : category.id;
            }
          })
        }, (category: Category) => `${category.id}_${this.category === category.id}`)
        Button({ type: ButtonType.Circle, stateEffect: true }) {
          SymbolGlyph($r('sys.symbol.plus'))
            .fontSize(16)
            .fontColor([$r('app.color.ink_secondary')])
        }
        .width(36)
        .height(36)
        .backgroundColor($r('app.color.bg_card'))
        .border({ width: 1, color: $r('app.color.chip_border') })
        .accessibilityText('新建分类')
        .onClick(() => {
          this.showNewCategory = true;
        })
      }
      .padding({ left: Layout.gutter(this.store.currentBreakpoint), right: 16 })
    }
    .width('100%')
    .scrollable(ScrollDirection.Horizontal)
    .scrollBar(BarState.Off)
    .edgeEffect(EdgeEffect.Spring)
    .align(Alignment.Start)
    .padding({ top: 4, bottom: 12 })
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
        // 只有一个置顶时不需要指示点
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
      MenuItem({ content: '分享海报' })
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
            toast(this.getUIContext(), '已归档，可在「我的 → 归档的日子」找回');
          }).catch(() => {});
        })
      MenuItem({ content: '删除' })
        .contentFontColor($r('app.color.danger'))
        .onClick(() => {
          this.confirmDelete(view);
        })
    }
  }

  /** 左滑露出：置顶 / 删除。 */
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
      .backgroundColor(this.store.dark ? '#33D93036' : '#14D93036')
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

  /** 空状态模板卡 */
  @Builder
  templateTile(template: EventTemplate, index: number) {
    Stack({ alignContent: Alignment.BottomStart }) {
      CoverSurface({ coverId: template.coverId, legible: true })
      Text(template.title)
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor(this.templateInk(template.coverId))
        .maxLines(1)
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

  /** 「这个分类还没有日子」/「没有找到」 */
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
  newCategorySheet() {
    Column({ space: 16 }) {
      TextInput({ text: this.newCategoryName, placeholder: '分类名，最多 8 个字' })
        .height(44)
        .fontSize(15)
        .fontColor($r('app.color.ink_primary'))
        .placeholderColor($r('app.color.ink_secondary'))
        .backgroundColor($r('app.color.bg_card'))
        .borderRadius(12)
        .maxLength(8)
        .onChange((value: string) => {
          this.newCategoryName = value;
        })
      PrimaryButton({
        label: '创建',
        onTap: () => {
          this.store.addCategory(this.newCategoryName, '').then((category) => {
            if (category) {
              this.category = category.id;
              this.newCategoryName = '';
              this.showNewCategory = false;
            } else {
              toast(this.getUIContext(), '先给分类起个名字');
            }
          }).catch(() => {});
        }
      })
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
        if (!this.searching && this.store.activeViews.length > 0) {
          this.chips()
        }

        List({ space: Layout.S12, scroller: this.scroller }) {
          if (this.store.activeViews.length === 0 && !this.searching) {
            ListItem() {
              this.emptyState()
            }
          } else if (this.filtered().length === 0) {
            ListItem() {
              if (this.searching) {
                this.noResult($r('sys.symbol.magnifyingglass'), `没有找到“${this.query.trim()}”`, '换个关键词试试', '')
              } else {
                this.noResult($r('sys.symbol.hourglass'), '这个分类还没有日子', '', '新建一个')
              }
            }
          } else {
            if (!this.searching && this.pinnedOf(this.filtered()).length > 0) {
              ListItem() {
                this.heroSection(this.pinnedOf(this.filtered()))
              }
            }
            if (this.rowsOf(this.filtered()).length > 0 && this.searching) {
              ListItem() {
                Text('搜索结果')
                  .fontSize(13)
                  .fontWeight(FontWeight.Medium)
                  .fontColor($r('app.color.ink_secondary'))
                  .padding({ left: 4, top: 8, bottom: 4 })
                  .width('100%')
              }
            }
            ForEach(this.rowsOf(this.filtered()), (view: EventView) => {
              ListItem() {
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
              .swipeAction(this.swipeActionOf(view))
            }, (view: EventView) => `${view.event.id}_${view.days}_${view.event.pinned}_${view.event.updatedAt}_${this.highlightId === view.event.id}`)
          }
        }
        .width('100%')
        .layoutWeight(1)
        .padding({
          left: Layout.gutter(this.store.currentBreakpoint),
          right: Layout.gutter(this.store.currentBreakpoint),
          top: 4,
          bottom: 96 + Layout.tabBarInset(this.store.currentBreakpoint)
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
      }
      .width('100%')
      .height('100%')

      if (this.fabVisible && !this.searching) {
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

      // 面板挂在视图根 Stack 上：系统 bindSheet 在 lg 分栏时会被挤进左侧列表栏
      BottomSheet({
        show: this.showNewCategory,
        title: '新建分类',
        panelHeight: 260,
        bottomInset: this.store.safeBottomVp,
        floating: Layout.useSidebar(this.store.currentBreakpoint),
        onClose: () => {
          this.showNewCategory = false;
        }
      }) {
        this.newCategorySheet()
      }
    }
    .width('100%')
    .height('100%')
  }
}
