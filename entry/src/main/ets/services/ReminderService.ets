import { common } from '@kit.AbilityKit';
import { notificationManager } from '@kit.NotificationKit';
import { reminderAgentManager } from '@kit.BackgroundTasksKit';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { BusinessError } from '@kit.BasicServicesKit';
import { AppConstants } from '../common/Constants';
import { AppSettings, CountdownEvent } from '../common/Types';
import { addMonths, formatDisplayDate, resolveOccurrence, todayLocal } from '../model/DateCalc';
import { SolarDate, fromDayNumber, toDayNumber } from '../model/LunarCalendar';

const TAG: string = 'MomentReminder';
/** 自己的通知渠道，用户可以在系统设置里单独关掉「日子提醒」 */
const SLOT_ID: number = 1001;

interface PlannedReminder {
  event: CountdownEvent;
  /** 触发时刻（设备本地时间的毫秒时间戳） */
  fireAt: number;
  /** 提前几天：0 = 当天 */
  offsetDay: number;
  occurrence: SolarDate;
}

function parseTime(text: string): number[] {
  const parts: string[] = text.split(':');
  const hour: number = Number(parts[0]);
  const minute: number = parts.length > 1 ? Number(parts[1]) : 0;
  return [Number.isFinite(hour) ? Math.max(0, Math.min(23, hour)) : 9,
    Number.isFinite(minute) ? Math.max(0, Math.min(59, minute)) : 0];
}

function localMs(date: SolarDate, hour: number, minute: number): number {
  return new Date(date.year, date.month - 1, date.day, hour, minute, 0).getTime();
}

/**
 * 代理提醒：系统级的离线通知，应用不运行也会按时弹。
 *
 * 配额策略（系统上限 64 条）：每个日子只为「下一次」的每个提醒档位各排一条，
 * 按触发时间从近到远排，排满即止；应用每次回到前台都整体重排，过期的自动让位。
 */
export class ReminderService {
  static async isNotificationEnabled(): Promise<boolean> {
    try {
      return await notificationManager.isNotificationEnabled();
    } catch (_e) {
      return false;
    }
  }

  /** 首次开启提醒时弹系统授权框。用户拒绝返回 false，不打断保存流程。 */
  static async requestEnable(context: common.UIAbilityContext): Promise<boolean> {
    if (await ReminderService.isNotificationEnabled()) {
      return true;
    }
    try {
      await notificationManager.requestEnableNotification(context);
    } catch (e) {
      hilog.info(0x0001, TAG, 'notification not enabled: %{public}s', JSON.stringify(e));
    }
    return ReminderService.isNotificationEnabled();
  }

  private static async ensureSlot(): Promise<void> {
    const slot: notificationManager.NotificationSlot = {
      notificationType: notificationManager.SlotType.SERVICE_INFORMATION,
      desc: '倒数日与纪念日的提醒',
      vibrationEnabled: true
    };
    try {
      await reminderAgentManager.addNotificationSlot(slot);
    } catch (e) {
      // 已添加过会报错，忽略
      hilog.debug(0x0001, TAG, 'addNotificationSlot: %{public}s', JSON.stringify(e));
    }
  }

  /** 正数日只在每年纪念日提醒：取今天或之后的第一个周年。 */
  private static anniversaryOf(event: CountdownEvent, today: SolarDate): SolarDate | null {
    const baseParts: string[] = event.targetDate.split('-');
    const base: SolarDate = {
      year: Number(baseParts[0]), month: Number(baseParts[1]), day: Number(baseParts[2])
    };
    for (let i: number = 0; i < 3; i++) {
      const candidate: SolarDate = addMonths(base, (today.year + i - base.year) * 12);
      if (toDayNumber(candidate) >= toDayNumber(today)) {
        return candidate;
      }
    }
    return null;
  }

  /** 排出所有日子未来要触发的提醒，已按触发时间排序并截到配额内。 */
  static plan(events: CountdownEvent[], settings: AppSettings, now: number): PlannedReminder[] {
    const today: SolarDate = todayLocal();
    const out: PlannedReminder[] = [];
    for (const event of events) {
      if (event.archived || event.remindDays.length === 0) {
        continue;
      }
      let occurrence: SolarDate | null = resolveOccurrence(event, today, settings.leapDayRule);
      if (event.direction === 'up') {
        occurrence = event.repeat === 'yearly' ? ReminderService.anniversaryOf(event, today) : null;
      }
      if (!occurrence) {
        continue;
      }
      const time: number[] = parseTime(event.remindTime || settings.defaultRemindTime);
      for (const offsetDay of event.remindDays) {
        const fireDay: SolarDate = fromDayNumber(toDayNumber(occurrence) - offsetDay);
        const fireAt: number = localMs(fireDay, time[0], time[1]);
        if (fireAt <= now) {
          continue;
        }
        out.push({ event: event, fireAt: fireAt, offsetDay: offsetDay, occurrence: occurrence });
      }
    }
    out.sort((a: PlannedReminder, b: PlannedReminder) => a.fireAt - b.fireAt);
    return out.slice(0, AppConstants.MAX_REMINDERS);
  }

  /** 整体重排。返回实际登记的条数；通知未授权时直接返回 0。 */
  static async reschedule(context: common.Context, events: CountdownEvent[], settings: AppSettings): Promise<number> {
    if (!(await ReminderService.isNotificationEnabled())) {
      return 0;
    }
    try {
      await reminderAgentManager.cancelAllReminders();
    } catch (e) {
      hilog.debug(0x0001, TAG, 'cancelAllReminders: %{public}s', JSON.stringify(e));
    }
    await ReminderService.ensureSlot();
    const plan: PlannedReminder[] = ReminderService.plan(events, settings, Date.now());
    let published: number = 0;
    for (const item of plan) {
      const fire: Date = new Date(item.fireAt);
      const isToday: boolean = item.offsetDay === 0;
      const title: string = isToday ? `就是今天 · ${item.event.title}` : item.event.title;
      const content: string = isToday
        ? `${formatDisplayDate(item.occurrence)}，别忘了`
        : `还有 ${item.offsetDay} 天 · ${formatDisplayDate(item.occurrence)}`;
      const request: reminderAgentManager.ReminderRequestCalendar = {
        reminderType: reminderAgentManager.ReminderType.REMINDER_TYPE_CALENDAR,
        dateTime: {
          year: fire.getFullYear(),
          month: fire.getMonth() + 1,
          day: fire.getDate(),
          hour: fire.getHours(),
          minute: fire.getMinutes(),
          second: 0
        },
        title: title,
        content: content,
        expiredContent: '这个日子已经过了',
        notificationId: published + 1,
        tapDismissed: true,
        autoDeletedTime: item.fireAt + 24 * 60 * 60 * 1000,
        actionButton: [{
          title: '知道了',
          type: reminderAgentManager.ActionButtonType.ACTION_BUTTON_TYPE_CLOSE
        }],
        wantAgent: {
          pkgName: AppConstants.BUNDLE_NAME,
          abilityName: 'EntryAbility',
          parameters: { menuCode: 'event', eventId: item.event.id }
        }
      };
      try {
        await reminderAgentManager.publishReminder(request);
        published++;
      } catch (e) {
        const code: number | undefined = (e as BusinessError)?.code;
        hilog.warn(0x0001, TAG, 'publishReminder failed code=%{public}d', code ?? 0);
        // 配额用完或系统拒绝：后面的不再尝试，下次回前台再重排
        break;
      }
    }
    hilog.info(0x0001, TAG, 'reminders planned=%{public}d published=%{public}d', plan.length, published);
    return published;
  }
}
