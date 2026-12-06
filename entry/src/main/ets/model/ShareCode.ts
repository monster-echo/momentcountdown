import { ChecklistItem, CountdownEvent, EventDirection, EventRepeat } from '../common/CoreTypes';
import { parseDate } from './DateCore';
import { solarToLunar } from './LunarCore';

/**
 * 日子分享口令编解码器（`MCD1:<base64url>`，纯 TypeScript UTF-8 实现，零原生依赖）。
 * 支持裸口令或包含口令的整段分享文案一键解析导入。
 */

export const SHARE_CODE_PREFIX: string = 'MCD1:';

interface CompactSharePayload {
  t: string;
  d: string;
  ed?: string;
  dir?: string;
  rep?: string;
  cat?: string;
  cov?: string;
  lun?: number[];
  rem?: number[];
  rt?: string;
  n?: string;
  cl?: Array<[string, number]>;
}

const B64_STD: string = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function utf8ToBytes(text: string): number[] {
  const bytes: number[] = [];
  for (let i: number = 0; i < text.length; i++) {
    const code: number = text.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xC0 | (code >> 6), 0x80 | (code & 0x3F));
    } else if (code >= 0xD800 && code <= 0xDBFF && i + 1 < text.length) {
      const next: number = text.charCodeAt(++i);
      const cp: number = 0x10000 + (((code & 0x3FF) << 10) | (next & 0x3FF));
      bytes.push(
        0xF0 | (cp >> 18),
        0x80 | ((cp >> 12) & 0x3F),
        0x80 | ((cp >> 6) & 0x3F),
        0x80 | (cp & 0x3F)
      );
    } else {
      bytes.push(0xE0 | (code >> 12), 0x80 | ((code >> 6) & 0x3F), 0x80 | (code & 0x3F));
    }
  }
  return bytes;
}

function bytesToUtf8(bytes: number[]): string {
  let out: string = '';
  let i: number = 0;
  while (i < bytes.length) {
    const b0: number = bytes[i++];
    if (b0 < 0x80) {
      out += String.fromCharCode(b0);
    } else if ((b0 & 0xE0) === 0xC0 && i < bytes.length) {
      const b1: number = bytes[i++] & 0x3F;
      out += String.fromCharCode(((b0 & 0x1F) << 6) | b1);
    } else if ((b0 & 0xF0) === 0xE0 && i + 1 < bytes.length) {
      const b1: number = bytes[i++] & 0x3F;
      const b2: number = bytes[i++] & 0x3F;
      out += String.fromCharCode(((b0 & 0x0F) << 12) | (b1 << 6) | b2);
    } else if ((b0 & 0xF8) === 0xF0 && i + 2 < bytes.length) {
      const b1: number = bytes[i++] & 0x3F;
      const b2: number = bytes[i++] & 0x3F;
      const b3: number = bytes[i++] & 0x3F;
      const cp: number = (((b0 & 0x07) << 18) | (b1 << 12) | (b2 << 6) | b3) - 0x10000;
      out += String.fromCharCode(0xD800 + (cp >> 10), 0xDC00 + (cp & 0x3FF));
    }
  }
  return out;
}

function encodeBase64Url(text: string): string {
  const bytes: number[] = utf8ToBytes(text);
  let out: string = '';
  for (let i: number = 0; i < bytes.length; i += 3) {
    const b0: number = bytes[i];
    const hasB1: boolean = i + 1 < bytes.length;
    const hasB2: boolean = i + 2 < bytes.length;
    const b1: number = hasB1 ? bytes[i + 1] : 0;
    const b2: number = hasB2 ? bytes[i + 2] : 0;
    const trip: number = (b0 << 16) | (b1 << 8) | b2;
    out += B64_STD.charAt((trip >> 18) & 0x3F);
    out += B64_STD.charAt((trip >> 12) & 0x3F);
    if (hasB1) {
      out += B64_STD.charAt((trip >> 6) & 0x3F);
    }
    if (hasB2) {
      out += B64_STD.charAt(trip & 0x3F);
    }
  }
  return out.replace(/\+/g, '-').replace(/\//g, '_');
}

function decodeBase64Url(b64url: string): string | null {
  let clean: string = b64url.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
  if (!clean) {
    return null;
  }
  const bytes: number[] = [];
  let buf: number = 0;
  let bits: number = 0;
  for (let i: number = 0; i < clean.length; i++) {
    const idx: number = B64_STD.indexOf(clean.charAt(i));
    if (idx < 0) {
      return null;
    }
    buf = (buf << 6) | idx;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buf >> bits) & 0xFF);
    }
  }
  return bytesToUtf8(bytes);
}

/** 编码单个日子为 `MCD1:...` 口令。 */
export function encodeShareCode(event: CountdownEvent): string {
  const payload: CompactSharePayload = {
    t: event.title.substring(0, 20),
    d: event.targetDate
  };
  if (event.endDate && /^\d{4}-\d{2}-\d{2}$/.test(event.endDate) && event.endDate >= event.targetDate) {
    payload.ed = event.endDate;
  }
  if (event.direction === 'up') {
    payload.dir = 'up';
  }
  if (event.repeat !== 'none') {
    payload.rep = event.repeat;
  }
  if (event.categoryId && event.categoryId !== 'life') {
    payload.cat = event.categoryId;
  }
  if (event.coverId && event.coverId !== 'photo') {
    payload.cov = event.coverId;
  }
  if (event.isLunar) {
    payload.lun = [event.lunarYear, event.lunarMonth, event.lunarDay, event.isLeapMonth ? 1 : 0];
  }
  if (event.remindDays && event.remindDays.length > 0) {
    payload.rem = event.remindDays.slice(0, 5);
  }
  if (event.remindTime && event.remindTime !== '09:00') {
    payload.rt = event.remindTime;
  }
  if (event.note) {
    payload.n = event.note.substring(0, 200);
  }
  if (event.checklist && event.checklist.length > 0) {
    const cl: Array<[string, number]> = [];
    for (let i: number = 0; i < event.checklist.length && cl.length < 20; i++) {
      cl.push([event.checklist[i].text.substring(0, 60), event.checklist[i].done ? 1 : 0]);
    }
    payload.cl = cl;
  }
  return `${SHARE_CODE_PREFIX}${encodeBase64Url(JSON.stringify(payload))}`;
}

/** 生成适合直接发微信/短信的带口令分享文案。 */
export function buildShareCodeMessage(event: CountdownEvent, summaryLine: string, appName: string): string {
  const code: string = encodeShareCode(event);
  return `「${event.title}」${summaryLine}（${event.targetDate}）\n复制整段打开${appName}，在首页右上角「⋯ → 粘贴口令导入」即可添加：\n${code}`;
}

/** 从任意粘贴文本中提取并解析 `MCD1:...` 口令，返回新建事件草稿；无效时返回 null。 */
export function decodeShareCode(rawText: string, newId: string, nowMs: number = Date.now()): CountdownEvent | null {
  if (!rawText) {
    return null;
  }
  const match: RegExpExecArray | null = /MCD1:([A-Za-z0-9_-]+)/.exec(rawText);
  if (!match || !match[1]) {
    return null;
  }
  const jsonText: string | null = decodeBase64Url(match[1]);
  if (!jsonText) {
    return null;
  }
  try {
    const p = JSON.parse(jsonText) as CompactSharePayload;
    if (!p || typeof p.t !== 'string' || !p.t.trim()) {
      return null;
    }
    if (typeof p.d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(p.d)) {
      return null;
    }
    const parsedSolar = parseDate(p.d);
    if (parsedSolar.year < 1900 || parsedSolar.year > 2100 || parsedSolar.month < 1 || parsedSolar.month > 12 ||
      parsedSolar.day < 1 || parsedSolar.day > 31) {
      return null;
    }
    const direction: EventDirection = p.dir === 'up' ? 'up' : 'down';
    let repeat: EventRepeat = 'none';
    if (p.rep === 'weekly' || p.rep === 'monthly' || p.rep === 'yearly') {
      repeat = p.rep;
    }
    let isLunar: boolean = false;
    let lunarYear: number = 0;
    let lunarMonth: number = 0;
    let lunarDay: number = 0;
    let isLeapMonth: boolean = false;
    if (Array.isArray(p.lun) && p.lun.length >= 4) {
      isLunar = true;
      lunarYear = Number(p.lun[0]) || 0;
      lunarMonth = Number(p.lun[1]) || 0;
      lunarDay = Number(p.lun[2]) || 0;
      isLeapMonth = Number(p.lun[3]) === 1;
      if (lunarYear <= 0 || lunarMonth <= 0 || lunarDay <= 0) {
        const fallback = solarToLunar(parsedSolar);
        if (fallback) {
          lunarYear = fallback.year;
          lunarMonth = fallback.month;
          lunarDay = fallback.day;
          isLeapMonth = fallback.isLeap;
        }
      }
      if (repeat !== 'none') {
        repeat = 'yearly';
      }
    }
    const remindDays: number[] = [];
    if (Array.isArray(p.rem)) {
      for (const r of p.rem) {
        if (typeof r === 'number' && r >= 0 && r <= 365 && remindDays.indexOf(Math.floor(r)) < 0) {
          remindDays.push(Math.floor(r));
        }
      }
    } else {
      remindDays.push(0);
    }
    remindDays.sort((a: number, b: number) => a - b);

    const checklist: ChecklistItem[] = [];
    if (Array.isArray(p.cl)) {
      for (let i: number = 0; i < p.cl.length && checklist.length < 30; i++) {
        const pair = p.cl[i];
        if (Array.isArray(pair) && typeof pair[0] === 'string' && pair[0].trim()) {
          checklist.push({
            id: `cl_${nowMs.toString(36)}_${i}`,
            text: pair[0].trim().substring(0, 60),
            done: pair[1] === 1
          });
        }
      }
    }

    const builtinCats: string[] = ['exam', 'love', 'bday', 'fest', 'work', 'trip', 'life', 'goal'];
    const catId: string = typeof p.cat === 'string' && builtinCats.indexOf(p.cat) >= 0 ? p.cat : 'life';
    const coverId: string = typeof p.cov === 'string' && p.cov && p.cov !== 'photo' ? p.cov : 'b_life_sage';

    const resolvedEndDate: string = repeat === 'none' && typeof p.ed === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(p.ed) && p.ed >= p.d
      ? p.ed
      : '';

    return {
      id: newId,
      title: p.t.trim().substring(0, 20),
      targetDate: p.d,
      endDate: resolvedEndDate,
      isLunar: isLunar,
      lunarYear: lunarYear,
      lunarMonth: lunarMonth,
      lunarDay: lunarDay,
      isLeapMonth: isLeapMonth,
      direction: direction,
      repeat: repeat,
      categoryId: catId,
      pinned: false,
      archived: false,
      coverId: coverId,
      customBgPath: '',
      remindDays: remindDays,
      remindTime: typeof p.rt === 'string' && /^\d{2}:\d{2}$/.test(p.rt) ? p.rt : '09:00',
      note: typeof p.n === 'string' ? p.n.substring(0, 200) : '',
      checklist: checklist,
      createdAt: nowMs,
      updatedAt: nowMs,
      sortOrder: 0
    };
  } catch (_e) {
    return null;
  }
}
