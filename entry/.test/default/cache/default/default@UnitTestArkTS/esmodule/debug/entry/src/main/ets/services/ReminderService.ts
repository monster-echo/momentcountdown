import type common from "@ohos:app.ability.common";
import notificationManager from "@ohos:notificationManager";
import reminderAgentManager from "@ohos:reminderAgentManager";
import hilog from "@ohos:hilog";
import type { BusinessError } from "@ohos:base";
import { AppConstants } from "@normalized:N&&&entry/src/main/ets/common/Constants&";
import type { AppSettings, CountdownEvent } from '../common/Types';
import { addMonths, formatDisplayDate, resolveOccurrence, todayLocal } from "@normalized:N&&&entry/src/main/ets/model/DateCalc&";
import { fromDayNumber, toDayNumber } from "@normalized:N&&&entry/src/main/ets/model/LunarCalendar&";
import type { SolarDate } from "@normalized:N&&&entry/src/main/ets/model/LunarCalendar&";
class BjcCov {
    coverage: {
        [key: string]: string | number;
    };
    constructor(covData: object) {
        const gcv = "__coverage__";
        let coverage = globalThis[gcv] || (globalThis[gcv] = {});
        if (!coverage[covData.path] && true) {
            coverage[covData.path] = covData;
        }
        this.coverage = coverage[covData.path];
    }
    instrumentFunction(func: number) {
        this.coverage.functions[func].count++;
        this.coverage.functions[func].regions[0].count++;
    }
    instrumentRegion(func: number, region: number) {
        this.coverage.functions[func].regions[region].count++;
    }
    instrumentReturn(func: number, retIdx: number) {
        this.coverage.functions[func].returnes[retIdx].count++;
    }
    instrumentBranch(func: number, branch: number, trueOrFalse: boolean) {
        if (trueOrFalse) {
            this.coverage.functions[func].branches[branch].trueCount++;
            for (let r of Object.values(this.coverage.functions[func].branches[branch].group)) {
                if (r !== branch) {
                    this.coverage.functions[func].branches[r as number].falseCount++;
                }
            }
        }
        else {
            this.coverage.functions[func].branches[branch].falseCount++;
        }
    }
}
let bjccovmwzrwrcq = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/services/ReminderService.ets", hash: "e0b5e9fdf41f35f80ce3f5efdc3917aa2ec76d2e92d6daa07add82abbba35426", lineCnt: 182, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "parseTime", count: 0, regions: { 0: { startLoc: { line: 24, col: 1 }, endLoc: { line: 30, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 25, col: 3 }, endLoc: { line: 30, col: 2 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 27, col: 26 }, endLoc: { line: 27, col: 65 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 28, col: 11 }, endLoc: { line: 28, col: 70 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 29, col: 5 }, endLoc: { line: 29, col: 68 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 0 }, 1: { name: "localMs", count: 0, regions: { 0: { startLoc: { line: 32, col: 1 }, endLoc: { line: 34, col: 2 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 33, col: 3 }, endLoc: { line: 34, col: 2 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 }, 2: { name: "ReminderService.isNotificationEnabled", count: 0, regions: { 0: { startLoc: { line: 43, col: 3 }, endLoc: { line: 49, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 44, col: 9 }, endLoc: { line: 46, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 46, col: 7 }, endLoc: { line: 48, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "ReminderService.requestEnable", count: 0, regions: { 0: { startLoc: { line: 52, col: 3 }, endLoc: { line: 62, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 53, col: 56 }, endLoc: { line: 55, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 56, col: 9 }, endLoc: { line: 58, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 58, col: 7 }, endLoc: { line: 60, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 61, col: 5 }, endLoc: { line: 62, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 53, col: 9 }, endLoc: { line: 53, col: 54 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 3 }, 4: { name: "ReminderService.ensureSlot", count: 0, regions: { 0: { startLoc: { line: 64, col: 3 }, endLoc: { line: 76, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 70, col: 9 }, endLoc: { line: 72, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 72, col: 7 }, endLoc: { line: 75, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 4 }, 5: { name: "ReminderService.anniversaryOf", count: 0, regions: { 0: { startLoc: { line: 79, col: 3 }, endLoc: { line: 91, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 84, col: 5 }, endLoc: { line: 89, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 86, col: 57 }, endLoc: { line: 88, col: 8 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 90, col: 5 }, endLoc: { line: 91, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 86, col: 11 }, endLoc: { line: 86, col: 55 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 5 }, 6: { name: "ReminderService.plan", count: 0, regions: { 0: { startLoc: { line: 94, col: 3 }, endLoc: { line: 120, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 97, col: 5 }, endLoc: { line: 117, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 98, col: 60 }, endLoc: { line: 100, col: 8 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 102, col: 37 }, endLoc: { line: 104, col: 8 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 105, col: 24 }, endLoc: { line: 107, col: 8 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 109, col: 7 }, endLoc: { line: 116, col: 8 }, count: 0, ignored: 0 }, 6: { startLoc: { line: 112, col: 28 }, endLoc: { line: 114, col: 10 }, count: 0, ignored: 0 }, 7: { startLoc: { line: 118, col: 5 }, endLoc: { line: 120, col: 4 }, count: 0, ignored: 0 }, 8: { startLoc: { line: 115, col: 9 }, endLoc: { line: 116, col: 8 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 98, col: 11 }, endLoc: { line: 98, col: 58 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 102, col: 11 }, endLoc: { line: 102, col: 35 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 103, col: 22 }, endLoc: { line: 103, col: 100 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 3: { startLoc: { line: 105, col: 11 }, endLoc: { line: 105, col: 22 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 4: { startLoc: { line: 112, col: 13 }, endLoc: { line: 112, col: 26 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 6 }, 7: { name: "anonymous_0", count: 0, regions: { 0: { startLoc: { line: 118, col: 14 }, endLoc: { line: 118, col: 77 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 7 }, 8: { name: "ReminderService.reschedule", count: 0, regions: { 0: { startLoc: { line: 123, col: 3 }, endLoc: { line: 180, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 124, col: 59 }, endLoc: { line: 126, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 127, col: 9 }, endLoc: { line: 129, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 129, col: 7 }, endLoc: { line: 131, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 135, col: 5 }, endLoc: { line: 177, col: 6 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 168, col: 11 }, endLoc: { line: 171, col: 8 }, count: 0, ignored: 0 }, 6: { startLoc: { line: 171, col: 9 }, endLoc: { line: 176, col: 8 }, count: 0, ignored: 0 }, 7: { startLoc: { line: 178, col: 5 }, endLoc: { line: 180, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 124, col: 9 }, endLoc: { line: 124, col: 57 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 138, col: 29 }, endLoc: { line: 138, col: 86 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 139, col: 31 }, endLoc: { line: 141, col: 75 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 8 } }, exeLine: { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 9, 9: 11, 10: 13, 11: 15, 12: 16, 13: 18, 14: 20, 15: 21, 16: 24, 17: 25, 18: 26, 19: 27, 20: 28, 21: 29, 22: 32, 23: 33, 24: 42, 25: 43, 26: 44, 27: 45, 28: 46, 29: 47, 30: 52, 31: 53, 32: 54, 33: 56, 34: 57, 35: 58, 36: 59, 37: 61, 38: 64, 39: 65, 40: 66, 41: 67, 42: 68, 43: 70, 44: 71, 45: 72, 46: 74, 47: 79, 48: 80, 49: 81, 50: 82, 51: 84, 52: 85, 53: 86, 54: 87, 55: 90, 56: 94, 57: 95, 58: 96, 59: 97, 60: 98, 61: 99, 62: 101, 63: 102, 64: 103, 65: 105, 66: 106, 67: 108, 68: 109, 69: 110, 70: 111, 71: 112, 72: 113, 73: 115, 74: 118, 75: 119, 76: 123, 77: 124, 78: 125, 79: 127, 80: 128, 81: 129, 82: 130, 83: 132, 84: 133, 85: 134, 86: 135, 87: 136, 88: 137, 89: 138, 90: 139, 91: 140, 92: 141, 93: 142, 94: 143, 95: 144, 96: 145, 97: 146, 98: 147, 99: 148, 100: 149, 101: 150, 102: 152, 103: 153, 104: 154, 105: 155, 106: 156, 107: 157, 108: 158, 109: 159, 110: 160, 111: 162, 112: 163, 113: 164, 114: 165, 115: 168, 116: 169, 117: 170, 118: 171, 119: 172, 120: 173, 121: 175, 122: 178, 123: 179 } });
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
    bjccovmwzrwrcq.instrumentFunction(0);
    bjccovmwzrwrcq.instrumentRegion(0, 1);
    const parts: string[] = text.split(':');
    const hour: number = Number(parts[0]);
    const minute: number = parts.length > 1 ? (bjccovmwzrwrcq.instrumentBranch(0, 0, true), Number(parts[1])) : (bjccovmwzrwrcq.instrumentBranch(0, 0, false), 0);
    return [Number.isFinite(hour) ? (bjccovmwzrwrcq.instrumentBranch(0, 1, true), Math.max(0, Math.min(23, hour))) : (bjccovmwzrwrcq.instrumentBranch(0, 1, false), 9),
        Number.isFinite(minute) ? (bjccovmwzrwrcq.instrumentBranch(0, 2, true), Math.max(0, Math.min(59, minute))) : (bjccovmwzrwrcq.instrumentBranch(0, 2, false), 0)];
}
function localMs(date: SolarDate, hour: number, minute: number): number {
    bjccovmwzrwrcq.instrumentFunction(1);
    bjccovmwzrwrcq.instrumentRegion(1, 1);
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
        bjccovmwzrwrcq.instrumentFunction(2);
        try {
            bjccovmwzrwrcq.instrumentRegion(2, 1);
            return await notificationManager.isNotificationEnabled();
        }
        catch (_e) {
            bjccovmwzrwrcq.instrumentRegion(2, 2);
            return false;
        }
    }
    /** 首次开启提醒时弹系统授权框。用户拒绝返回 false，不打断保存流程。 */
    static async requestEnable(context: common.UIAbilityContext): Promise<boolean> {
        bjccovmwzrwrcq.instrumentFunction(3);
        if (await ReminderService.isNotificationEnabled()) {
            bjccovmwzrwrcq.instrumentBranch(3, 0, true);
            bjccovmwzrwrcq.instrumentRegion(3, 1);
            return true;
        }
        else {
            bjccovmwzrwrcq.instrumentBranch(3, 0, false);
        }
        try {
            bjccovmwzrwrcq.instrumentRegion(3, 2);
            await notificationManager.requestEnableNotification(context);
        }
        catch (e) {
            bjccovmwzrwrcq.instrumentRegion(3, 3);
            hilog.info(0x0001, TAG, 'notification not enabled: %{public}s', JSON.stringify(e));
        }
        bjccovmwzrwrcq.instrumentRegion(3, 4);
        return ReminderService.isNotificationEnabled();
    }
    private static async ensureSlot(): Promise<void> {
        bjccovmwzrwrcq.instrumentFunction(4);
        const slot: notificationManager.NotificationSlot = {
            notificationType: notificationManager.SlotType.SERVICE_INFORMATION,
            desc: '倒数日与纪念日的提醒',
            vibrationEnabled: true
        };
        try {
            bjccovmwzrwrcq.instrumentRegion(4, 1);
            await reminderAgentManager.addNotificationSlot(slot);
        }
        catch (e) {
            bjccovmwzrwrcq.instrumentRegion(4, 2);
            // 已添加过会报错，忽略
            hilog.debug(0x0001, TAG, 'addNotificationSlot: %{public}s', JSON.stringify(e));
        }
    }
    /** 正数日只在每年纪念日提醒：取今天或之后的第一个周年。 */
    private static anniversaryOf(event: CountdownEvent, today: SolarDate): SolarDate | null {
        bjccovmwzrwrcq.instrumentFunction(5);
        const baseParts: string[] = event.targetDate.split('-');
        const base: SolarDate = {
            year: Number(baseParts[0]), month: Number(baseParts[1]), day: Number(baseParts[2])
        };
        for (let i: number = 0; i < 3; i++) {
            bjccovmwzrwrcq.instrumentRegion(5, 1);
            const candidate: SolarDate = addMonths(base, (today.year + i - base.year) * 12);
            if (toDayNumber(candidate) >= toDayNumber(today)) {
                bjccovmwzrwrcq.instrumentBranch(5, 0, true);
                bjccovmwzrwrcq.instrumentRegion(5, 2);
                return candidate;
            }
            else {
                bjccovmwzrwrcq.instrumentBranch(5, 0, false);
            }
        }
        bjccovmwzrwrcq.instrumentRegion(5, 3);
        return null;
    }
    /** 排出所有日子未来要触发的提醒，已按触发时间排序并截到配额内。 */
    static plan(events: CountdownEvent[], settings: AppSettings, now: number): PlannedReminder[] {
        bjccovmwzrwrcq.instrumentFunction(6);
        const today: SolarDate = todayLocal();
        const out: PlannedReminder[] = [];
        for (const event of events) {
            bjccovmwzrwrcq.instrumentRegion(6, 1);
            if (event.archived || event.remindDays.length === 0) {
                bjccovmwzrwrcq.instrumentBranch(6, 0, true);
                bjccovmwzrwrcq.instrumentRegion(6, 2);
                continue;
            }
            else {
                bjccovmwzrwrcq.instrumentBranch(6, 0, false);
            }
            let occurrence: SolarDate | null = resolveOccurrence(event, today, settings.leapDayRule);
            if (event.direction === 'up') {
                bjccovmwzrwrcq.instrumentBranch(6, 1, true);
                bjccovmwzrwrcq.instrumentRegion(6, 3);
                occurrence = event.repeat === 'yearly' ? (bjccovmwzrwrcq.instrumentBranch(6, 2, true), ReminderService.anniversaryOf(event, today)) : (bjccovmwzrwrcq.instrumentBranch(6, 2, false), null);
            }
            else {
                bjccovmwzrwrcq.instrumentBranch(6, 1, false);
            }
            if (!occurrence) {
                bjccovmwzrwrcq.instrumentBranch(6, 3, true);
                bjccovmwzrwrcq.instrumentRegion(6, 4);
                continue;
            }
            else {
                bjccovmwzrwrcq.instrumentBranch(6, 3, false);
            }
            const time: number[] = parseTime(event.remindTime || settings.defaultRemindTime);
            for (const offsetDay of event.remindDays) {
                bjccovmwzrwrcq.instrumentRegion(6, 5);
                const fireDay: SolarDate = fromDayNumber(toDayNumber(occurrence) - offsetDay);
                const fireAt: number = localMs(fireDay, time[0], time[1]);
                if (fireAt <= now) {
                    bjccovmwzrwrcq.instrumentBranch(6, 4, true);
                    bjccovmwzrwrcq.instrumentRegion(6, 6);
                    continue;
                }
                else {
                    bjccovmwzrwrcq.instrumentBranch(6, 4, false);
                }
                bjccovmwzrwrcq.instrumentRegion(6, 8);
                out.push({ event: event, fireAt: fireAt, offsetDay: offsetDay, occurrence: occurrence });
            }
        }
        bjccovmwzrwrcq.instrumentRegion(6, 7);
        out.sort((a: PlannedReminder, b: PlannedReminder) => { bjccovmwzrwrcq.instrumentFunction(7); return a.fireAt - b.fireAt; });
        return out.slice(0, AppConstants.MAX_REMINDERS);
    }
    /** 整体重排。返回实际登记的条数；通知未授权时直接返回 0。 */
    static async reschedule(context: common.Context, events: CountdownEvent[], settings: AppSettings): Promise<number> {
        bjccovmwzrwrcq.instrumentFunction(8);
        if (!(await ReminderService.isNotificationEnabled())) {
            bjccovmwzrwrcq.instrumentBranch(8, 0, true);
            bjccovmwzrwrcq.instrumentRegion(8, 1);
            return 0;
        }
        else {
            bjccovmwzrwrcq.instrumentBranch(8, 0, false);
        }
        try {
            bjccovmwzrwrcq.instrumentRegion(8, 2);
            await reminderAgentManager.cancelAllReminders();
        }
        catch (e) {
            bjccovmwzrwrcq.instrumentRegion(8, 3);
            hilog.debug(0x0001, TAG, 'cancelAllReminders: %{public}s', JSON.stringify(e));
        }
        await ReminderService.ensureSlot();
        const plan: PlannedReminder[] = ReminderService.plan(events, settings, Date.now());
        let published: number = 0;
        for (const item of plan) {
            bjccovmwzrwrcq.instrumentRegion(8, 4);
            const fire: Date = new Date(item.fireAt);
            const isToday: boolean = item.offsetDay === 0;
            const title: string = isToday ? (bjccovmwzrwrcq.instrumentBranch(8, 1, true), `就是今天 · ${item.event.title}`) : (bjccovmwzrwrcq.instrumentBranch(8, 1, false), item.event.title);
            const content: string = isToday
                ? (bjccovmwzrwrcq.instrumentBranch(8, 2, true), `${formatDisplayDate(item.occurrence)}，别忘了`) : (bjccovmwzrwrcq.instrumentBranch(8, 2, false), `还有 ${item.offsetDay} 天 · ${formatDisplayDate(item.occurrence)}`);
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
                bjccovmwzrwrcq.instrumentRegion(8, 5);
                await reminderAgentManager.publishReminder(request);
                published++;
            }
            catch (e) {
                bjccovmwzrwrcq.instrumentRegion(8, 6);
                const code: number | undefined = (e as BusinessError)?.code;
                hilog.warn(0x0001, TAG, 'publishReminder failed code=%{public}d', code ?? 0);
                // 配额用完或系统拒绝：后面的不再尝试，下次回前台再重排
                break;
            }
        }
        bjccovmwzrwrcq.instrumentRegion(8, 7);
        hilog.info(0x0001, TAG, 'reminders planned=%{public}d published=%{public}d', plan.length, published);
        return published;
    }
}
