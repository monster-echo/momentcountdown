import { LengthMetrics } from '@kit.ArkUI';
import { common } from '@kit.AbilityKit';
import { AppConstants } from '../common/Constants';
import { Layout } from '../common/Layout';
import { Category, EventRepeat, EventView } from '../common/Types';
import { AppStore } from '../data/AppStore';
import { EventForm } from '../data/EventForm';
import {
  BottomSheet, ChevronHint, Chip, ConfirmOverlay, FieldRow, GhostButton, GroupCard, IconCircleButton,
  PermissionExplain, PrimaryButton, ProBadge, RowDivider, Segmented, toast
} from '../components/Ui';
import { EventCover, EventText } from '../components/EventCards';
import { CoverSurface } from '../components/CoverSurface';
import { baseCovers, coverById, CoverSpec, illustrationCovers, PHOTO_COVER } from '../model/Covers';
import { EventTemplate, findTemplate, resolveTemplate, templateGroups, templatesOfGroup } from '../model/Templates';
import { parseDate, todayLocal } from '../model/DateCalc';
import { ReminderService } from '../services/ReminderService';
import { MediaService } from '../services/MediaService';

const REPEAT_OPTIONS: string[] = ['不重复', '每周', '每月', '每年'];
const REPEAT_VALUES: EventRepeat[] = ['none', 'weekly', 'monthly', 'yearly'];

/**
 * 新建 / 编辑日子（P2）：顶部实时预览卡 + 单页表单 + 底部固定「保存」。
 * 封面选择器（P3）是挂在页面上的半屏 Sheet；Pro 拦截只在「保存」那一刻发生。
 */
@ComponentV2
export struct EventEditPage {
  @Param eventId: string = '';
  @Param templateId: string = '';
  @Param initialDate: string = '';
  @Local store: AppStore = AppStore.getInstance();
  @Local form: EventForm = new EventForm();
  @Local dirty: boolean = false;
  @Local busy: boolean = false;
  @Local showCover: boolean = false;
  @Local coverTab: number = 0;
  @Local coverGridWidth: number = 0;
  @Local showProSheet: boolean = false;
  @Local proSheetText: string = '';
  @Local showPermission: boolean = false;
  @Local showTimeSheet: boolean = false;
  @Local pickerInitial: Date = new Date(2000, 0, 1, 9, 0);
  @Local pickedHour: number = 9;
  @Local pickedMinute: number = 0;
  /** '' | 'discard' | 'delete' */
  @Local confirmKind: string = '';
  private pathStack: NavPathStack | null = null;
  @Local templateGroup: string = '';

  /** 自己所在的导航栈：从首页或「我的」进来都能正确返回。 */
  private stack(): NavPathStack {
    return this.pathStack ?? this.store.homeStack;
  }

  aboutToAppear(): void {
    const existing = this.eventId ? this.store.eventById(this.eventId) : null;
    if (existing) {
      this.form = EventForm.fromEvent(existing);
    } else {
      this.form = EventForm.fresh(this.store.settings);
      if (this.templateId) {
        this.applyTemplate(this.templateId);
      } else if (this.initialDate && /^\d{4}-\d{2}-\d{2}$/.test(this.initialDate)) {
        const picked = parseDate(this.initialDate);
        this.form.applySolarDate(picked.year, picked.month, picked.day);
      }
    }
    const groups: string[] = templateGroups();
    this.templateGroup = groups.length > 0 ? groups[0] : '';
  }

  private applyTemplate(id: string): void {
    const template: EventTemplate | null = findTemplate(id);
    if (!template) {
      return;
    }
    const draft = resolveTemplate(template, todayLocal());
    this.form.title = draft.title;
    this.form.categoryId = draft.categoryId;
    this.form.coverId = draft.coverId;
    this.form.direction = draft.direction;
    this.form.repeat = draft.repeat;
    this.form.targetDate = draft.targetDate;
    this.form.isLunar = draft.isLunar;
    this.form.lunarYear = draft.lunarYear;
    this.form.lunarMonth = draft.lunarMonth;
    this.form.lunarDay = draft.lunarDay;
    this.form.isLeapMonth = draft.isLeapMonth;
    this.dirty = true;
  }

  /** 返回 true 表示已经拦截（有未保存改动，先弹页内确认层）。 */
  private handleBack(): boolean {
    if (!this.dirty) {
      return false;
    }
    this.confirmKind = 'discard';
    return true;
  }

  private pickDate(): void {
    const current = parseDate(this.form.targetDate);
    const options: DatePickerDialogOptions = {
      selected: new Date(current.year, current.month - 1, current.day),
      start: new Date(1901, 0, 1),
      end: new Date(2099, 11, 31),
      lunar: this.form.isLunar,
      onDateAccept: (value: Date) => {
        this.form.applySolarDate(value.getFullYear(), value.getMonth() + 1, value.getDate());
        this.dirty = true;
      }
    };
    DatePickerDialog.show(options);
  }

  private pickEndDate(): void {
    const startSolar = parseDate(this.form.targetDate);
    const currentEnd = parseDate(this.form.endDate || this.form.targetDate);
    const options: DatePickerDialogOptions = {
      selected: new Date(currentEnd.year, currentEnd.month - 1, currentEnd.day),
      start: new Date(startSolar.year, startSolar.month - 1, startSolar.day),
      end: new Date(2099, 11, 31),
      lunar: false,
      onDateAccept: (value: Date) => {
        this.form.applyEndDate(value.getFullYear(), value.getMonth() + 1, value.getDate());
        this.dirty = true;
      }
    };
    DatePickerDialog.show(options);
  }

  private pickTime(): void {
    const parts: string[] = this.form.remindTime.split(':');
    const hour: number = Number(parts[0]) || 9;
    const minute: number = Number(parts[1]) || 0;
    this.pickedHour = hour;
    this.pickedMinute = minute;
    this.pickerInitial = new Date(2000, 0, 1, hour, minute);
    this.showTimeSheet = true;
  }

  private confirmRemindTime(): void {
    this.form.remindTime = `${this.pickedHour < 10 ? '0' : ''}${this.pickedHour}:${this.pickedMinute < 10 ? '0' : ''}${this.pickedMinute}`;
    this.dirty = true;
    this.showTimeSheet = false;
  }

  /** 倒数日 + 不重复 + 目标日早于今天 → 提示改成正数日。 */
  private isPast(): boolean {
    if (this.form.direction !== 'down' || this.form.repeat !== 'none') {
      return false;
    }
    const target = parseDate(this.form.targetDate);
    const today = new Date();
    return new Date(target.year, target.month - 1, target.day).getTime()
      < new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  }

  /** 开启任何一个提醒档位前，先确认系统通知权限。 */
  private toggleRemind(day: number): void {
    const enabling: boolean = this.form.remindDays.indexOf(day) < 0;
    this.form.toggleRemind(day);
    this.dirty = true;
    if (enabling) {
      ReminderService.isNotificationEnabled().then((enabled: boolean) => {
        if (!enabled) {
          this.showPermission = true;
        }
      }).catch(() => {});
    }
  }

  private requestNotification(): void {
    this.showPermission = false;
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    ReminderService.requestEnable(ctx).then((enabled: boolean) => {
      if (!enabled) {
        toast(this.getUIContext(), '通知未开启，到时不会有提醒');
      }
    }).catch(() => {});
  }

  private pickCover(cover: CoverSpec): void {
    this.form.coverId = cover.id;
    this.dirty = true;
  }

  private pickPhoto(): void {
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    this.busy = true;
    MediaService.pickPhotoCover(ctx, this.form.id).then((path: string) => {
      this.busy = false;
      if (path) {
        this.form.customBgPath = path;
        this.form.coverId = PHOTO_COVER.id;
        this.dirty = true;
      }
    }).catch(() => {
      this.busy = false;
    });
  }

  private repeatIndex(): number {
    return REPEAT_VALUES.indexOf(this.form.repeat);
  }

  private coverLabel(): string {
    if (this.form.coverId === PHOTO_COVER.id) {
      return '相册 · 我的照片';
    }
    const cover: CoverSpec = coverById(this.form.coverId);
    return `${cover.kind === 'base' ? '基础' : '插画'} · ${cover.name}`;
  }

  private save(): void {
    if (!this.form.title.trim()) {
      toast(this.getUIContext(), '给这个日子起个名字吧');
      return;
    }
    if (this.form.needsPro() && !this.store.isPro) {
      this.proSheetText = '你选的封面属于 Pro，解锁后即可保存使用。';
      this.showProSheet = false;
      this.showCover = false;
      setTimeout(() => {
        this.showProSheet = true;
      }, 60);
      return;
    }
    this.busy = true;
    const isNew: boolean = !this.form.editing;
    this.store.saveEvent(this.form.toEvent(), isNew).then(() => {
      this.busy = false;
      this.dirty = false;
      this.stack().pop();
      if (isNew) {
        this.store.requestFirstSaveGuide();
      }
      toast(this.getUIContext(), '已保存');
    }).catch(() => {
      this.busy = false;
      toast(this.getUIContext(), '保存失败，请重试');
    });
  }

  private confirmDelete(): void {
    this.confirmKind = 'delete';
  }

  private executeConfirm(): void {
    const kind: string = this.confirmKind;
    this.confirmKind = '';
    if (kind === 'discard') {
      this.dirty = false;
      this.stack().pop();
    } else if (kind === 'delete') {
      this.dirty = false;
      this.store.deleteEvent(this.form.id).then(() => {
        this.stack().pop();
        toast(this.getUIContext(), '已删除');
      }).catch(() => {});
    }
  }

  // ------------------------------------------------------------------ 各区块

  @Builder
  header() {
    Row() {
      IconCircleButton({
        symbol: $r('sys.symbol.xmark'),
        iconSize: 18,
        a11y: '关闭',
        onTap: () => {
          if (!this.handleBack()) {
            this.stack().pop();
          }
        }
      })
      Blank()
      Text(this.form.editing ? '编辑日子' : '新建日子')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor($r('app.color.ink_primary'))
        .maxLines(1)
      Blank()
      if (this.form.editing) {
        Text('删除')
          .fontSize(14)
          .fontColor($r('app.color.danger'))
          .height(44)
          .padding({ left: 16, right: 16 })
          .accessibilityText('删除这个日子')
          .onClick(() => {
            this.confirmDelete();
          })
      } else {
        Column().width(44).height(44)
      }
    }
    .width('100%')
    .constraintSize({ maxWidth: Layout.readingMax(this.store.currentBreakpoint) + 32 })
    .padding({ left: 12, right: 8, top: 8, bottom: 8 })
    .alignItems(VerticalAlign.Center)
  }

  @Builder
  permissionSheet() {
    PermissionExplain({
      symbol: $r('sys.symbol.bell'),
      title: '开启通知提醒',
      reason: '提醒通过系统通知发送。开启后，日子到了或临近时才会在设定的时间弹出提醒。',
      scope: '提醒完全由系统在本机触发，不经过任何服务器',
      confirmText: '去开启',
      onConfirm: () => {
        this.requestNotification();
      },
      onCancel: () => {
        this.showPermission = false;
      }
    })
  }

  /** 顶部实时预览：随下面任何一项修改即时刷新。 */
  @Builder
  previewCard(view: EventView) {
    Stack({ alignContent: Alignment.TopStart }) {
      EventCover({ view: view, legible: true })
      Column({ space: 4 }) {
        Text(`${this.form.title.trim() || '给这个日子起个名字'}${this.form.direction === 'up' ? ' · 已经' : ''}`)
          .fontSize(17)
          .fontWeight(FontWeight.Bold)
          .fontColor(EventText.inkOf(view))
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .width('100%')
        Row({ space: 4 }) {
          Text(view.state === 'today' ? '今天' : `${view.days}`)
            .fontSize(52)
            .fontWeight(900)
            .fontColor(EventText.inkOf(view))
            .maxLines(1)
            .minFontSize(34)
            .maxFontSize(52)
          Text(view.state === 'today' ? '' : view.unitText)
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .fontColor(EventText.inkOf(view))
            .margin({ bottom: 8 })
        }
        .alignItems(VerticalAlign.Bottom)
        Text(this.form.dateLabel())
          .fontSize(12)
          .fontColor(EventText.inkOf(view))
          .maxLines(2)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .width('100%')
      }
      .width('100%')
      .height('100%')
      .padding(16)
      .alignItems(HorizontalAlign.Start)
      .justifyContent(FlexAlign.SpaceBetween)
    }
    .width('100%')
    .height(170)
    .borderRadius(20)
    .clip(true)
  }

  /** 新建时的模板选择条：按分组切换，点一下整套预填。 */
  @Builder
  templateStrip() {
    Column({ space: 8 }) {
      Scroll() {
        Row({ space: 4 }) {
          ForEach(templateGroups(), (group: string) => {
            Text(group)
              .fontSize(13)
              .fontWeight(this.templateGroup === group ? FontWeight.Medium : FontWeight.Regular)
              .fontColor(this.templateGroup === group ? this.store.palette.text : $r('app.color.ink_secondary'))
              .height(44)
              .padding({ left: 12, right: 12 })
              .borderRadius(99)
              .backgroundColor(this.templateGroup === group ? $r('app.color.accent_soft') : Color.Transparent)
              .textAlign(TextAlign.Center)
              .onClick(() => {
                this.templateGroup = group;
              })
          }, (group: string) => `${group}_${this.templateGroup === group}`)
        }
      }
      .scrollable(ScrollDirection.Horizontal)
      .scrollBar(BarState.Off)
      .edgeEffect(EdgeEffect.Spring)
      .align(Alignment.Start)
      .width('100%')

      Scroll() {
        Row({ space: 8 }) {
          ForEach(templatesOfGroup(this.templateGroup), (template: EventTemplate) => {
            Chip({
              label: template.title,
              emoji: template.emoji,
              onTap: () => {
                this.applyTemplate(template.id);
              }
            })
          }, (template: EventTemplate) => `${template.id}_${this.form.title}`)
        }
      }
      .scrollable(ScrollDirection.Horizontal)
      .scrollBar(BarState.Off)
      .edgeEffect(EdgeEffect.Spring)
      .align(Alignment.Start)
      .width('100%')
    }
    .width('100%')
  }

  @Builder
  pastHint() {
    Row({ space: 12 }) {
      Text('这天已经过去了，要改成正数日吗？')
        .fontSize(13)
        .lineHeight(19)
        .fontColor($r('app.color.hint_text'))
        .layoutWeight(1)
      Text('改为正数')
        .fontSize(14)
        .fontWeight(FontWeight.Bold)
        .fontColor($r('app.color.on_accent'))
        .padding({ left: 16, right: 16, top: 8, bottom: 8 })
        .borderRadius(12)
        .backgroundColor(this.store.palette.strong)
        .onClick(() => {
          this.form.direction = 'up';
          this.dirty = true;
        })
    }
    .width('100%')
    .padding(12)
    .borderRadius(12)
    .backgroundColor($r('app.color.hint_bg'))
    .border({ width: 1, color: $r('app.color.hint_line') })
    .alignItems(VerticalAlign.Center)
  }

  @Builder
  basicGroup() {
    TextInput({ text: this.form.title, placeholder: '比如：考研' })
      .height(54)
      .fontSize(16)
      .fontColor($r('app.color.ink_primary'))
      .placeholderColor($r('app.color.ink_secondary'))
      .placeholderFont({ size: 16 })
      .caretColor(this.store.palette.accent)
      .backgroundColor(Color.Transparent)
      .padding({ left: 16, right: 16 })
      .maxLength(AppConstants.TITLE_LIMIT)
      .borderRadius(20)
      .onChange((value: string) => {
        this.form.title = value;
        this.dirty = true;
      })
    RowDivider({ inset: 16 })
    FieldRow({ label: '类型' }) {
      Segmented({
        options: ['倒数日', '正数日'],
        selected: this.form.direction === 'up' ? 1 : 0,
        onSelect: (index: number) => {
          this.form.direction = index === 1 ? 'up' : 'down';
          this.dirty = true;
        }
      })
    }
    RowDivider({ inset: 70 })
    FieldRow({ label: '日期', onTap: () => this.pickDate() }) {
      Blank()
      Text(this.form.targetDate)
        .fontSize(15)
        .fontWeight(FontWeight.Medium)
        .fontColor($r('app.color.ink_primary'))
        .fontFeature('"tnum" on')
      ChevronHint()
    }
    RowDivider({ inset: 70 })
    Row({ space: 12 }) {
      Column({ space: 2 }) {
        Text('结束日期')
          .fontSize(15)
          .fontColor($r('app.color.ink_primary'))
        Text('多天行程 / 考试周 / 假期')
          .fontSize(12)
          .fontColor($r('app.color.ink_secondary'))
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)

      Toggle({ type: ToggleType.Switch, isOn: this.form.endDate !== '' })
        .selectedColor(this.store.palette.accent)
        .switchPointColor($r('app.color.bg_card'))
        .accessibilityText('结束日期（多天行程、考试周、假期）')
        .onChange((isOn: boolean) => {
          this.form.setEndDateEnabled(isOn);
          this.dirty = true;
        })
    }
    .width('100%')
    .constraintSize({ minHeight: 56 })
    .padding({ left: Layout.S16, right: Layout.S16, top: Layout.S8, bottom: Layout.S8 })
    if (this.form.endDate !== '') {
      RowDivider({ inset: 70 })
      FieldRow({ label: '结束', onTap: () => this.pickEndDate() }) {
        Blank()
        Text(`${this.form.endDate}（共 ${this.form.spanDaysCount()} 天）`)
          .fontSize(15)
          .fontWeight(FontWeight.Medium)
          .fontColor($r('app.color.accent_text'))
          .fontFeature('"tnum" on')
        ChevronHint()
      }
    }
    RowDivider({ inset: 70 })
    FieldRow({ label: '历法' }) {
      Segmented({
        options: ['公历', '农历'],
        selected: this.form.isLunar ? 1 : 0,
        onSelect: (index: number) => {
          this.form.setLunar(index === 1);
          this.dirty = true;
        }
      })
    }
    RowDivider({ inset: 70 })
    FieldRow({ label: '重复' }) {
      Blank()
      Segmented({
        options: this.form.isLunar ? ['不重复', '每年'] : REPEAT_OPTIONS,
        selected: this.form.isLunar ? (this.form.repeat === 'yearly' ? 1 : 0) : this.repeatIndex(),
        onSelect: (index: number) => {
          const nextRepeat: EventRepeat = this.form.isLunar ? (index === 1 ? 'yearly' : 'none') : REPEAT_VALUES[index];
          this.form.repeat = nextRepeat;
          if (nextRepeat !== 'none' && this.form.endDate !== '') {
            this.form.setEndDateEnabled(false);
          }
          this.dirty = true;
        }
      })
    }
    // 分类
    Column({ space: 12 }) {
      Text('分类')
        .fontSize(15)
        .fontColor($r('app.color.ink_secondary'))
        .width('100%')
      Flex({ wrap: FlexWrap.Wrap, space: { main: LengthMetrics.vp(8), cross: LengthMetrics.vp(8) } }) {
        ForEach(this.store.categories, (category: Category) => {
          Chip({
            label: category.name,
            emoji: category.emoji,
            selected: this.form.categoryId === category.id,
            onTap: () => {
              this.form.categoryId = category.id;
              this.dirty = true;
            }
          })
        }, (category: Category) => `${category.id}_${this.form.categoryId === category.id}`)
      }
      .width('100%')
    }
    .width('100%')
    .padding({ left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S16 })
    .alignItems(HorizontalAlign.Start)
    RowDivider({ inset: Layout.S16 })
    Row({ space: 12 }) {
      Text('置顶')
        .fontSize(15)
        .fontColor($r('app.color.ink_secondary'))
        .width(44)
        .flexShrink(0)
      Blank()
      Toggle({ type: ToggleType.Switch, isOn: this.form.pinned })
        .selectedColor(this.store.palette.accent)
        .switchPointColor($r('app.color.bg_card'))
        .accessibilityText('置顶')
        .onChange((isOn: boolean) => {
          this.form.pinned = isOn;
          this.dirty = true;
        })
    }
    .width('100%')
    .constraintSize({ minHeight: 56 })
    .padding({ left: Layout.S16, right: Layout.S16, top: Layout.S8, bottom: Layout.S8 })
    RowDivider({ inset: Layout.S16 })
    TextArea({ text: this.form.note, placeholder: '备注（可选）' })
      .fontSize(15)
      .fontColor($r('app.color.ink_primary'))
      .placeholderColor($r('app.color.ink_secondary'))
      .caretColor(this.store.palette.accent)
      .backgroundColor(Color.Transparent)
      .padding({ left: Layout.S16, right: Layout.S16, top: Layout.S16, bottom: Layout.S16 })
      .maxLength(AppConstants.NOTE_LIMIT)
      .onChange((value: string) => {
        this.form.note = value;
        this.dirty = true;
      })
  }

  @Builder
  coverGroup() {
    FieldRow({ label: '封面', onTap: () => {
      this.showCover = true;
    } }) {
      Blank()
      Stack() {
        CoverSurface({ coverId: this.form.coverId, photoPath: this.form.customBgPath })
      }
      .width(40)
      .height(40)
      .borderRadius(12)
      .clip(true)
      .margin({ right: 12 })
      Text(this.coverLabel())
        .fontSize(15)
        .fontColor($r('app.color.ink_primary'))
      ChevronHint()
    }
  }

  @Builder
  remindGroup() {
    Column({ space: Layout.S12 }) {
      Row({ space: 12 }) {
        Text('提醒')
          .fontSize(15)
          .fontColor($r('app.color.ink_secondary'))
          .width(44)
          .flexShrink(0)
        Blank()
        Row({ space: 6 }) {
          SymbolGlyph($r('sys.symbol.clock'))
            .fontSize(14)
            .fontColor([$r('app.color.ink_secondary')])
          Text(this.form.remindTime)
            .fontSize(15)
            .fontWeight(FontWeight.Medium)
            .fontColor($r('app.color.ink_primary'))
          ChevronHint()
        }
        .height(44)
        .alignItems(VerticalAlign.Center)
        .onClick(() => this.pickTime())
      }
      .width('100%')
      Flex({ wrap: FlexWrap.Wrap, space: { main: LengthMetrics.vp(8), cross: LengthMetrics.vp(8) } }) {
        ForEach(AppConstants.REMIND_OPTIONS, (day: number) => {
          Chip({
            label: day === 0 ? '当天' : `提前${day}天`,
            selected: this.form.remindDays.indexOf(day) >= 0,
            onTap: () => {
              this.toggleRemind(day);
            }
          })
        }, (day: number) => `${day}_${this.form.remindDays.indexOf(day) >= 0}`)
      }
      .width('100%')
    }
    .width('100%')
    .padding({ left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S16 })
    .alignItems(HorizontalAlign.Start)
  }

  // ------------------------------------------------------------------ 封面选择器（P3）

  @Builder
  coverTile(cover: CoverSpec, showPro: boolean) {
    Stack({ alignContent: Alignment.TopStart }) {
      CoverSurface({ coverId: cover.id, legible: true })
      Text(cover.name)
        .fontSize(12)
        .fontWeight(FontWeight.Medium)
        .fontColor($r(cover.fg === 'dark' ? 'app.color.cover_ink_dark' : 'app.color.cover_ink_light'))
        .maxLines(1)
        .position({ x: 8, y: '100%' })
        .markAnchor({ x: 0, y: 18 })
      if (showPro && cover.pro && !this.store.isPro) {
        ProBadge()
          .position({ x: '100%', y: 0 })
          .markAnchor({ x: 40, y: -6 })
      }
      if (this.form.coverId === cover.id) {
        Column()
          .width('100%')
          .height('100%')
          .borderRadius(12)
          .border({ width: 3, color: this.store.palette.accent })
      }
    }
    .width('100%')
    .aspectRatio(0.75)
    .borderRadius(12)
    .clip(true)
    .accessibilityText(cover.name)
    .onClick(() => {
      this.pickCover(cover);
    })
  }

  @Builder
  coverGrid(covers: CoverSpec[], showPro: boolean) {
    Grid() {
      ForEach(covers, (cover: CoverSpec) => {
        GridItem() {
          this.coverTile(cover, showPro)
        }
      }, (cover: CoverSpec) => `${cover.id}_${this.form.coverId === cover.id}_${this.store.isPro}`)
    }
    .columnsTemplate(this.coverColumns())
    .columnsGap(10)
    .rowsGap(12)
    .layoutWeight(1)
    .width('100%')
    .padding({ top: 4, bottom: 8 })
    .edgeEffect(EdgeEffect.Spring)
    .scrollBar(BarState.Off)
    .onAreaChange((_oldValue: Area, newValue: Area) => {
      // 宽屏（平板分栏、2in1）面板很宽，按实测宽度加列，免得封面块大得离谱
      this.coverGridWidth = Number(newValue.width);
    })
  }

  /** 每列约 134vp：手机 3 列，平板 / 2in1 的宽面板最多 6 列。 */
  private coverColumns(): string {
    let count: number = Math.floor((this.coverGridWidth + 10) / 144);
    count = Math.max(3, Math.min(6, count));
    let template: string = '';
    for (let i: number = 0; i < count; i++) {
      template += i === 0 ? '1fr' : ' 1fr';
    }
    return template;
  }

  @Builder
  albumTab() {
    Column({ space: 16 }) {
      Text('合照、宠物、风景——自动压一层渐变，保证白字清楚')
        .fontSize(13)
        .fontColor($r('app.color.ink_secondary'))
        .textAlign(TextAlign.Center)
        .width('100%')
      Stack() {
        CoverSurface({ coverId: PHOTO_COVER.id, photoPath: this.form.customBgPath })
        Text(this.form.customBgPath ? '当前封面' : 'PRO')
          .fontSize(12)
          .fontWeight(FontWeight.Bold)
          .fontColor($r('app.color.on_accent'))
          .padding({ left: 4, right: 4, top: 4, bottom: 4 })
          .borderRadius(4)
          .backgroundColor(this.form.customBgPath ? this.store.palette.strong : $r('app.color.pro_gold'))
          .position({ x: '100%', y: 0 })
          .markAnchor({ x: 54, y: 8 })
      }
      .width(160)
      .height(200)
      .borderRadius(16)
      .clip(true)
      if (this.store.isPro) {
        PrimaryButton({
          label: this.busy ? '请稍候…' : '从相册选择',
          busy: this.busy,
          onTap: () => {
            this.pickPhoto();
          }
        })
        if (this.form.customBgPath) {
          GhostButton({
            label: '清除照片',
            onTap: () => {
              this.form.customBgPath = '';
              if (this.form.coverId === PHOTO_COVER.id) {
                this.form.coverId = 'b_life_sage';
                this.dirty = true;
              }
            }
          })
        }
      } else {
        this.proStrip('用自己的照片做封面是 Pro 功能，可以先预览。')
      }
    }
    .width('100%')
    .layoutWeight(1)
    .padding({ top: 12 })
    .alignItems(HorizontalAlign.Center)
  }

  @Builder
  proStrip(message: string) {
    Row({ space: 12 }) {
      Text(message)
        .fontSize(13)
        .lineHeight(19)
        .fontColor($r('app.color.pro_strip_text'))
        .layoutWeight(1)
      Text('解锁 Pro')
        .fontSize(13)
        .fontWeight(FontWeight.Bold)
        .fontColor($r('app.color.on_accent'))
        .padding({ left: 12, right: 12, top: 8, bottom: 8 })
        .borderRadius(12)
        .backgroundColor($r('app.color.pro_gold'))
        .onClick(() => {
          this.showCover = false;
          this.stack().pushPath({ name: 'pro' });
        })
    }
    .width('100%')
    .padding({ left: 12, right: 12, top: 12, bottom: 12 })
    .borderRadius(12)
    .backgroundColor($r('app.color.pro_strip_bg'))
    .border({ width: 1, color: $r('app.color.pro_line') })
    .alignItems(VerticalAlign.Center)
  }

  @Builder
  coverSheet() {
    Column({ space: 12 }) {
      Segmented({
        options: ['基础', '插画', '相册'],
        selected: this.coverTab,
        onSelect: (index: number) => {
          this.coverTab = index;
        }
      })
        .width(Layout.useSidebar(this.store.currentBreakpoint) ? 440 : '100%')

      if (this.coverTab === 0) {
        this.coverGrid(baseCovers(), false)
      } else if (this.coverTab === 1) {
        this.coverGrid(illustrationCovers(), true)
      } else {
        this.albumTab()
      }

      // 选中的是 Pro 封面且还没解锁：可以预览，保存那一刻才拦截
      if (!this.store.isPro && this.form.needsPro()) {
        this.proStrip('这是 Pro 封面，可以先预览，保存时需解锁。')
      }
      PrimaryButton({
        label: '完成',
        onTap: () => {
          this.showCover = false;
        }
      })
    }
    .width('100%')
    .layoutWeight(1)
  }

  @Builder
  proSheet() {
    Column({ space: 16 }) {
      ProBadge({ label: 'PRO' })
      Text(this.proSheetText)
        .fontSize(15)
        .lineHeight(22)
        .fontColor($r('app.color.ink_secondary'))
        .textAlign(TextAlign.Center)
      PrimaryButton({
        label: '查看 Pro',
        gold: true,
        onTap: () => {
          this.showProSheet = false;
          this.stack().pushPath({ name: 'pro' });
        }
      })
      GhostButton({
        label: '先换一个免费的',
        onTap: () => {
          this.showProSheet = false;
          setTimeout(() => {
            this.showCover = true;
          }, 60);
        }
      })
    }
    .width('100%')
    .layoutWeight(1)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }

  build() {
    NavDestination() {
      Stack({ alignContent: Alignment.Top }) {
        this.pageBody()

        BottomSheet({
          show: this.showPermission,
          panelHeight: 430,
          bottomInset: Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp,
          floating: Layout.useSidebar(this.store.currentBreakpoint),
          onClose: () => {
            this.showPermission = false;
          }
        }) {
          this.permissionSheet()
        }

        BottomSheet({
          show: this.showCover,
          title: '选择封面',
          panelHeight: Math.min(640, this.store.windowHeightVp - 100),
          bottomInset: Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp,
          onClose: () => {
            this.showCover = false;
          }
        }) {
          this.coverSheet()
        }

        BottomSheet({
          show: this.showProSheet,
          panelHeight: 330,
          bottomInset: Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp,
          floating: Layout.useSidebar(this.store.currentBreakpoint),
          onClose: () => {
            this.showProSheet = false;
          }
        }) {
          this.proSheet()
        }

        BottomSheet({
          show: this.showTimeSheet,
          title: '提醒时间',
          panelHeight: 372,
          bottomInset: Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp,
          floating: Layout.useSidebar(this.store.currentBreakpoint),
          maxWidth: 480,
          onClose: () => {
            this.showTimeSheet = false;
          }
        }) {
          this.timeSheet()
        }

        ConfirmOverlay({
          show: this.confirmKind !== '',
          title: this.confirmKind === 'delete' ? '删除这个日子？' : '放弃修改？',
          message: this.confirmKind === 'delete'
            ? `「${this.form.title || '未命名'}」及其提醒会一起删除，且无法恢复。`
            : '刚才的改动还没有保存。',
          confirmText: this.confirmKind === 'delete' ? '删除' : '放弃',
          danger: true,
          onConfirm: () => {
            this.executeConfirm();
          },
          onCancel: () => {
            this.confirmKind = '';
          }
        })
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
    .onBackPressed(() => {
      if (this.confirmKind !== '') {
        this.confirmKind = '';
        return true;
      }
      if (this.showCover || this.showProSheet || this.showPermission || this.showTimeSheet) {
        this.showCover = false;
        this.showProSheet = false;
        this.showPermission = false;
        this.showTimeSheet = false;
        return true;
      }
      return this.handleBack();
    })
  }

  @Builder
  timeSheet() {
    Column({ space: 4 }) {
      TimePicker({ selected: this.pickerInitial })
        .useMilitaryTime(true)
        .loop(true)
        .selectedTextStyle({ color: $r('app.color.ink_primary'), font: { size: 20, weight: FontWeight.Bold } })
        .textStyle({ color: $r('app.color.ink_secondary'), font: { size: 18 } })
        .disappearTextStyle({ color: $r('app.color.hint_text'), font: { size: 16 } })
        .width('100%')
        .height(256)
        .onChange((value: TimePickerResult) => {
          this.pickedHour = value.hour ?? 9;
          this.pickedMinute = value.minute ?? 0;
        })
      PrimaryButton({
        label: '确定',
        onTap: () => {
          this.confirmRemindTime();
        }
      })
    }
    .width('100%')
    .alignItems(HorizontalAlign.Center)
  }

  @Builder
  pageBody() {
    Stack({ alignContent: Alignment.Bottom }) {
      Column() {
        this.header()

        Scroll() {
          Column({ space: 16 }) {
            this.previewCard(this.form.preview(this.store.settings))
            if (!this.form.editing) {
              this.templateStrip()
            }
            if (this.isPast()) {
              this.pastHint()
            }
            GroupCard() {
              this.basicGroup()
            }
            GroupCard() {
              this.coverGroup()
            }
            GroupCard() {
              this.remindGroup()
            }
          }
          .width('100%')
          .constraintSize({ maxWidth: Layout.readingMax(this.store.currentBreakpoint) })
          .padding({
            left: Layout.gutter(this.store.currentBreakpoint),
            right: Layout.gutter(this.store.currentBreakpoint),
            top: 4,
            bottom: 96 + this.store.safeBottomVp
          })
        }
        .width('100%')
        .layoutWeight(1)
        .align(Alignment.TopStart)
        .edgeEffect(EdgeEffect.Spring)
        .scrollBar(BarState.Off)
      }
      .width('100%')
      .height('100%')

      // 保存条盖在表单上：下面内容从渐变里滑出去，不会在滚动区边缘被硬切一刀
      Column() {
        PrimaryButton({
          label: '保存',
          busy: this.busy,
          onTap: () => {
            this.save();
          }
        })
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 24, bottom: 12 + this.store.safeBottomVp })
      .linearGradient({
        angle: 180,
        colors: [[$r('app.color.bg_primary_transparent'), 0], [$r('app.color.bg_primary'), 0.55]]
      })
    }
    .width('100%')
    .height('100%')
    .backgroundColor($r('app.color.bg_primary'))
  }
}