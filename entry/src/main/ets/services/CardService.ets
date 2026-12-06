import { common, Want } from '@kit.AbilityKit';
import { formBindingData, formInfo, formProvider } from '@kit.FormKit';
import { preferences } from '@kit.ArkData';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { AppConstants } from '../common/Constants';
import { AppSettings, CardBinding, CountdownEvent, EventView } from '../common/Types';
import { compareEvents, computeView, formatShortDate, todayLocal } from '../model/DateCalc';
import { SolarDate } from '../model/LunarCalendar';
import { COVER_INK_DARK, COVER_INK_LIGHT, COVER_INK_MUTED } from '../components/CoverPainter';
import { cardSkinById, coverById, emojiOfCategory } from '../model/Covers';
import { defaultSettings, EventDatabase } from '../data/EventDatabase';

const TAG: string = 'MomentCard';

/** 注入卡片页面的数据。全部是基础类型：卡片侧用 @LocalStorageProp 逐个接收。 */
export interface CardPayload {
  loading: boolean;
  hasData: boolean;
  title: string;
  /** 标题前的动词：距 / 空 */
  caption: string;
  numberText: string;
  unitText: string;
  dateText: string;
  subText: string;
  coverId: string;
  /** 封面上的文字色 */
  ink: string;
  muted: boolean;
  isToday: boolean;
  /** 1×2 卡分类标识，卡片侧按资源色表解析深浅色 */
  categoryId: string;
  /** 1×2 卡的数字色，兼容旧快照 */
  accentHex: string;
  emoji: string;
  eventId: string;
  hasSecond: boolean;
  caption2: string;
  title2: string;
  number2: string;
  unit2: string;
  date2: string;
  sub2: string;
  eventId2: string;
  muted2: boolean;
  skinId: string;
  skinKind: string;
  /** 皮肤固定指定的封面（如「星夜」）；「跟随封面」时为空 */
  skinCoverId: string;
  skinColorA: string;
  skinColorB: string;
  skinInk: string;
}

/** 1×2 卡的数字色：按分类取一个在白底上对比度 ≥ 4.5 的深色。 */
function categoryColor(categoryId: string): string {
  if (categoryId === 'exam') {
    return '#4361EE';
  }
  if (categoryId === 'love') {
    return '#C22B5A';
  }
  if (categoryId === 'bday') {
    return '#C2417A';
  }
  if (categoryId === 'fest') {
    return '#C21F26';
  }
  if (categoryId === 'work') {
    return '#B86E00';
  }
  if (categoryId === 'trip') {
    return '#1F6FB8';
  }
  if (categoryId === 'goal') {
    return '#1F7A4D';
  }
  return '#4F7D3A';
}

export function emptyPayload(): CardPayload {
  const payload: CardPayload = {
    loading: true, hasData: false, title: '', caption: '', numberText: '', unitText: '', dateText: '', subText: '',
    coverId: 'b_exam_night', ink: COVER_INK_LIGHT, muted: false, isToday: false, categoryId: 'exam',
    accentHex: '#3651D4', emoji: '', eventId: '',
    hasSecond: false, caption2: '', title2: '', number2: '', unit2: '', date2: '', sub2: '', eventId2: '', muted2: false,
    skinId: 'skin_cover', skinKind: 'cover', skinCoverId: '', skinColorA: '#FFFFFF', skinColorB: '#FFFFFF',
    skinInk: COVER_INK_LIGHT
  };
  return payload;
}

function inkOf(coverId: string, muted: boolean = false): string {
  if (muted) {
    return COVER_INK_MUTED;
  }
  return coverById(coverId).fg === 'dark' ? COVER_INK_DARK : COVER_INK_LIGHT;
}

function prefixOfView(view: EventView): string {
  return view.state === 'up' ? '已' : '距';
}

function subLine(view: EventView): string {
  if (view.state === 'today') {
    return '就是今天';
  }
  if (view.state === 'past') {
    return `已过 ${view.days} 天`;
  }
  if (view.state === 'up') {
    return view.lunarText ? `农历 ${view.lunarText}` : '正数日';
  }
  return view.lunarText ? `农历 ${view.lunarText}` : view.dateText.substring(11);
}

export class CardService {
  private static db: EventDatabase = new EventDatabase();

  /** 卡片进程与主进程共用同一个库；谁先到谁打开。 */
  static async database(context: common.Context): Promise<EventDatabase> {
    await CardService.db.open(context);
    return CardService.db;
  }

  static viewsOf(events: CountdownEvent[], settings: AppSettings, today: SolarDate): EventView[] {
    const out: EventView[] = [];
    for (const event of events) {
      if (event.archived) {
        continue;
      }
      out.push(computeView(event, today, settings.countFrom, settings.leapDayRule));
    }
    return out;
  }

  /** 卡片默认展示的日子：置顶优先，其后按生效日期由近到远，跳过已过期。 */
  static orderedViews(views: EventView[]): EventView[] {
    const sorted: EventView[] = views.slice();
    sorted.sort(compareEvents);
    const out: EventView[] = [];
    for (const view of sorted) {
      if (view.state !== 'past') {
        out.push(view);
      }
    }
    for (const view of sorted) {
      if (view.state === 'past') {
        out.push(view);
      }
    }
    return out;
  }

  static formDimensionOf(formName: string): number {
    if (formName === AppConstants.FORM_NAME_1X2) {
      return 1;
    }
    return formName === AppConstants.FORM_NAME_2X4 ? 3 : 2;
  }

  static newBinding(formId: string, formName: string, dimension: number): CardBinding {
    const binding: CardBinding = {
      formId: formId,
      formName: formName,
      dimension: dimension,
      primaryEventId: '',
      secondaryEventId: '',
      skinId: '',
      updatedAt: Date.now()
    };
    return binding;
  }

  /** 把绑定解析成要下发的数据。绑定指向的日子被删 / 被归档时，回落到最近的日子。 */
  static buildPayload(binding: CardBinding | null, formName: string, dimension: number,
    events: CountdownEvent[], settings: AppSettings, today: SolarDate): CardPayload {
    const payload: CardPayload = emptyPayload();
    payload.loading = false;
    const ordered: EventView[] = CardService.orderedViews(CardService.viewsOf(events, settings, today));
    let primary: EventView | null = null;
    let secondary: EventView | null = null;
    if (binding && binding.primaryEventId) {
      for (const view of ordered) {
        if (view.event.id === binding.primaryEventId) {
          primary = view;
        }
      }
    }
    if (!primary && ordered.length > 0) {
      primary = ordered[0];
    }
    if (dimension === 3) {
      if (binding && binding.secondaryEventId && binding.secondaryEventId !== binding.primaryEventId) {
        for (const view of ordered) {
          if (view.event.id === binding.secondaryEventId) {
            secondary = view;
          }
        }
      }
      if (!secondary) {
        for (const view of ordered) {
          if (!primary || view.event.id !== primary.event.id) {
            secondary = view;
            break;
          }
        }
      }
    }
    payload.hasData = primary !== null;
    if (primary) {
      const event: CountdownEvent = primary.event;
      payload.title = event.title;
      payload.caption = prefixOfView(primary);
      payload.numberText = primary.numberText;
      payload.unitText = primary.state === 'today' ? '' : primary.unitText;
      payload.dateText = formatShortDate(primary.occurrence);
      payload.subText = subLine(primary);
      payload.coverId = event.coverId;
      payload.muted = primary.state === 'past';
      payload.ink = inkOf(event.coverId, payload.muted);
      payload.isToday = primary.state === 'today';
      payload.categoryId = event.categoryId;
      payload.accentHex = categoryColor(event.categoryId);
      payload.emoji = emojiOfCategory(event.categoryId, '');
      payload.eventId = event.id;
    } else {
      payload.title = '还没有日子';
      payload.subText = '点这里新建一个';
    }
    if (secondary) {
      payload.hasSecond = true;
      payload.caption2 = prefixOfView(secondary);
      payload.title2 = secondary.event.title;
      payload.number2 = secondary.numberText;
      payload.unit2 = secondary.state === 'today' ? '' : secondary.unitText;
      payload.date2 = formatShortDate(secondary.occurrence);
      payload.sub2 = subLine(secondary);
      payload.eventId2 = secondary.event.id;
      payload.muted2 = secondary.state === 'past';
    }
    let skinId: string = binding && binding.skinId ? binding.skinId : '';
    if (!skinId) {
      skinId = dimension === 1 ? settings.cardSkin1x2 : (dimension === 3 ? settings.cardSkin2x4 : settings.cardSkin2x2);
    }
    const skin = cardSkinById(skinId);
    payload.skinId = skin.id;
    payload.skinKind = skin.kind;
    payload.skinCoverId = skin.coverId;
    payload.skinColorA = skin.colors.length > 0 ? skin.colors[0] : '';
    payload.skinColorB = skin.colors.length > 1 ? skin.colors[1] : '';
    // 「跟随封面」时文字色跟着事件封面（及过期灰阶态）走，否则按皮肤声明
    payload.skinInk = skin.kind === 'cover'
      ? inkOf(skin.coverId !== '' ? skin.coverId : payload.coverId, payload.muted && skin.coverId === '')
      : (skin.fg === 'dark' ? COVER_INK_DARK : COVER_INK_LIGHT);
    return payload;
  }

  static bindingData(payload: CardPayload): formBindingData.FormBindingData {
    return formBindingData.createFormBindingData(payload);
  }

  /** 读库 → 重算 → 推给指定卡片。卡片进程的 onAddForm / onUpdateForm / 主进程改完日子都走这里。 */
  static async renderForm(context: common.Context, formId: string, formName: string, dimension: number): Promise<void> {
    let binding: CardBinding | null = null;
    let events: CountdownEvent[] = [];
    let settings: AppSettings = defaultSettings();
    try {
      const db: EventDatabase = await CardService.database(context);
      binding = await db.getBinding(formId);
      if (!binding) {
        binding = CardService.newBinding(formId, formName, dimension);
        await db.upsertBinding(binding);
      }
      // 绑定里记着这张卡片当初添加时的尺寸，以它为准（onUpdateForm 只给 formId）
      const boundName: string = binding.formName;
      const boundDimension: number = binding.dimension;
      events = await db.listEvents(false);
      settings = await db.loadSettings();
      const payload: CardPayload =
        CardService.buildPayload(binding, boundName, boundDimension, events, settings, todayLocal());
      await formProvider.updateForm(formId, CardService.bindingData(payload));
    } catch (e) {
      hilog.warn(0x0001, TAG, 'render failed id=%{public}s name=%{public}s bound=%{public}s: %{public}s',
        formId, formName, binding ? `${binding.formName}/${binding.dimension}` : 'none', JSON.stringify(e));
      throw e as Error;
    }
  }

  /** 只知道 formId 时（onUpdateForm）：先查绑定拿卡片名，没有绑定就按默认 2×2 处理。 */
  static async renderFormById(context: common.Context, formId: string): Promise<void> {
    const db: EventDatabase = await CardService.database(context);
    const binding: CardBinding | null = await db.getBinding(formId);
    const formName: string = binding && binding.formName ? binding.formName : AppConstants.FORM_NAME_2X2;
    const dimension: number = binding ? binding.dimension : CardService.formDimensionOf(formName);
    await CardService.renderForm(context, formId, formName, dimension);
  }

  /**
   * 卡片编辑页保存：绑定写库后立刻刷新被编辑的卡片和预览区的卡片。
   * 预览卡片的 id 是临时的，给它写一份同样的绑定，预览才能跟着变。
   */
  static async applySelection(context: common.Context, formIds: string[], binding: CardBinding,
    events: CountdownEvent[], settings: AppSettings): Promise<void> {
    const db: EventDatabase = await CardService.database(context);
    for (const formId of formIds) {
      if (!formId) {
        continue;
      }
      const copy: CardBinding = {
        formId: formId,
        formName: binding.formName,
        dimension: binding.dimension,
        primaryEventId: binding.primaryEventId,
        secondaryEventId: binding.secondaryEventId,
        skinId: binding.skinId,
        updatedAt: binding.updatedAt
      };
      await db.upsertBinding(copy);
      const payload: CardPayload = CardService.buildPayload(copy, copy.formName, copy.dimension, events, settings, todayLocal());
      await formProvider.updateForm(formId, CardService.bindingData(payload));
    }
  }

  /** 卡片上的 ⇄：换到列表里的下一个日子并记住。 */
  static async cycleEvent(context: common.Context, formId: string, slot: string, step: number): Promise<void> {
    const db: EventDatabase = await CardService.database(context);
    const binding: CardBinding | null = await db.getBinding(formId);
    if (!binding) {
      return;
    }
    const events: CountdownEvent[] = await db.listEvents(false);
    const settings: AppSettings = await db.loadSettings();
    const ordered: EventView[] = CardService.orderedViews(CardService.viewsOf(events, settings, todayLocal()));
    if (ordered.length === 0) {
      return;
    }
    const useSecondary: boolean = slot === 'secondary' && binding.dimension === 3;
    const currentId: string = useSecondary ? binding.secondaryEventId : binding.primaryEventId;
    let index: number = 0;
    for (let i: number = 0; i < ordered.length; i++) {
      if (ordered[i].event.id === currentId) {
        index = i;
      }
    }
    const next: EventView = ordered[(index + step + ordered.length * 2) % ordered.length];
    const updated: CardBinding = {
      formId: binding.formId,
      formName: binding.formName,
      dimension: binding.dimension,
      primaryEventId: useSecondary ? binding.primaryEventId : next.event.id,
      secondaryEventId: useSecondary ? next.event.id : binding.secondaryEventId,
      skinId: binding.skinId,
      updatedAt: Date.now()
    };
    await db.upsertBinding(updated);
    await CardService.renderForm(context, formId, binding.formName, binding.dimension);
  }

  static async removeForm(context: common.Context, formId: string): Promise<void> {
    const db: EventDatabase = await CardService.database(context);
    await db.deleteBinding(formId);
  }

  /**
   * 主进程每次改动日子后调用：把「最近的日子」写进 Preferences 供新卡片首帧立刻有内容，
   * 再让卡片进程把桌面上所有卡片重算一遍。任何一步失败都不影响主流程。
   */
  static async syncFromApp(context: common.UIAbilityContext, events: CountdownEvent[], settings: AppSettings): Promise<void> {
    try {
      const snapshot: CardPayload = CardService.buildPayload(null, AppConstants.FORM_NAME_2X2, 2, events, settings, todayLocal());
      const prefs: preferences.Preferences =
        preferences.getPreferencesSync(context, { name: AppConstants.PREFS_NAME });
      prefs.putSync(AppConstants.CARD_DEFAULTS_KEY, JSON.stringify(snapshot));
      prefs.flush().catch((e: Error) => {
        hilog.warn(0x0001, TAG, 'flush snapshot failed: %{public}s', e.message);
      });
    } catch (e) {
      hilog.warn(0x0001, TAG, 'write snapshot failed: %{public}s', JSON.stringify(e));
    }
    try {
      const count: number = await formProvider.reloadAllForms(context);
      hilog.info(0x0001, TAG, 'reload forms: %{public}d', count);
    } catch (e) {
      hilog.warn(0x0001, TAG, 'reloadAllForms failed (no card yet?): %{public}s', JSON.stringify(e));
    }
  }

  static readDefaultsSnapshot(context: common.Context): CardPayload {
    try {
      const prefs: preferences.Preferences =
        preferences.getPreferencesSync(context, { name: AppConstants.PREFS_NAME });
      const raw: string = prefs.getSync(AppConstants.CARD_DEFAULTS_KEY, '') as string;
      if (!raw) {
        return emptyPayload();
      }
      const parsed = JSON.parse(raw) as CardPayload;
      if (!parsed || typeof parsed.title !== 'string') {
        return emptyPayload();
      }
      const payload: CardPayload = emptyPayload();
      payload.loading = false;
      payload.hasData = parsed.hasData === true;
      payload.title = parsed.title;
      payload.caption = parsed.caption || '';
      payload.numberText = parsed.numberText || '';
      payload.unitText = parsed.unitText || '';
      payload.dateText = parsed.dateText || '';
      payload.subText = parsed.subText || '';
      payload.coverId = parsed.coverId || 'b_exam_night';
      payload.ink = parsed.ink || '#FFFFFF';
      payload.muted = parsed.muted === true;
      payload.isToday = parsed.isToday === true;
      payload.categoryId = parsed.categoryId || 'exam';
      payload.accentHex = parsed.accentHex || '#3651D4';
      payload.emoji = parsed.emoji || '';
      payload.eventId = parsed.eventId || '';
      payload.hasSecond = parsed.hasSecond === true;
      payload.caption2 = parsed.caption2 || '';
      payload.title2 = parsed.title2 || '';
      payload.number2 = parsed.number2 || '';
      payload.unit2 = parsed.unit2 || '';
      payload.date2 = parsed.date2 || '';
      payload.sub2 = parsed.sub2 || '';
      payload.eventId2 = parsed.eventId2 || '';
      payload.muted2 = parsed.muted2 === true;
      payload.skinId = parsed.skinId || 'skin_cover';
      payload.skinKind = parsed.skinKind || 'cover';
      payload.skinCoverId = parsed.skinCoverId || '';
      payload.skinColorA = parsed.skinColorA || '';
      payload.skinColorB = parsed.skinColorB || '';
      payload.skinInk = parsed.skinInk || '#FFFFFF';
      return payload;
    } catch (_e) {
      return emptyPayload();
    }
  }

  /** 从 onAddForm 的 want 里取卡片名与规格；取不到时按默认 2×2 处理。 */
  static formNameOf(want: Want): string {
    const name: Object | undefined = want.parameters
      ? want.parameters[formInfo.FormParam.NAME_KEY] : undefined;
    return typeof name === 'string' ? name : AppConstants.FORM_NAME_2X2;
  }

  static formIdOf(want: Want): string {
    const id: Object | undefined = want.parameters
      ? want.parameters[formInfo.FormParam.IDENTITY_KEY] : undefined;
    return typeof id === 'string' ? id : '';
  }
}
