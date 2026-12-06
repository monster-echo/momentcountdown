import { Category, ChecklistItem, CountdownEvent, EventDirection, EventRepeat } from '../common/CoreTypes';
import { formatDate, parseDate } from './DateCore';
import { SolarDate, fromDayNumber, solarToLunar, toDayNumber } from './LunarCore';

/**
 * 标准 RFC 5545 iCalendar (.ics) 导出与导入编解码器（纯 TypeScript，零系统日历权限依赖）。
 *
 * - 支持全量备份或单条事件导出 VCALENDAR / VEVENT；
 * - 支持 RRULE（WEEKLY / MONTHLY / YEARLY）与 VALARM（按 remindDays + remindTime 生成触发器）；
 * - 附带 X-MCD-* 扩展头实现本应用双向无损往返，同时完美兼容华为系统日历、Apple 日历、Outlook 等第三方 .ics 导入导出。
 */

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function formatUtcStamp(ms: number): string {
  const d: Date = new Date(ms);
  return `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}T` +
    `${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`;
}

function toCompactDate(isoDate: string): string {
  const d: SolarDate = parseDate(isoDate);
  return `${d.year}${pad2(d.month)}${pad2(d.day)}`;
}

function nextCompactDate(isoDate: string): string {
  const d: SolarDate = parseDate(isoDate);
  const next: SolarDate = fromDayNumber(toDayNumber(d) + 1);
  return `${next.year}${pad2(next.month)}${pad2(next.day)}`;
}

export function escapeIcsText(raw: string): string {
  return (raw || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n/g, '\\n')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '');
}

export function unescapeIcsText(escaped: string): string {
  let out: string = '';
  for (let i: number = 0; i < escaped.length; i++) {
    const ch: string = escaped.charAt(i);
    if (ch === '\\' && i + 1 < escaped.length) {
      const next: string = escaped.charAt(++i);
      if (next === 'n' || next === 'N') {
        out += '\n';
      } else {
        out += next;
      }
    } else {
      out += ch;
    }
  }
  return out;
}

function utf8ByteLen(ch: string): number {
  const code: number = ch.charCodeAt(0);
  if (code < 0x80) return 1;
  if (code < 0x800) return 2;
  if (code >= 0xD800 && code <= 0xDBFF) return 4;
  return 3;
}

/** 按 RFC 5545 75 字节上限折行（不切断 UTF-8 多字节字符与代理对）。 */
function foldIcsLine(line: string): string {
  let bytes: number = 0;
  let chunk: string = '';
  const chunks: string[] = [];
  for (let i: number = 0; i < line.length; i++) {
    const code: number = line.charCodeAt(i);
    let token: string = line.charAt(i);
    let tokenBytes: number = utf8ByteLen(token);
    if (code >= 0xD800 && code <= 0xDBFF && i + 1 < line.length) {
      token += line.charAt(++i);
      tokenBytes = 4;
    }
    const limit: number = chunks.length === 0 ? 75 : 74;
    if (bytes + tokenBytes > limit && chunk.length > 0) {
      chunks.push(chunks.length === 0 ? chunk : ` ${chunk}`);
      chunk = token;
      bytes = tokenBytes;
    } else {
      chunk += token;
      bytes += tokenBytes;
    }
  }
  if (chunk.length > 0 || chunks.length === 0) {
    chunks.push(chunks.length === 0 ? chunk : ` ${chunk}`);
  }
  return chunks.join('\r\n');
}

function parseRemindClock(remindTime: string): number[] {
  const parts: string[] = (remindTime || '09:00').split(':');
  const h: number = Number(parts[0]);
  const m: number = parts.length > 1 ? Number(parts[1]) : 0;
  const hour: number = Number.isFinite(h) ? Math.max(0, Math.min(23, Math.floor(h))) : 9;
  const min: number = Number.isFinite(m) ? Math.max(0, Math.min(59, Math.floor(m))) : 0;
  return [hour, min];
}

/**
 * 全天日程从目标日 00:00 起算：
 * - 当天 09:00 提醒 -> TRIGGER:PT9H0M
 * - 提前 d 天 09:00 提醒 -> 距当天零点往前 (d*1440 - 540) 分钟 -> -PT... 或 -P...DT...
 */
function buildAlarmTrigger(offsetDays: number, remindTime: string): string {
  const hm: number[] = parseRemindClock(remindTime);
  const clockMinutes: number = hm[0] * 60 + hm[1];
  if (offsetDays <= 0) {
    return `PT${hm[0]}H${hm[1]}M`;
  }
  const beforeMidnightMins: number = offsetDays * 1440 - clockMinutes;
  if (beforeMidnightMins <= 0) {
    return 'PT0M';
  }
  const d: number = Math.floor(beforeMidnightMins / 1440);
  const rem: number = beforeMidnightMins % 1440;
  const h: number = Math.floor(rem / 60);
  const m: number = rem % 60;
  if (h === 0 && m === 0) {
    return `-P${d}D`;
  }
  if (d === 0) {
    return `-PT${h}H${m}M`;
  }
  return `-P${d}DT${h}H${m}M`;
}

export function exportEventsToIcs(
  events: CountdownEvent[],
  categories: Category[] = [],
  nowMs: number = Date.now(),
  calName: string = '时光倒数'
): string {
  const catMap: Record<string, string> = {};
  for (const c of categories) {
    catMap[c.id] = c.name;
  }
  const stamp: string = formatUtcStamp(nowMs);
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Zhongbei//Moment Countdown 1.1//CN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calName)}`
  ];

  for (const ev of events) {
    if (!ev.title || !/^\d{4}-\d{2}-\d{2}$/.test(ev.targetDate)) {
      continue;
    }
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${escapeIcsText(ev.id)}@momentcountdown.zhongbei.tech`);
    lines.push(`DTSTAMP:${stamp}`);
    const effectiveEnd: string = ev.endDate && /^\d{4}-\d{2}-\d{2}$/.test(ev.endDate) && ev.endDate >= ev.targetDate
      ? ev.endDate
      : ev.targetDate;
    lines.push(`DTSTART;VALUE=DATE:${toCompactDate(ev.targetDate)}`);
    lines.push(`DTEND;VALUE=DATE:${nextCompactDate(effectiveEnd)}`);
    lines.push(`SUMMARY:${escapeIcsText(ev.title)}`);
    if (ev.note) {
      lines.push(`DESCRIPTION:${escapeIcsText(ev.note)}`);
    }
    const catName: string = catMap[ev.categoryId] || ev.categoryId;
    if (catName) {
      lines.push(`CATEGORIES:${escapeIcsText(catName)}`);
    }
    if (ev.repeat === 'weekly') {
      lines.push('RRULE:FREQ=WEEKLY');
    } else if (ev.repeat === 'monthly') {
      lines.push('RRULE:FREQ=MONTHLY');
    } else if (ev.repeat === 'yearly') {
      lines.push('RRULE:FREQ=YEARLY');
    }

    // 本应用扩展字段，确保往返无损
    lines.push(`X-MCD-ID:${escapeIcsText(ev.id)}`);
    lines.push(`X-MCD-DIRECTION:${ev.direction}`);
    lines.push(`X-MCD-REPEAT:${ev.repeat}`);
    lines.push(`X-MCD-CATEGORY:${escapeIcsText(ev.categoryId)}`);
    lines.push(`X-MCD-COVER:${escapeIcsText(ev.coverId)}`);
    lines.push(`X-MCD-PINNED:${ev.pinned ? '1' : '0'}`);
    lines.push(`X-MCD-REMIND-TIME:${escapeIcsText(ev.remindTime || '09:00')}`);
    lines.push(`X-MCD-REMIND-DAYS:${ev.remindDays.join(',')}`);
    if (ev.endDate && /^\d{4}-\d{2}-\d{2}$/.test(ev.endDate) && ev.endDate >= ev.targetDate) {
      lines.push(`X-MCD-END-DATE:${ev.endDate}`);
    }
    if (ev.isLunar) {
      lines.push('X-MCD-IS-LUNAR:1');
      lines.push(`X-MCD-LUNAR:${ev.lunarYear}-${ev.lunarMonth}-${ev.lunarDay}-${ev.isLeapMonth ? 1 : 0}`);
    }
    if (ev.checklist && ev.checklist.length > 0) {
      lines.push(`X-MCD-CHECKLIST:${escapeIcsText(JSON.stringify(ev.checklist))}`);
    }

    for (const d of ev.remindDays) {
      lines.push('BEGIN:VALARM');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:${escapeIcsText(ev.title)}`);
      lines.push(`TRIGGER:${buildAlarmTrigger(d, ev.remindTime)}`);
      lines.push('END:VALARM');
    }
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}

function unfoldIcs(raw: string): string[] {
  const unfolded: string = (raw || '').replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
  return unfolded.split(/\r?\n/).filter((l: string) => l.trim().length > 0);
}

function parseDtStartToIso(value: string): string {
  const clean: string = value.trim();
  const m: RegExpExecArray | null = /^(\d{4})(\d{2})(\d{2})/.exec(clean);
  if (!m) {
    return '';
  }
  const y: number = Number(m[1]);
  const mo: number = Number(m[2]);
  const da: number = Number(m[3]);
  if (y < 1900 || y > 2100 || mo < 1 || mo > 12 || da < 1 || da > 31) {
    return '';
  }
  // 若带 UTC Z 时间戳（如 20261219T160000Z = 东八区 2026-12-20），转为本地自然日
  const utcMatch: RegExpExecArray | null =
    /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/i.exec(clean);
  if (utcMatch) {
    const dt: Date = new Date(Date.UTC(
      Number(utcMatch[1]),
      Number(utcMatch[2]) - 1,
      Number(utcMatch[3]),
      Number(utcMatch[4]),
      Number(utcMatch[5]),
      Number(utcMatch[6])
    ));
    return formatDate({ year: dt.getFullYear(), month: dt.getMonth() + 1, day: dt.getDate() });
  }
  return formatDate({ year: y, month: mo, day: da });
}

function parseTriggerToOffsetDay(triggerVal: string): number | null {
  const s: string = triggerVal.trim().toUpperCase();
  if (!s) return null;
  if (!s.startsWith('-')) {
    // 当天正偏移（如 PT9H0M / PT0S）表示当天提醒
    return s.startsWith('P') ? 0 : null;
  }
  const dayMatch: RegExpExecArray | null = /^-P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/.exec(s);
  if (!dayMatch) return null;
  const weeks: number = dayMatch[1] ? Number(dayMatch[1]) : 0;
  const days: number = dayMatch[2] ? Number(dayMatch[2]) : 0;
  const hours: number = dayMatch[3] ? Number(dayMatch[3]) : 0;
  const mins: number = dayMatch[4] ? Number(dayMatch[4]) : 0;
  const totalMins: number = (weeks * 7 + days) * 1440 + hours * 60 + mins;
  if (totalMins <= 0) return 0;
  return Math.max(1, Math.min(365, Math.ceil(totalMins / 1440)));
}

function sanitizeImportedChecklist(raw: string): ChecklistItem[] {
  try {
    const arr = JSON.parse(raw) as Array<Record<string, unknown>>;
    if (!Array.isArray(arr)) return [];
    const out: ChecklistItem[] = [];
    for (let i: number = 0; i < arr.length && out.length < 50; i++) {
      const it = arr[i];
      if (it && typeof it['text'] === 'string' && (it['text'] as string).trim()) {
        out.push({
          id: typeof it['id'] === 'string' && (it['id'] as string) ? (it['id'] as string) : `cl_${i}`,
          text: (it['text'] as string).trim().substring(0, 60),
          done: it['done'] === true
        });
      }
    }
    return out;
  } catch (_e) {
    return [];
  }
}

function mapCategoryFromIcs(xCat: string, categoriesProp: string): string {
  const builtinIds: string[] = ['exam', 'love', 'bday', 'fest', 'work', 'trip', 'life', 'goal'];
  if (xCat && (builtinIds.indexOf(xCat) >= 0 || xCat.startsWith('c'))) {
    return xCat;
  }
  const c: string = categoriesProp.trim();
  if (c.indexOf('考') >= 0 || c.indexOf('学') >= 0) return 'exam';
  if (c.indexOf('纪念') >= 0 || c.indexOf('爱') >= 0) return 'love';
  if (c.indexOf('生') >= 0) return 'bday';
  if (c.indexOf('节') >= 0 || c.indexOf('假') >= 0) return 'fest';
  if (c.indexOf('工') >= 0 || c.indexOf('会') >= 0) return 'work';
  if (c.indexOf('旅') >= 0 || c.indexOf('行') >= 0) return 'trip';
  if (c.indexOf('目') >= 0) return 'goal';
  return 'life';
}

function deriveEventId(xId: string, uid: string, index: number, nowMs: number): string {
  if (xId && /^[A-Za-z0-9_-]{2,40}$/.test(xId)) {
    return xId;
  }
  const suffixAt: number = uid.indexOf('@momentcountdown.zhongbei.tech');
  if (suffixAt > 0) {
    const prefix: string = uid.substring(0, suffixAt);
    if (/^[A-Za-z0-9_-]{2,40}$/.test(prefix)) {
      return prefix;
    }
  }
  if (uid) {
    let hash: number = 2166136261;
    for (let i: number = 0; i < uid.length; i++) {
      hash ^= uid.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    return `ics_${hash.toString(36)}`;
  }
  return `ics_${nowMs.toString(36)}_${index}`;
}

export function parseIcsToEvents(icsText: string, nowMs: number = Date.now()): CountdownEvent[] {
  const lines: string[] = unfoldIcs(icsText);
  const out: CountdownEvent[] = [];

  let inEvent: boolean = false;
  let inAlarm: boolean = false;
  let uid: string = '';
  let xId: string = '';
  let summary: string = '';
  let description: string = '';
  let dtStart: string = '';
  let dtEnd: string = '';
  let rrule: string = '';
  let categoriesVal: string = '';
  let xDirection: string = '';
  let xRepeat: string = '';
  let xCategory: string = '';
  let xCover: string = '';
  let xPinned: string = '';
  let xRemindTime: string = '';
  let xRemindDays: string = '';
  let xEndDate: string = '';
  let xIsLunar: boolean = false;
  let xLunarSpec: string = '';
  let xChecklist: string = '';
  let alarmTriggers: string[] = [];

  for (const line of lines) {
    const upper: string = line.trim().toUpperCase();
    if (upper === 'BEGIN:VEVENT') {
      inEvent = true;
      inAlarm = false;
      uid = '';
      xId = '';
      summary = '';
      description = '';
      dtStart = '';
      dtEnd = '';
      rrule = '';
      categoriesVal = '';
      xDirection = '';
      xRepeat = '';
      xCategory = '';
      xCover = '';
      xPinned = '';
      xRemindTime = '';
      xRemindDays = '';
      xEndDate = '';
      xIsLunar = false;
      xLunarSpec = '';
      xChecklist = '';
      alarmTriggers = [];
      continue;
    }
    if (upper === 'END:VEVENT') {
      if (inEvent && summary.trim() && dtStart) {
        const targetDate: string = parseDtStartToIso(dtStart);
        if (targetDate) {
          let repeat: EventRepeat = 'none';
          if (xRepeat === 'weekly' || xRepeat === 'monthly' || xRepeat === 'yearly') {
            repeat = xRepeat;
          } else if (/FREQ=WEEKLY/i.test(rrule)) {
            repeat = 'weekly';
          } else if (/FREQ=MONTHLY/i.test(rrule)) {
            repeat = 'monthly';
          } else if (/FREQ=YEARLY/i.test(rrule)) {
            repeat = 'yearly';
          }
          const direction: EventDirection = xDirection === 'up' ? 'up' : 'down';
          const remindDays: number[] = [];
          if (xRemindDays !== '') {
            for (const part of xRemindDays.split(',')) {
              const n: number = Number(part.trim());
              if (Number.isFinite(n) && n >= 0 && n <= 365 && remindDays.indexOf(Math.floor(n)) < 0) {
                remindDays.push(Math.floor(n));
              }
            }
          } else {
            for (const trig of alarmTriggers) {
              const d: number | null = parseTriggerToOffsetDay(trig);
              if (d !== null && remindDays.indexOf(d) < 0) {
                remindDays.push(d);
              }
            }
          }
          remindDays.sort((a: number, b: number) => a - b);

          let lunarYear: number = 0;
          let lunarMonth: number = 0;
          let lunarDay: number = 0;
          let isLeapMonth: boolean = false;
          if (xIsLunar) {
            const lp: string[] = xLunarSpec.split('-');
            if (lp.length >= 4) {
              lunarYear = Number(lp[0]) || 0;
              lunarMonth = Number(lp[1]) || 0;
              lunarDay = Number(lp[2]) || 0;
              isLeapMonth = lp[3] === '1';
            } else {
              const conv = solarToLunar(parseDate(targetDate));
              if (conv) {
                lunarYear = conv.year;
                lunarMonth = conv.month;
                lunarDay = conv.day;
                isLeapMonth = conv.isLeap;
              }
            }
          }

          let resolvedEndDate: string = '';
          if (repeat === 'none') {
            if (xEndDate && /^\d{4}-\d{2}-\d{2}$/.test(xEndDate) && xEndDate >= targetDate) {
              resolvedEndDate = xEndDate;
            } else if (dtEnd) {
              const endExclusiveIso: string = parseDtStartToIso(dtEnd);
              if (endExclusiveIso) {
                const inclusiveSolar: SolarDate = fromDayNumber(toDayNumber(parseDate(endExclusiveIso)) - 1);
                const inclusiveIso: string = formatDate(inclusiveSolar);
                if (inclusiveIso > targetDate) {
                  resolvedEndDate = inclusiveIso;
                }
              }
            }
          }

          const categoryId: string = mapCategoryFromIcs(xCategory, categoriesVal);
          const ev: CountdownEvent = {
            id: deriveEventId(xId, uid, out.length, nowMs),
            title: summary.trim().substring(0, 20),
            targetDate: targetDate,
            endDate: resolvedEndDate,
            isLunar: xIsLunar,
            lunarYear: lunarYear,
            lunarMonth: lunarMonth,
            lunarDay: lunarDay,
            isLeapMonth: isLeapMonth,
            direction: direction,
            repeat: xIsLunar && repeat !== 'none' ? 'yearly' : repeat,
            categoryId: categoryId,
            pinned: xPinned === '1',
            archived: false,
            coverId: xCover || 'b_life_sage',
            customBgPath: '',
            remindDays: remindDays,
            remindTime: /^\d{2}:\d{2}$/.test(xRemindTime) ? xRemindTime : '09:00',
            note: description.substring(0, 200),
            checklist: xChecklist ? sanitizeImportedChecklist(xChecklist) : [],
            createdAt: nowMs,
            updatedAt: nowMs,
            sortOrder: 0
          };
          out.push(ev);
        }
      }
      inEvent = false;
      inAlarm = false;
      continue;
    }
    if (!inEvent) {
      continue;
    }
    if (upper === 'BEGIN:VALARM') {
      inAlarm = true;
      continue;
    }
    if (upper === 'END:VALARM') {
      inAlarm = false;
      continue;
    }

    const colon: number = line.indexOf(':');
    if (colon <= 0) {
      continue;
    }
    const rawKey: string = line.substring(0, colon);
    const semi: number = rawKey.indexOf(';');
    const propName: string = (semi >= 0 ? rawKey.substring(0, semi) : rawKey).trim().toUpperCase();
    const rawVal: string = line.substring(colon + 1);

    if (inAlarm) {
      if (propName === 'TRIGGER') {
        alarmTriggers.push(rawVal);
      }
      continue;
    }

    if (propName === 'UID') {
      uid = unescapeIcsText(rawVal);
    } else if (propName === 'SUMMARY') {
      summary = unescapeIcsText(rawVal);
    } else if (propName === 'DESCRIPTION') {
      description = unescapeIcsText(rawVal);
    } else if (propName === 'DTSTART') {
      dtStart = rawVal;
    } else if (propName === 'DTEND') {
      dtEnd = rawVal;
    } else if (propName === 'RRULE') {
      rrule = rawVal;
    } else if (propName === 'CATEGORIES') {
      categoriesVal = unescapeIcsText(rawVal);
    } else if (propName === 'X-MCD-ID') {
      xId = unescapeIcsText(rawVal);
    } else if (propName === 'X-MCD-DIRECTION') {
      xDirection = rawVal.trim();
    } else if (propName === 'X-MCD-REPEAT') {
      xRepeat = rawVal.trim();
    } else if (propName === 'X-MCD-CATEGORY') {
      xCategory = unescapeIcsText(rawVal.trim());
    } else if (propName === 'X-MCD-COVER') {
      xCover = unescapeIcsText(rawVal.trim());
    } else if (propName === 'X-MCD-PINNED') {
      xPinned = rawVal.trim();
    } else if (propName === 'X-MCD-REMIND-TIME') {
      xRemindTime = unescapeIcsText(rawVal.trim());
    } else if (propName === 'X-MCD-REMIND-DAYS') {
      xRemindDays = rawVal.trim();
    } else if (propName === 'X-MCD-END-DATE') {
      xEndDate = rawVal.trim();
    } else if (propName === 'X-MCD-IS-LUNAR') {
      xIsLunar = rawVal.trim() === '1';
    } else if (propName === 'X-MCD-LUNAR') {
      xLunarSpec = rawVal.trim();
    } else if (propName === 'X-MCD-CHECKLIST') {
      xChecklist = unescapeIcsText(rawVal);
    }
  }

  return out;
}
