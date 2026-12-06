import { relationalStore } from '@kit.ArkData';
import { common } from '@kit.AbilityKit';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { AppConstants } from '../common/Constants';
import { AppSettings, CardBinding, Category, ChecklistItem, CountdownEvent } from '../common/Types';
import { BUILTIN_CATEGORIES } from '../model/Covers';

const TAG: string = 'MomentDb';
const SETTINGS_KEY: string = 'settings';

export function defaultSettings(): AppSettings {
  const settings: AppSettings = {
    defaultRemindTime: '09:00',
    countFrom: 'day1',
    leapDayRule: 'feb28',
    weekStart: 'mon',
    accent: 'orange',
    themeMode: 'system',
    pro: false,
    privacyAccepted: false,
    guideDismissed: false,
    guideShownOnce: false,
    cardSkin1x2: 'skin_cover',
    cardSkin2x2: 'skin_cover',
    cardSkin2x4: 'skin_night',
    defaultCoverId: '',
    pinHash: ''
  };
  return settings;
}

export function newEventId(): string {
  return `e${Date.now().toString(36)}${Math.floor(Math.random() * 1679616).toString(36).padStart(4, '0')}`;
}

export function emptyEvent(): CountdownEvent {
  const now: number = Date.now();
  const event: CountdownEvent = {
    id: newEventId(),
    title: '',
    targetDate: '',
    endDate: '',
    isLunar: false,
    lunarYear: 0,
    lunarMonth: 0,
    lunarDay: 0,
    isLeapMonth: false,
    direction: 'down',
    repeat: 'none',
    categoryId: 'life',
    pinned: false,
    archived: false,
    coverId: 'b_life_sage',
    customBgPath: '',
    remindDays: [0],
    remindTime: '09:00',
    note: '',
    checklist: [],
    createdAt: now,
    updatedAt: now,
    sortOrder: 0
  };
  return event;
}

/**
 * 本地库（RelationalStore / SQLite）。主进程与卡片进程都会打开它：
 * 卡片进程每次 onUpdateForm 直接读库重算天数，不依赖主进程写快照，
 * 所以改完日子只要让卡片刷新就一定是最新的。
 */
export class EventDatabase {
  private rdb: relationalStore.RdbStore | null = null;
  private opening: Promise<void> | null = null;

  async open(context: common.Context): Promise<void> {
    if (this.rdb) {
      return;
    }
    if (this.opening) {
      return this.opening;
    }
    this.opening = this.doOpen(context);
    try {
      await this.opening;
    } finally {
      this.opening = null;
    }
  }

  private async doOpen(context: common.Context): Promise<void> {
    const config: relationalStore.StoreConfig = {
      name: AppConstants.DB_NAME,
      securityLevel: relationalStore.SecurityLevel.S1
    };
    this.rdb = await relationalStore.getRdbStore(context, config);
    await this.createTables();
    await this.seedCategories();
  }

  private async createTables(): Promise<void> {
    if (!this.rdb) {
      return;
    }
    await this.rdb.executeSql(`
      CREATE TABLE IF NOT EXISTS event (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        target_date TEXT NOT NULL,
        end_date TEXT NOT NULL DEFAULT '',
        is_lunar INTEGER NOT NULL DEFAULT 0,
        lunar_year INTEGER NOT NULL DEFAULT 0,
        lunar_month INTEGER NOT NULL DEFAULT 0,
        lunar_day INTEGER NOT NULL DEFAULT 0,
        is_leap_month INTEGER NOT NULL DEFAULT 0,
        direction TEXT NOT NULL,
        repeat_rule TEXT NOT NULL,
        category_id TEXT NOT NULL,
        pinned INTEGER NOT NULL DEFAULT 0,
        archived INTEGER NOT NULL DEFAULT 0,
        cover_id TEXT NOT NULL,
        custom_bg_path TEXT NOT NULL DEFAULT '',
        remind_days TEXT NOT NULL DEFAULT '[]',
        remind_time TEXT NOT NULL DEFAULT '09:00',
        note TEXT NOT NULL DEFAULT '',
        checklist_json TEXT NOT NULL DEFAULT '[]',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      )
    `);
    await this.ensureChecklistColumn();
    await this.ensureEndDateColumn();
    await this.rdb.executeSql(`
      CREATE TABLE IF NOT EXISTS category (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        emoji TEXT NOT NULL,
        builtin INTEGER NOT NULL DEFAULT 0,
        sort_order INTEGER NOT NULL DEFAULT 0
      )
    `);
    await this.rdb.executeSql(`
      CREATE TABLE IF NOT EXISTS form_binding (
        form_id TEXT PRIMARY KEY,
        form_name TEXT NOT NULL,
        dimension INTEGER NOT NULL,
        primary_event_id TEXT NOT NULL DEFAULT '',
        secondary_event_id TEXT NOT NULL DEFAULT '',
        skin_id TEXT NOT NULL DEFAULT 'skin_cover',
        updated_at INTEGER NOT NULL DEFAULT 0
      )
    `);
    await this.rdb.executeSql(`
      CREATE TABLE IF NOT EXISTS pref (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )
    `);
  }

  private async ensureChecklistColumn(): Promise<void> {
    if (!this.rdb) {
      return;
    }
    let hasColumn: boolean = false;
    let rs: relationalStore.ResultSet | null = null;
    try {
      rs = await this.rdb.querySql('PRAGMA table_info(event)');
      while (rs.goToNextRow()) {
        const colName: string = rs.getString(rs.getColumnIndex('name'));
        if (colName === 'checklist_json') {
          hasColumn = true;
          break;
        }
      }
    } catch (_e) {
      hasColumn = false;
    } finally {
      if (rs) {
        rs.close();
      }
    }
    if (!hasColumn) {
      try {
        await this.rdb.executeSql("ALTER TABLE event ADD COLUMN checklist_json TEXT NOT NULL DEFAULT '[]'");
      } catch (_e) {
        // 已存在时忽略
      }
    }
  }

  private async ensureEndDateColumn(): Promise<void> {
    if (!this.rdb) {
      return;
    }
    let hasColumn: boolean = false;
    let rs: relationalStore.ResultSet | null = null;
    try {
      rs = await this.rdb.querySql('PRAGMA table_info(event)');
      while (rs.goToNextRow()) {
        const colName: string = rs.getString(rs.getColumnIndex('name'));
        if (colName === 'end_date') {
          hasColumn = true;
          break;
        }
      }
    } catch (_e) {
      hasColumn = false;
    } finally {
      if (rs) {
        rs.close();
      }
    }
    if (!hasColumn) {
      try {
        await this.rdb.executeSql("ALTER TABLE event ADD COLUMN end_date TEXT NOT NULL DEFAULT ''");
      } catch (_e) {
        // 已存在时忽略
      }
    }
  }

  private async seedCategories(): Promise<void> {
    const rows: Category[] = await this.listCategories();
    if (rows.length > 0) {
      return;
    }
    for (let i: number = 0; i < BUILTIN_CATEGORIES.length; i++) {
      const def = BUILTIN_CATEGORIES[i];
      const category: Category = {
        id: def.id, name: def.name, emoji: def.emoji, builtin: true, sortOrder: i
      };
      await this.upsertCategory(category);
    }
  }

  // ------------------------------------------------------------------ 事件

  private rowToEvent(rs: relationalStore.ResultSet): CountdownEvent {
    let remindDays: number[] = [0];
    try {
      const parsed: number[] = JSON.parse(rs.getString(rs.getColumnIndex('remind_days'))) as number[];
      if (parsed && parsed.length >= 0) {
        remindDays = parsed;
      }
    } catch (_e) {
      remindDays = [0];
    }
    let checklist: ChecklistItem[] = [];
    try {
      const clIdx: number = rs.getColumnIndex('checklist_json');
      if (clIdx >= 0) {
        const rawCl: string = rs.getString(clIdx);
        if (rawCl) {
          const parsedCl = JSON.parse(rawCl) as ChecklistItem[];
          if (Array.isArray(parsedCl)) {
            for (const item of parsedCl) {
              if (item && typeof item.text === 'string' && item.text.trim()) {
                checklist.push({
                  id: typeof item.id === 'string' && item.id ? item.id : newEventId(),
                  text: item.text.trim().substring(0, 60),
                  done: item.done === true
                });
              }
            }
          }
        }
      }
    } catch (_e) {
      checklist = [];
    }
    let endDate: string = '';
    try {
      const endIdx: number = rs.getColumnIndex('end_date');
      if (endIdx >= 0) {
        const rawEnd: string = rs.getString(endIdx);
        if (rawEnd && /^\d{4}-\d{2}-\d{2}$/.test(rawEnd)) {
          endDate = rawEnd;
        }
      }
    } catch (_e) {
      endDate = '';
    }
    const event: CountdownEvent = {
      id: rs.getString(rs.getColumnIndex('id')),
      title: rs.getString(rs.getColumnIndex('title')),
      targetDate: rs.getString(rs.getColumnIndex('target_date')),
      endDate: endDate,
      isLunar: rs.getLong(rs.getColumnIndex('is_lunar')) === 1,
      lunarYear: rs.getLong(rs.getColumnIndex('lunar_year')),
      lunarMonth: rs.getLong(rs.getColumnIndex('lunar_month')),
      lunarDay: rs.getLong(rs.getColumnIndex('lunar_day')),
      isLeapMonth: rs.getLong(rs.getColumnIndex('is_leap_month')) === 1,
      direction: rs.getString(rs.getColumnIndex('direction')) === 'up' ? 'up' : 'down',
      repeat: this.repeatOf(rs.getString(rs.getColumnIndex('repeat_rule'))),
      categoryId: rs.getString(rs.getColumnIndex('category_id')),
      pinned: rs.getLong(rs.getColumnIndex('pinned')) === 1,
      archived: rs.getLong(rs.getColumnIndex('archived')) === 1,
      coverId: rs.getString(rs.getColumnIndex('cover_id')),
      customBgPath: rs.getString(rs.getColumnIndex('custom_bg_path')),
      remindDays: remindDays,
      remindTime: rs.getString(rs.getColumnIndex('remind_time')),
      note: rs.getString(rs.getColumnIndex('note')),
      checklist: checklist,
      createdAt: rs.getLong(rs.getColumnIndex('created_at')),
      updatedAt: rs.getLong(rs.getColumnIndex('updated_at')),
      sortOrder: rs.getLong(rs.getColumnIndex('sort_order'))
    };
    return event;
  }

  private repeatOf(value: string): 'none' | 'weekly' | 'monthly' | 'yearly' {
    if (value === 'weekly' || value === 'monthly' || value === 'yearly') {
      return value;
    }
    return 'none';
  }

  async listEvents(includeArchived: boolean): Promise<CountdownEvent[]> {
    if (!this.rdb) {
      return [];
    }
    const predicates = new relationalStore.RdbPredicates('event');
    if (!includeArchived) {
      predicates.equalTo('archived', 0);
    }
    predicates.orderByAsc('created_at');
    const rs: relationalStore.ResultSet = await this.rdb.query(predicates);
    const out: CountdownEvent[] = [];
    try {
      while (rs.goToNextRow()) {
        out.push(this.rowToEvent(rs));
      }
    } finally {
      rs.close();
    }
    return out;
  }

  async getEvent(id: string): Promise<CountdownEvent | null> {
    if (!this.rdb || !id) {
      return null;
    }
    const predicates = new relationalStore.RdbPredicates('event');
    predicates.equalTo('id', id);
    const rs: relationalStore.ResultSet = await this.rdb.query(predicates);
    let out: CountdownEvent | null = null;
    try {
      if (rs.goToFirstRow()) {
        out = this.rowToEvent(rs);
      }
    } finally {
      rs.close();
    }
    return out;
  }

  async upsertEvent(event: CountdownEvent): Promise<void> {
    if (!this.rdb) {
      return;
    }
    const bucket: relationalStore.ValuesBucket = {
      id: event.id,
      title: event.title,
      target_date: event.targetDate,
      end_date: event.endDate || '',
      is_lunar: event.isLunar ? 1 : 0,
      lunar_year: event.lunarYear,
      lunar_month: event.lunarMonth,
      lunar_day: event.lunarDay,
      is_leap_month: event.isLeapMonth ? 1 : 0,
      direction: event.direction,
      repeat_rule: event.repeat,
      category_id: event.categoryId,
      pinned: event.pinned ? 1 : 0,
      archived: event.archived ? 1 : 0,
      cover_id: event.coverId,
      custom_bg_path: event.customBgPath,
      remind_days: JSON.stringify(event.remindDays),
      remind_time: event.remindTime,
      note: event.note,
      checklist_json: JSON.stringify(event.checklist || []),
      created_at: event.createdAt,
      updated_at: event.updatedAt,
      sort_order: event.sortOrder
    };
    await this.rdb.insert('event', bucket, relationalStore.ConflictResolution.ON_CONFLICT_REPLACE);
  }

  async deleteEvent(id: string): Promise<void> {
    if (!this.rdb) {
      return;
    }
    const predicates = new relationalStore.RdbPredicates('event');
    predicates.equalTo('id', id);
    await this.rdb.delete(predicates);
  }

  // ------------------------------------------------------------------ 分类

  async listCategories(): Promise<Category[]> {
    if (!this.rdb) {
      return [];
    }
    const predicates = new relationalStore.RdbPredicates('category');
    predicates.orderByAsc('sort_order');
    const rs: relationalStore.ResultSet = await this.rdb.query(predicates);
    const out: Category[] = [];
    try {
      while (rs.goToNextRow()) {
        const category: Category = {
          id: rs.getString(rs.getColumnIndex('id')),
          name: rs.getString(rs.getColumnIndex('name')),
          emoji: rs.getString(rs.getColumnIndex('emoji')),
          builtin: rs.getLong(rs.getColumnIndex('builtin')) === 1,
          sortOrder: rs.getLong(rs.getColumnIndex('sort_order'))
        };
        out.push(category);
      }
    } finally {
      rs.close();
    }
    return out;
  }

  async upsertCategory(category: Category): Promise<void> {
    if (!this.rdb) {
      return;
    }
    const bucket: relationalStore.ValuesBucket = {
      id: category.id,
      name: category.name,
      emoji: category.emoji,
      builtin: category.builtin ? 1 : 0,
      sort_order: category.sortOrder
    };
    await this.rdb.insert('category', bucket, relationalStore.ConflictResolution.ON_CONFLICT_REPLACE);
  }

  async deleteCategory(id: string): Promise<void> {
    if (!this.rdb) {
      return;
    }
    const predicates = new relationalStore.RdbPredicates('category');
    predicates.equalTo('id', id);
    await this.rdb.delete(predicates);
  }

  // ------------------------------------------------------------------ 桌面卡片绑定

  private rowToBinding(rs: relationalStore.ResultSet): CardBinding {
    const binding: CardBinding = {
      formId: rs.getString(rs.getColumnIndex('form_id')),
      formName: rs.getString(rs.getColumnIndex('form_name')),
      dimension: rs.getLong(rs.getColumnIndex('dimension')),
      primaryEventId: rs.getString(rs.getColumnIndex('primary_event_id')),
      secondaryEventId: rs.getString(rs.getColumnIndex('secondary_event_id')),
      skinId: rs.getString(rs.getColumnIndex('skin_id')),
      updatedAt: rs.getLong(rs.getColumnIndex('updated_at'))
    };
    return binding;
  }

  async listBindings(): Promise<CardBinding[]> {
    if (!this.rdb) {
      return [];
    }
    const predicates = new relationalStore.RdbPredicates('form_binding');
    const rs: relationalStore.ResultSet = await this.rdb.query(predicates);
    const out: CardBinding[] = [];
    try {
      while (rs.goToNextRow()) {
        out.push(this.rowToBinding(rs));
      }
    } finally {
      rs.close();
    }
    return out;
  }

  async getBinding(formId: string): Promise<CardBinding | null> {
    if (!this.rdb || !formId) {
      return null;
    }
    const predicates = new relationalStore.RdbPredicates('form_binding');
    predicates.equalTo('form_id', formId);
    const rs: relationalStore.ResultSet = await this.rdb.query(predicates);
    let out: CardBinding | null = null;
    try {
      if (rs.goToFirstRow()) {
        out = this.rowToBinding(rs);
      }
    } finally {
      rs.close();
    }
    return out;
  }

  async upsertBinding(binding: CardBinding): Promise<void> {
    if (!this.rdb) {
      return;
    }
    const bucket: relationalStore.ValuesBucket = {
      form_id: binding.formId,
      form_name: binding.formName,
      dimension: binding.dimension,
      primary_event_id: binding.primaryEventId,
      secondary_event_id: binding.secondaryEventId,
      skin_id: binding.skinId,
      updated_at: binding.updatedAt
    };
    await this.rdb.insert('form_binding', bucket, relationalStore.ConflictResolution.ON_CONFLICT_REPLACE);
  }

  async deleteBinding(formId: string): Promise<void> {
    if (!this.rdb) {
      return;
    }
    const predicates = new relationalStore.RdbPredicates('form_binding');
    predicates.equalTo('form_id', formId);
    await this.rdb.delete(predicates);
  }

  // ------------------------------------------------------------------ 键值偏好

  async getPref(key: string, fallback: string): Promise<string> {
    if (!this.rdb) {
      return fallback;
    }
    const predicates = new relationalStore.RdbPredicates('pref');
    predicates.equalTo('key', key);
    const rs: relationalStore.ResultSet = await this.rdb.query(predicates);
    let out: string = fallback;
    try {
      if (rs.goToFirstRow()) {
        out = rs.getString(rs.getColumnIndex('value'));
      }
    } finally {
      rs.close();
    }
    return out;
  }

  async setPref(key: string, value: string): Promise<void> {
    if (!this.rdb) {
      return;
    }
    const bucket: relationalStore.ValuesBucket = { key: key, value: value };
    await this.rdb.insert('pref', bucket, relationalStore.ConflictResolution.ON_CONFLICT_REPLACE);
  }

  // ------------------------------------------------------------------ 设置

  async loadSettings(): Promise<AppSettings> {
    const raw: string = await this.getPref(SETTINGS_KEY, '');
    const defaults: AppSettings = defaultSettings();
    if (!raw) {
      return defaults;
    }
    try {
      const parsed = JSON.parse(raw) as AppSettings;
      const merged: AppSettings = {
        defaultRemindTime: parsed.defaultRemindTime || defaults.defaultRemindTime,
        countFrom: parsed.countFrom === 'day0' ? 'day0' : 'day1',
        leapDayRule: parsed.leapDayRule === 'mar1' ? 'mar1' : 'feb28',
        weekStart: parsed.weekStart === 'sun' ? 'sun' : 'mon',
        accent: parsed.accent || defaults.accent,
        themeMode: parsed.themeMode || defaults.themeMode,
        pro: parsed.pro === true,
        privacyAccepted: parsed.privacyAccepted === true,
        guideDismissed: parsed.guideDismissed === true,
        guideShownOnce: parsed.guideShownOnce === true,
        cardSkin1x2: parsed.cardSkin1x2 || defaults.cardSkin1x2,
        cardSkin2x2: parsed.cardSkin2x2 || defaults.cardSkin2x2,
        cardSkin2x4: parsed.cardSkin2x4 || defaults.cardSkin2x4,
        defaultCoverId: typeof parsed.defaultCoverId === 'string' ? parsed.defaultCoverId : '',
        pinHash: typeof parsed.pinHash === 'string' ? parsed.pinHash : ''
      };
      return merged;
    } catch (e) {
      hilog.warn(0x0001, TAG, 'settings broken, reset: %{public}s', JSON.stringify(e));
      return defaults;
    }
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    await this.setPref(SETTINGS_KEY, JSON.stringify(settings));
  }
}
