import { Category, CountdownEvent } from '../common/CoreTypes';

/**
 * 纯 TypeScript WebDAV 同步协议工具：Basic Auth UTF-8 Base64、目标备份 URL 规范化、
 * 以及按 updatedAt 时间戳合并本地与远端日子及分类（零原生依赖，宿主机与设备共用）。
 */

export const DEFAULT_WEBDAV_FILENAME: string = 'moment-countdown-backup.json';

export interface WebDavConfig {
  enabled: boolean;
  url: string;
  username: string;
  password: string;
  autoSync: boolean;
  lastSyncAt: number;
  lastStatus: string;
}

export function defaultWebDavConfig(): WebDavConfig {
  return {
    enabled: false,
    url: '',
    username: '',
    password: '',
    autoSync: false,
    lastSyncAt: 0,
    lastStatus: ''
  };
}

export function parseWebDavConfig(raw: string): WebDavConfig {
  const def: WebDavConfig = defaultWebDavConfig();
  if (!raw || !raw.trim()) {
    return def;
  }
  try {
    const obj = JSON.parse(raw) as Partial<WebDavConfig>;
    return {
      enabled: Boolean(obj.enabled),
      url: typeof obj.url === 'string' ? obj.url : '',
      username: typeof obj.username === 'string' ? obj.username : '',
      password: typeof obj.password === 'string' ? obj.password : '',
      autoSync: Boolean(obj.autoSync),
      lastSyncAt: typeof obj.lastSyncAt === 'number' ? obj.lastSyncAt : 0,
      lastStatus: typeof obj.lastStatus === 'string' ? obj.lastStatus : ''
    };
  } catch (_e) {
    return def;
  }
}

/** 规范化用户输入的 WebDAV 同步地址；若传入目录路径则自动补全备份文件名。 */
export function normalizeWebDavFileUrl(raw: string): string {
  const s: string = (raw || '').trim();
  if (!s) {
    return '';
  }
  if (s.endsWith('/')) {
    return `${s}${DEFAULT_WEBDAV_FILENAME}`;
  }
  const schemeIdx: number = s.indexOf('://');
  const pathStart: number = schemeIdx >= 0 ? s.indexOf('/', schemeIdx + 3) : s.indexOf('/');
  if (pathStart < 0) {
    return `${s}/${DEFAULT_WEBDAV_FILENAME}`;
  }
  const lastSlash: number = s.lastIndexOf('/');
  const tail: string = lastSlash >= 0 ? s.substring(lastSlash + 1) : s;
  if (tail.indexOf('.') < 0) {
    return `${s}/${DEFAULT_WEBDAV_FILENAME}`;
  }
  return s;
}

const B64_CHARS: string = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** 纯 TypeScript UTF-8 -> Base64 编码，兼容 ArkTS 与宿主 Node。 */
export function encodeBase64Utf8(text: string): string {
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
  let out: string = '';
  for (let i: number = 0; i < bytes.length; i += 3) {
    const b0: number = bytes[i];
    const hasB1: boolean = i + 1 < bytes.length;
    const hasB2: boolean = i + 2 < bytes.length;
    const b1: number = hasB1 ? bytes[i + 1] : 0;
    const b2: number = hasB2 ? bytes[i + 2] : 0;
    const trip: number = (b0 << 16) | (b1 << 8) | b2;
    out += B64_CHARS.charAt((trip >> 18) & 0x3F);
    out += B64_CHARS.charAt((trip >> 12) & 0x3F);
    out += hasB1 ? B64_CHARS.charAt((trip >> 6) & 0x3F) : '=';
    out += hasB2 ? B64_CHARS.charAt(trip & 0x3F) : '=';
  }
  return out;
}

export function buildBasicAuthHeader(username: string, password: string): string {
  return `Basic ${encodeBase64Utf8(`${username}:${password}`)}`;
}

export interface SyncMergeResult {
  events: CountdownEvent[];
  categories: Category[];
  addedEvents: number;
  updatedEvents: number;
  addedCategories: number;
}

function copyEvent(ev: CountdownEvent): CountdownEvent {
  return {
    id: ev.id,
    title: ev.title,
    targetDate: ev.targetDate,
    endDate: ev.endDate || '',
    isLunar: ev.isLunar,
    lunarYear: ev.lunarYear,
    lunarMonth: ev.lunarMonth,
    lunarDay: ev.lunarDay,
    isLeapMonth: ev.isLeapMonth,
    direction: ev.direction,
    repeat: ev.repeat,
    categoryId: ev.categoryId,
    pinned: ev.pinned,
    archived: ev.archived,
    coverId: ev.coverId,
    customBgPath: ev.customBgPath,
    remindDays: ev.remindDays.slice(),
    remindTime: ev.remindTime,
    note: ev.note,
    checklist: ev.checklist.map((c) => ({ id: c.id, text: c.text, done: c.done })),
    createdAt: ev.createdAt,
    updatedAt: ev.updatedAt,
    sortOrder: ev.sortOrder
  };
}

/**
 * 智能合并本地与远端备份：
 * - 同 ID 日子比较 updatedAt，取较新版本；若远端是 photo 封面且本地已有 customBgPath，则保留本机照片路径；
 * - 自定义分类按 ID 合并，不丢内置分类。
 */
export function mergeSyncData(
  localEvents: CountdownEvent[],
  localCategories: Category[],
  remoteEvents: CountdownEvent[],
  remoteCategories: Category[]
): SyncMergeResult {
  const catById: Record<string, Category> = {};
  const mergedCategories: Category[] = [];
  for (const c of localCategories) {
    const copy: Category = {
      id: c.id,
      name: c.name,
      emoji: c.emoji,
      builtin: c.builtin,
      sortOrder: c.sortOrder
    };
    catById[copy.id] = copy;
    mergedCategories.push(copy);
  }
  let addedCategories: number = 0;
  for (const rc of remoteCategories) {
    if (!rc.id || !rc.name) {
      continue;
    }
    const existing: Category | undefined = catById[rc.id];
    if (!existing) {
      const nextCat: Category = {
        id: rc.id,
        name: rc.name.substring(0, 8),
        emoji: rc.emoji || '✨',
        builtin: false,
        sortOrder: mergedCategories.length
      };
      catById[nextCat.id] = nextCat;
      mergedCategories.push(nextCat);
      addedCategories++;
    } else if (!existing.builtin && existing.name !== rc.name) {
      existing.name = rc.name.substring(0, 8);
    }
  }

  const eventMap: Record<string, CountdownEvent> = {};
  const order: string[] = [];
  for (const le of localEvents) {
    const copy: CountdownEvent = copyEvent(le);
    eventMap[copy.id] = copy;
    order.push(copy.id);
  }
  let addedEvents: number = 0;
  let updatedEvents: number = 0;
  for (const re of remoteEvents) {
    if (!re.id) {
      continue;
    }
    const local: CountdownEvent | undefined = eventMap[re.id];
    if (!local) {
      const nextEv: CountdownEvent = copyEvent(re);
      if (nextEv.coverId === 'photo' && !nextEv.customBgPath) {
        nextEv.coverId = 'b_life_sage';
      }
      eventMap[nextEv.id] = nextEv;
      order.push(nextEv.id);
      addedEvents++;
    } else if (re.updatedAt > local.updatedAt) {
      const nextEv: CountdownEvent = copyEvent(re);
      if (nextEv.coverId === 'photo') {
        if (local.customBgPath) {
          nextEv.customBgPath = local.customBgPath;
        } else {
          nextEv.coverId = local.coverId !== 'photo' ? local.coverId : 'b_life_sage';
        }
      }
      eventMap[nextEv.id] = nextEv;
      updatedEvents++;
    }
  }

  const mergedEvents: CountdownEvent[] = [];
  for (const id of order) {
    mergedEvents.push(eventMap[id]);
  }

  return {
    events: mergedEvents,
    categories: mergedCategories,
    addedEvents: addedEvents,
    updatedEvents: updatedEvents,
    addedCategories: addedCategories
  };
}
