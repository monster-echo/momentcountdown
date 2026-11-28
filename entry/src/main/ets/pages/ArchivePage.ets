import { EventRouteParams, EventView } from '../common/Types';
import { Layout } from '../common/Layout';
import { AppStore } from '../data/AppStore';
import { BackButton, confirmDialog, toast } from '../components/Ui';
import { EventRow, menuResponseType, menuStyle } from '../components/EventCards';

/** 归档的日子（P10）：不占首页，但数据都在；一键取消归档或彻底删除。 */
@ComponentV2
export struct ArchivePage {
  @Local store: AppStore = AppStore.getInstance();
  private pathStack: NavPathStack | null = null;

  /** 自己所在的导航栈：从首页或「我的」进来都能正确返回。 */
  private stack(): NavPathStack {
    return this.pathStack ?? this.store.homeStack;
  }

  private openDetail(view: EventView): void {
    const params: EventRouteParams = { eventId: view.event.id, action: '' };
    this.store.meStack.pushPath({ name: 'detail', param: params });
  }

  private confirmDelete(view: EventView): void {
    confirmDialog(this.getUIContext(), '删除这个日子', `「${view.event.title}」及其提醒会一起删除，且无法恢复。`, '删除', true,
      () => {
        this.store.deleteEvent(view.event.id).then(() => {
          toast(this.getUIContext(), '已删除');
        }).catch(() => {});
      });
  }

  @Builder
  eventMenu(view: EventView) {
    Menu() {
      MenuItem({ content: '取消归档' })
        .onClick(() => {
          this.store.setArchived(view.event.id, false).then(() => {
            toast(this.getUIContext(), '已放回首页');
          }).catch(() => {});
        })
      MenuItem({ content: '删除' })
        .contentFontColor($r('app.color.danger'))
        .onClick(() => {
          this.confirmDelete(view);
        })
    }
  }

  build() {
    NavDestination() {
      Column() {
        Row({ space: 8 }) {
          BackButton({ onTap: () => this.stack().pop() })
          Blank()
          Text(`归档的日子 · ${this.store.archivedViews.length}`)
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor($r('app.color.ink_primary'))
            .maxLines(1)
          Blank()
          Column().width(44).height(44)
        }
        .width('100%')
        .constraintSize({ maxWidth: Layout.readingMax(this.store.currentBreakpoint) + 32 })
        .padding({ left: 12, right: 8, top: 8, bottom: 8 })

        if (this.store.archivedViews.length === 0) {
          Column({ space: 12 }) {
            Text('🗄️')
              .fontSize(64)
            Text('没有归档的日子')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor($r('app.color.ink_primary'))
            Text('首页长按卡片 → 归档，暂时不看了的日子可以收在这里')
              .fontSize(13)
              .fontColor($r('app.color.ink_secondary'))
              .textAlign(TextAlign.Center)
              .width('100%')
          }
          .width('100%')
          .layoutWeight(1)
          .justifyContent(FlexAlign.Center)
          .padding({ left: 32, right: 32 })
        } else {
          List({ space: 12 }) {
            ForEach(this.store.archivedViews, (view: EventView) => {
              ListItem() {
                EventRow({
                  view: view,
                  categoryId: view.event.categoryId,
                  onOpen: () => {
                    this.openDetail(view);
                  }
                })
                  .bindContextMenu(this.eventMenu(view), menuResponseType(), menuStyle())
              }
            }, (view: EventView) => `${view.event.id}_${view.days}`)
            ListItem() {
              Text('长按卡片可取消归档或删除')
                .fontSize(12)
                .fontColor($r('app.color.ink_secondary'))
                .width('100%')
                .textAlign(TextAlign.Center)
                .padding({ top: 12, bottom: 24 })
            }
          }
          .width('100%')
          .layoutWeight(1)
          .padding({
            left: Layout.gutter(this.store.currentBreakpoint),
            right: Layout.gutter(this.store.currentBreakpoint),
            top: 4
          })
          .edgeEffect(EdgeEffect.Spring)
          .scrollBar(BarState.Off)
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
    .backgroundColor($r('app.color.bg_primary'))
  }
}
