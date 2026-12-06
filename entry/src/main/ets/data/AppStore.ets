import { common } from '@kit.AbilityKit';
import { promptAction } from '@kit.ArkUI';
import { preferences } from '@kit.ArkData';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { AccentPalette, accentPalette, AppConstants } from '../common/Constants';
import { Layout } from '../common/Layout';
import { ThemeManager } from '../common/ThemeManager';
import {
  AppSettings,
  BreakpointType,
  Category,
  ChecklistItem,
  CountdownEvent,
  EventView,
  NavRequest,
  NavTarget,
  SortMode
} from '../common/Types';
import { compareEvents, computeView, todayLocal } from '../model/DateCalc';
import { SolarDate } from '../model/LunarCalendar';
import { createPinRecord, hasPinRecord, verifyPin } from '../model/PinLock';
import { mergeSyncData } from '../model/SyncProtocol';
import { defaultSettings, emptyEvent, EventDatabase, newEventId } from './EventDatabase';
import { BackupFile } from '../services/BackupService';
import { CardService } from '../services/CardService';
import { ReminderService } from '../services/ReminderService';
import { ReviewPrompt } from '../services/ReviewPrompt';
import { WebDavSync } from '../services/WebDavSync';

const TAG: string = 'MomentStore';

type NavHandler = (req: NavRequest) => void;

function parseSortMode(value: string): SortMode {
  if (value === 'created' || value === 'custom') {
    return value;
  }
  return 'smart';
}

/**
 * 应用级状态：唯一的数据入口。页面不直接碰数据库，增删改都走这里，
 * 这样「改完日子 → 刷新桌面卡片 → 重排提醒」永远一起发生，不会漏。
 */
@ObservedV2
export class AppStore {
  private static instance: AppStore | null = null;

  static getInstance(): AppStore {
    if (!AppStore.instance) {
      AppStore.instance = new AppStore();
    }
    return AppStore.instance;
  }

  private db: EventDatabase = new EventDatabase();
  private context: common.UIAbilityContext | null = null;
  private navHandler: NavHandler | null = null;

  @Trace initialized: boolean = false;
  @Trace privacyAccepted: boolean = false;
  @Trace settings: AppSettings = defaultSettings();
  @Trace events: CountdownEvent[] = [];
  @Trace categories: Category[] = [];
  /** 「今天」。跨零点时由首页的轻量定时器推进，所有天数随之重算。 */
  @Trace today: SolarDate = todayLocal();
  /** 首页排序模式，重启后从 Preferences 恢复 */
  @Trace sortMode: SortMode = 'smart';
  @Trace currentBreakpoint: BreakpointType = 'sm';
  @Trace windowWidthVp: number = 360;
  @Trace windowHeightVp: number = 780;
  /** 系统状态栏 / 手势条高度（vp），沉浸式页面用它留白 */
  @Trace safeTopVp: number = 0;
  @Trace safeBottomVp: number = 0;
  @Trace dark: boolean = false;
  @Trace pendingNav: NavRequest | null = null;
  /** 四个 Tab 各自一条导航栈（lg 下首页那条是「列表 | 详情」分栏）。由 Index 创建并注入。 */
  homeStack: NavPathStack = new NavPathStack();
  toolsStack: NavPathStack = new NavPathStack();
  skinsStack: NavPathStack = new NavPathStack();
  meStack: NavPathStack = new NavPathStack();
  @Trace activeTab: number = 0;
  /** 「我的」二级分区状态：提升到 AppStore 以便系统返回手势优先回到「我的」首页 */
  @Trace meSection: string = '';
  /** 首页批量管理开关：激活时隐藏底部 Tab 栏并让返回键优先退出批量模式 */
  @Trace homeBatchMode: boolean = false;
  /** 2in1 快捷键 Ctrl+F：加一让首页把焦点交给搜索框 */
  @Trace searchFocusTick: number = 0;
  /** 保存后让首页高亮那一张卡片并滚到可见 */
  @Trace highlightId: string = '';
  @Trace highlightTick: number = 0;
  /** 首次保存后弹一次「加到桌面」引导；加一让 Index 打开引导 */
  @Trace guideTick: number = 0;
  /** 引导面板是否展开（面板统一挂在 Index 根部，返回键由 Index 收口） */
  @Trace guideVisible: boolean = false;
  /** 当前展开的页内底部面板数量：> 0 时手机布局的底部标签栏先让位（面板画在标签栏下面） */
  @Trace tabSheetDepth: number = 0;
  /** 「我的」页内密码锁设置/验证遮罩是否展开 */
  @Trace mePinOverlayOpen: boolean = false;
  /** 应用隐私密码锁：冷启动存在有效密码记录时为 true，验证通过后在当前会话置为 false */
  @Trace appLocked: boolean = false;
  /** 桌面快捷方式「日期计算器」直达工具页指定子标签 */
  @Trace toolsSubTab: number = 0;
  @Trace toolsSubTabTick: number = 0;

  get isPro(): boolean {
    return this.settings.pro;
  }

  get palette(): AccentPalette {
    return accentPalette(this.settings.accent, this.dark);
  }

  get database(): EventDatabase {
    return this.db;
  }

  viewOf(event: CountdownEvent): EventView {
    return computeView(event, this.today, this.settings.countFrom, this.settings.leapDayRule);
  }

  /** 未归档的日子，置顶在前、按生效日期由近到远。 */
  get activeViews(): EventView[] {
    const out: EventView[] = [];
    for (const event of this.events) {
      if (!event.archived) {
        out.push(this.viewOf(event));
      }
    }
    out.sort(compareEvents);
    return out;
  }

  get archivedViews(): EventView[] {
    const out: EventView[] = [];
    for (const event of this.events) {
      if (event.archived) {
        out.push(this.viewOf(event));
      }
    }
    return out;
  }

  get createdCount(): number {
    let total: number = 0;
    for (const event of this.events) {
      if (!event.archived) {
        total++;
      }
    }
    return total;
  }

  categoryOf(id: string): Category | null {
    for (const category of this.categories) {
      if (category.id === id) {
        return category;
      }
    }
    return null;
  }

  eventById(id: string): CountdownEvent | null {
    for (const event of this.events) {
      if (event.id === id) {
        return event;
      }
    }
    return null;
  }

  viewById(id: string): EventView | null {
    const event: CountdownEvent | null = this.eventById(id);
    return event ? this.viewOf(event) : null;
  }

  newEvent(): CountdownEvent {
    return emptyEvent();
  }

  newId(): string {
    return newEventId();
  }

  getContext(): common.UIAbilityContext | null {
    return this.context;
  }

  async init(context: common.UIAbilityContext): Promise<void> {
    this.context = context;
    try {
      this.appLocked = this.readPinEnabledHint(context);
      await this.db.open(context);
      this.dark = ThemeManager.isDarkNow();
      this.sortMode = this.readSortMode(context);
      await this.reload();
      const locked: boolean = hasPinRecord(this.settings.pinHash);
      this.appLocked = locked;
      this.writePinEnabledHint(locked).catch(() => {});
      // 隐私声明由平台隐私托管在应用启动前完成，应用内不再二次拦截。
      this.privacyAccepted = true;
      this.settings.privacyAccepted = true;
      ThemeManager.applyMode(this.settings.themeMode);
      this.initialized = true;
      if (this.pendingNav && this.navHandler) {
        const req: NavRequest = this.pendingNav;
        this.pendingNav = null;
        this.navHandler(req);
      }
      WebDavSync.getInstance().autoSyncOnStartup(this).catch((e: Error) => {
        hilog.warn(0x0001, TAG, 'startup webdav sync skipped: %{public}s', e.message);
      });
    } catch (e) {
      hilog.error(0x0001, TAG, 'init failed: %{public}s', JSON.stringify(e));
      this.initialized = true;
    }
  }

  private async reload(): Promise<void> {
    this.events = await this.db.listEvents(true);
    this.categories = await this.db.listCategories();
    this.settings = await this.db.loadSettings();
  }

  /** 任何改动之后的收尾：刷新卡片快照与桌面卡片、重排提醒。失败都不影响已保存的数据。 */
  private async afterChange(): Promise<void> {
    if (!this.context) {
      return;
    }
    CardService.syncFromApp(this.context, this.events, this.settings).catch((e: Error) => {
      hilog.warn(0x0001, TAG, 'card sync failed: %{public}s', e.message);
    });
    ReminderService.reschedule(this.context, this.events, this.settings).catch((e: Error) => {
      hilog.warn(0x0001, TAG, 'reminders failed: %{public}s', e.message);
    });
  }

  /** 新建或编辑。调用方先把表单填进一个完整的事件对象。 */
  async saveEvent(event: CountdownEvent, isNew: boolean): Promise<void> {
    event.updatedAt = Date.now();
    if (isNew) {
      event.createdAt = Date.now();
    }
    await this.db.upsertEvent(event);
    if (isNew) {
      this.events.push(event);
    } else {
      for (let i: number = 0; i < this.events.length; i++) {
        if (this.events[i].id === event.id) {
          // 必须用 splice 换掉整项：按下标赋值（events[i] = x）不会触发 V2 的更新，界面会停在旧数据
          this.events.splice(i, 1, event);
        }
      }
    }
    await this.afterChange();
    this.highlightId = event.id;
    this.highlightTick++;
    if (isNew && this.context) {
      ReviewPrompt.maybePrompt(this.context, this.createdCount).catch(() => {});
    }
  }

  private replaceEvent(next: CountdownEvent): void {
    for (let i: number = 0; i < this.events.length; i++) {
      if (this.events[i].id === next.id) {
        // 同上：用 splice 换项，下标赋值不会触发界面更新
        this.events.splice(i, 1, next);
      }
    }
  }

  async deleteEvent(id: string): Promise<void> {
    await this.db.deleteEvent(id);
    const kept: CountdownEvent[] = [];
    for (const event of this.events) {
      if (event.id !== id) {
        kept.push(event);
      }
    }
    this.events = kept;
    await this.afterChange();
  }

  async togglePin(id: string): Promise<void> {
    const event: CountdownEvent | null = this.eventById(id);
    if (!event) {
      hilog.warn(0x0001, TAG, 'togglePin: event not found %{public}s', id);
      return;
    }
    const next: CountdownEvent = this.cloneEvent(event);
    next.pinned = !next.pinned;
    next.updatedAt = Date.now();
    try {
      await this.db.upsertEvent(next);
    } catch (e) {
      hilog.error(0x0001, TAG, 'togglePin failed: %{public}s', JSON.stringify(e));
      return;
    }
    this.replaceEvent(next);
    hilog.info(0x0001, TAG, 'togglePin %{public}s -> %{public}d', id, next.pinned ? 1 : 0);
  }

  async setArchived(id: string, archived: boolean): Promise<void> {
    const event: CountdownEvent | null = this.eventById(id);
    if (!event) {
      return;
    }
    const next: CountdownEvent = this.cloneEvent(event);
    next.archived = archived;
    next.pinned = archived ? false : next.pinned;
    next.updatedAt = Date.now();
    await this.db.upsertEvent(next);
    this.replaceEvent(next);
    await this.afterChange();
  }

  /** 已过期的倒数日一键转成从那天开始数的正数日。 */
  async convertToCountUp(id: string): Promise<void> {
    const event: CountdownEvent | null = this.eventById(id);
    if (!event) {
      return;
    }
    const next: CountdownEvent = this.cloneEvent(event);
    next.direction = 'up';
    next.repeat = 'none';
    next.updatedAt = Date.now();
    await this.db.upsertEvent(next);
    this.replaceEvent(next);
    await this.afterChange();
  }

  async addCategory(name: string, emoji: string): Promise<Category | null> {
    const trimmed: string = name.trim().substring(0, 8);
    if (!trimmed) {
      return null;
    }
    const category: Category = {
      id: `c${newEventId()}`, name: trimmed, emoji: emoji || '✨', builtin: false, sortOrder: this.categories.length
    };
    await this.db.upsertCategory(category);
    this.categories.push(category);
    return category;
  }

  async renameCategory(id: string, name: string): Promise<boolean> {
    const trimmed: string = name.trim().substring(0, 8);
    if (!trimmed) {
      return false;
    }
    for (let i: number = 0; i < this.categories.length; i++) {
      const current: Category = this.categories[i];
      if (current.id === id) {
        if (current.builtin) {
          return false;
        }
        const updated: Category = {
          id: current.id,
          name: trimmed,
          emoji: current.emoji,
          builtin: false,
          sortOrder: current.sortOrder
        };
        await this.db.upsertCategory(updated);
        this.categories.splice(i, 1, updated);
        return true;
      }
    }
    return false;
  }

  async updateChecklist(id: string, checklist: ChecklistItem[]): Promise<void> {
    const event: CountdownEvent | null = this.eventById(id);
    if (!event) {
      return;
    }
    const next: CountdownEvent = this.cloneEvent(event);
    next.checklist = checklist.map((item: ChecklistItem): ChecklistItem => {
      return { id: item.id, text: item.text, done: item.done };
    });
    next.updatedAt = Date.now();
    await this.db.upsertEvent(next);
    this.replaceEvent(next);
  }

  async batchSetPinned(ids: string[], pinned: boolean): Promise<void> {
    if (ids.length === 0) {
      return;
    }
    const now: number = Date.now();
    for (const id of ids) {
      const event: CountdownEvent | null = this.eventById(id);
      if (!event || event.pinned === pinned) {
        continue;
      }
      const next: CountdownEvent = this.cloneEvent(event);
      next.pinned = pinned;
      next.updatedAt = now;
      await this.db.upsertEvent(next);
      this.replaceEvent(next);
    }
    await this.afterChange();
  }

  async batchSetCategory(ids: string[], categoryId: string): Promise<void> {
    if (ids.length === 0 || !categoryId) {
      return;
    }
    const now: number = Date.now();
    for (const id of ids) {
      const event: CountdownEvent | null = this.eventById(id);
      if (!event || event.categoryId === categoryId) {
        continue;
      }
      const next: CountdownEvent = this.cloneEvent(event);
      next.categoryId = categoryId;
      next.updatedAt = now;
      await this.db.upsertEvent(next);
      this.replaceEvent(next);
    }
    await this.afterChange();
  }

  async batchSetArchived(ids: string[], archived: boolean): Promise<void> {
    if (ids.length === 0) {
      return;
    }
    const now: number = Date.now();
    for (const id of ids) {
      const event: CountdownEvent | null = this.eventById(id);
      if (!event) {
        continue;
      }
      const next: CountdownEvent = this.cloneEvent(event);
      next.archived = archived;
      if (archived) {
        next.pinned = false;
      }
      next.updatedAt = now;
      await this.db.upsertEvent(next);
      this.replaceEvent(next);
    }
    await this.afterChange();
  }

  async batchDelete(ids: string[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }
    const removeSet: Set<string> = new Set<string>(ids);
    for (const id of ids) {
      await this.db.deleteEvent(id);
    }
    const kept: CountdownEvent[] = [];
    for (const event of this.events) {
      if (!removeSet.has(event.id)) {
        kept.push(event);
      }
    }
    this.events = kept;
    await this.afterChange();
  }

  async importIcsEvents(importedEvents: CountdownEvent[]): Promise<number> {
    if (importedEvents.length === 0) {
      return 0;
    }
    let count: number = 0;
    for (const item of importedEvents) {
      const existing: CountdownEvent | null = this.eventById(item.id);
      const next: CountdownEvent = this.cloneEvent(item);
      next.updatedAt = Date.now();
      await this.db.upsertEvent(next);
      if (existing) {
        this.replaceEvent(next);
      } else {
        this.events.push(next);
      }
      count++;
    }
    await this.afterChange();
    return count;
  }

  async mergeWebDavBackup(file: BackupFile): Promise<string> {
    const merged = mergeSyncData(this.events, this.categories, file.events, file.categories);
    for (const cat of merged.categories) {
      await this.db.upsertCategory(cat);
    }
    this.categories = merged.categories;
    for (const ev of merged.events) {
      await this.db.upsertEvent(ev);
    }
    this.events = merged.events;
    await this.afterChange();
    if (merged.addedEvents === 0 && merged.updatedEvents === 0 && merged.addedCategories === 0) {
      return '本地与云端已一致';
    }
    return `新增 ${merged.addedEvents} 条，更新 ${merged.updatedEvents} 条`;
  }

  /** 自定义分类删除后，挂在它下面的日子归到「生活」。内置分类不可删。 */
  async removeCategory(id: string): Promise<void> {
    const category: Category | null = this.categoryOf(id);
    if (!category || category.builtin) {
      return;
    }
    await this.db.deleteCategory(id);
    const kept: Category[] = [];
    for (const item of this.categories) {
      if (item.id !== id) {
        kept.push(item);
      }
    }
    this.categories = kept;
    for (const event of this.events) {
      if (event.categoryId === id) {
        const next: CountdownEvent = this.cloneEvent(event);
        next.categoryId = 'life';
        await this.db.upsertEvent(next);
        this.replaceEvent(next);
      }
    }
  }

  cloneSettings(): AppSettings {
    const s: AppSettings = this.settings;
    const out: AppSettings = {
      defaultRemindTime: s.defaultRemindTime,
      countFrom: s.countFrom,
      leapDayRule: s.leapDayRule,
      weekStart: s.weekStart,
      accent: s.accent,
      themeMode: s.themeMode,
      pro: s.pro,
      privacyAccepted: s.privacyAccepted,
      guideDismissed: s.guideDismissed,
      guideShownOnce: s.guideShownOnce,
      cardSkin1x2: s.cardSkin1x2,
      cardSkin2x2: s.cardSkin2x2,
      cardSkin2x4: s.cardSkin2x4,
      defaultCoverId: s.defaultCoverId,
      pinHash: s.pinHash
    };
    return out;
  }

  cloneEvent(event: CountdownEvent): CountdownEvent {
    const out: CountdownEvent = {
      id: event.id,
      title: event.title,
      targetDate: event.targetDate,
      endDate: event.endDate || '',
      isLunar: event.isLunar,
      lunarYear: event.lunarYear,
      lunarMonth: event.lunarMonth,
      lunarDay: event.lunarDay,
      isLeapMonth: event.isLeapMonth,
      direction: event.direction,
      repeat: event.repeat,
      categoryId: event.categoryId,
      pinned: event.pinned,
      archived: event.archived,
      coverId: event.coverId,
      customBgPath: event.customBgPath,
      remindDays: event.remindDays.slice(),
      remindTime: event.remindTime,
      note: event.note,
      checklist: event.checklist ? event.checklist.map((item: ChecklistItem): ChecklistItem => {
        return { id: item.id, text: item.text, done: item.done };
      }) : [],
      createdAt: event.createdAt,
      updatedAt: event.updatedAt,
      sortOrder: event.sortOrder
    };
    return out;
  }

  async persistSettings(next: AppSettings): Promise<void> {
    this.settings = next;
    await this.db.saveSettings(next);
    await this.afterChange();
  }

  private readSortMode(context: common.UIAbilityContext): SortMode {
    try {
      const prefs: preferences.Preferences =
        preferences.getPreferencesSync(context, { name: AppConstants.PREFS_NAME });
      return parseSortMode(prefs.getSync(AppConstants.SORT_MODE_KEY, 'smart') as string);
    } catch (e) {
      hilog.warn(0x0001, TAG, 'read sort mode failed: %{public}s', JSON.stringify(e));
      return 'smart';
    }
  }

  private readPinEnabledHint(context: common.UIAbilityContext): boolean {
    try {
      const prefs: preferences.Preferences =
        preferences.getPreferencesSync(context, { name: AppConstants.PREFS_NAME });
      return prefs.getSync(AppConstants.PIN_ENABLED_KEY, false) === true;
    } catch (_e) {
      return false;
    }
  }

  private async writePinEnabledHint(enabled: boolean): Promise<void> {
    if (!this.context) {
      return;
    }
    try {
      const prefs: preferences.Preferences =
        preferences.getPreferencesSync(this.context, { name: AppConstants.PREFS_NAME });
      prefs.putSync(AppConstants.PIN_ENABLED_KEY, enabled);
      await prefs.flush();
    } catch (_e) {
      // ignore
    }
  }

  hasPinLock(): boolean {
    return hasPinRecord(this.settings.pinHash);
  }

  verifyPinInput(pin: string): boolean {
    return verifyPin(pin, this.settings.pinHash);
  }

  unlockWithPin(pin: string): boolean {
    if (!this.hasPinLock()) {
      this.appLocked = false;
      return true;
    }
    const ok: boolean = verifyPin(pin, this.settings.pinHash);
    if (ok) {
      this.appLocked = false;
    }
    return ok;
  }

  async enablePinLock(pin: string): Promise<boolean> {
    const record: string = createPinRecord(pin);
    if (!record) {
      return false;
    }
    const next: AppSettings = this.cloneSettings();
    next.pinHash = record;
    await this.persistSettings(next);
    await this.writePinEnabledHint(true);
    this.appLocked = false;
    return true;
  }

  async disablePinLock(): Promise<void> {
    const next: AppSettings = this.cloneSettings();
    next.pinHash = '';
    await this.persistSettings(next);
    await this.writePinEnabledHint(false);
    this.appLocked = false;
  }

  private async writeSortMode(mode: SortMode): Promise<void> {
    if (!this.context) {
      return;
    }
    try {
      const prefs: preferences.Preferences =
        preferences.getPreferencesSync(this.context, { name: AppConstants.PREFS_NAME });
      prefs.putSync(AppConstants.SORT_MODE_KEY, mode);
      await prefs.flush();
    } catch (e) {
      hilog.warn(0x0001, TAG, 'write sort mode failed: %{public}s', JSON.stringify(e));
    }
  }

  /** 切回日期排序时清掉拖拽写下的手动顺序，日期排序才真的生效。 */
  async setSortMode(mode: SortMode): Promise<void> {
    if (this.sortMode === mode) {
      return;
    }
    this.sortMode = mode;
    await this.writeSortMode(mode);
    if (mode === 'smart') {
      await this.clearSortOrder();
    }
  }

  private async clearSortOrder(): Promise<void> {
    let changed: boolean = false;
    for (let i: number = 0; i < this.events.length; i++) {
      if (this.events[i].sortOrder !== 0) {
        const next: CountdownEvent = this.cloneEvent(this.events[i]);
        next.sortOrder = 0;
        await this.db.upsertEvent(next);
        this.events.splice(i, 1, next);
        changed = true;
      }
    }
    if (changed) {
      await this.afterChange();
    }
  }

  /**
   * 首页拖拽后的整份顺序（未置顶的日子，按展示顺序）。
   * 按数组下标写 sortOrder 并落库，同时切到自定义排序。
   */
  async reorder(orderedIds: string[]): Promise<void> {
    if (orderedIds.length === 0) {
      return;
    }
    for (let i: number = 0; i < orderedIds.length; i++) {
      const event: CountdownEvent | null = this.eventById(orderedIds[i]);
      if (!event || event.pinned || event.sortOrder === i + 1) {
        continue;
      }
      const next: CountdownEvent = this.cloneEvent(event);
      next.sortOrder = i + 1;
      await this.db.upsertEvent(next);
      this.replaceEvent(next);
    }
    if (this.sortMode !== 'custom') {
      this.sortMode = 'custom';
      await this.writeSortMode('custom');
    }
    await this.afterChange();
  }

  /** 第一次新建成功后调用：只弹一次，并把「已弹过」记进设置。 */
  requestFirstSaveGuide(): void {
    if (this.settings.guideShownOnce) {
      return;
    }
    const next: AppSettings = this.cloneSettings();
    next.guideShownOnce = true;
    this.persistSettings(next).catch(() => {});
    this.guideTick++;
  }

  async setPro(value: boolean): Promise<void> {
    const next: AppSettings = this.cloneSettings();
    next.pro = value;
    await this.persistSettings(next);
  }

  /**
   * 从备份导入。overwrite = 用备份整体替换；否则按 id 合并，备份里的同 id 日子覆盖本地。
   * 返回导入后的日子总数。
   */
  async importBackup(file: BackupFile, overwrite: boolean): Promise<number> {
    if (overwrite) {
      for (const event of this.events) {
        await this.db.deleteEvent(event.id);
      }
      this.events = [];
    }
    const existingIds: Set<string> = new Set<string>();
    for (const event of this.events) {
      existingIds.add(event.id);
    }
    for (const category of file.categories) {
      if (!this.categoryOf(category.id)) {
        const imported: Category = {
          id: category.id, name: category.name, emoji: category.emoji, builtin: false, sortOrder: this.categories.length
        };
        await this.db.upsertCategory(imported);
        this.categories.push(imported);
      }
    }
    const seen: Set<string> = new Set<string>();
    for (const item of file.events) {
      if (seen.has(item.id)) {
        continue;
      }
      seen.add(item.id);
      const event: CountdownEvent = this.cloneEvent(item);
      event.archived = false;
      await this.db.upsertEvent(event);
      if (!existingIds.has(event.id)) {
        this.events.push(event);
        existingIds.add(event.id);
      } else {
        this.replaceEvent(event);
      }
    }
    await this.afterChange();
    return this.events.length;
  }

  // ------------------------------------------------------------------ 导航与窗口

  registerNavHandler(handler: NavHandler): void {
    this.navHandler = handler;
    if (this.pendingNav) {
      const req: NavRequest = this.pendingNav;
      this.pendingNav = null;
      setTimeout(() => {
        handler(req);
      }, 80);
    }
  }

  /** 桌面卡片 / 快捷方式 / 提醒通知 → 打开某个页面。页面还没就绪时先暂存。 */
  requestNav(target: string, eventId: string = ''): void {
    const req: NavRequest = { target: this.parseTarget(target), eventId: eventId };
    if (this.navHandler && this.initialized) {
      this.navHandler(req);
    } else {
      this.pendingNav = req;
    }
  }

  private parseTarget(target: string): NavTarget {
    if (target === 'create' || target === 'archive' || target === 'skins' || target === 'tools') {
      return target;
    }
    return 'event';
  }

  updateWindow(widthVp: number, heightVp: number = 0): void {
    this.windowWidthVp = Math.round(widthVp);
    if (heightVp > 0) {
      this.windowHeightVp = Math.round(heightVp);
    }
    this.currentBreakpoint = Layout.resolveBreakpoint(widthVp, this.currentBreakpoint);
    this.dark = ThemeManager.isDarkNow();
  }

  updateSafeArea(topVp: number, bottomVp: number): void {
    this.safeTopVp = Math.round(topVp);
    this.safeBottomVp = Math.round(bottomVp);
  }

  /** 跨零点：日期变了才推进，避免每分钟都触发全量重算。 */
  refreshToday(): void {
    const now: SolarDate = todayLocal();
    if (now.year !== this.today.year || now.month !== this.today.month || now.day !== this.today.day) {
      this.today = now;
      this.afterChange().catch(() => {});
    }
    const dark: boolean = ThemeManager.isDarkNow();
    if (dark !== this.dark) {
      this.dark = dark;
    }
  }

  showToast(message: string): void {
    try {
      promptAction.showToast({ message: message, duration: 1800 });
    } catch (_e) {
      // 非 UI 上下文时静默
    }
  }
}
