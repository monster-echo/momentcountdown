import { common } from '@kit.AbilityKit';
import { picker, fileIo as fs } from '@kit.CoreFileKit';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { util } from '@kit.ArkTS';
import { Category, CountdownEvent } from '../common/Types';

const TAG: string = 'MomentBackup';
const APP_TAG: string = 'moment-countdown';
const BACKUP_VERSION: number = 1;

/**
 * 备份文件就是一段明文 JSON：全部日子 + 自定义分类。
 * 用户可以自己看、自己改、换设备时通过系统文件面板导入，不经过任何服务器。
 */
export interface BackupFile {
  app: string;
  version: number;
  exportedAt: number;
  events: CountdownEvent[];
  categories: Category[];
}

export interface ImportSummary {
  eventCount: number;
  categoryCount: number;
  exportedAt: number;
}

function pad2(value: number): string {
  return value < 10 ? `0${value}` : `${value}`;
}

export class BackupService {
  /** 时光倒数_备份_20261128_0930.json */
  static fileName(now: number = Date.now()): string {
    const date: Date = new Date(now);
    return `时光倒数_备份_${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}_` +
      `${pad2(date.getHours())}${pad2(date.getMinutes())}.json`;
  }

  static build(events: CountdownEvent[], categories: Category[]): string {
    const file: BackupFile = {
      app: APP_TAG,
      version: BACKUP_VERSION,
      exportedAt: Date.now(),
      events: events,
      categories: categories
    };
    return JSON.stringify(file, null, 2);
  }

  /** 解析并逐条校验；不是本应用的文件、或里面一个合法日子都没有，返回 null。 */
  static parse(text: string): BackupFile | null {
    try {
      const raw = JSON.parse(text) as BackupFile;
      if (!raw || raw.app !== APP_TAG || !Array.isArray(raw.events)) {
        return null;
      }
      const events: CountdownEvent[] = [];
      for (const item of raw.events) {
        const event: CountdownEvent | null = BackupService.normalizeEvent(item);
        if (event) {
          events.push(event);
        }
      }
      if (events.length === 0) {
        return null;
      }
      const categories: Category[] = [];
      if (Array.isArray(raw.categories)) {
        for (const item of raw.categories) {
          if (item && typeof item.id === 'string' && typeof item.name === 'string' && item.name) {
            const category: Category = {
              id: item.id,
              name: String(item.name).substring(0, 8),
              emoji: typeof item.emoji === 'string' ? item.emoji : '✨',
              builtin: item.builtin === true,
              sortOrder: typeof item.sortOrder === 'number' ? item.sortOrder : categories.length
            };
            categories.push(category);
          }
        }
      }
      const file: BackupFile = {
        app: APP_TAG,
        version: BACKUP_VERSION,
        exportedAt: typeof raw.exportedAt === 'number' ? raw.exportedAt : 0,
        events: events,
        categories: categories
      };
      return file;
    } catch (_e) {
      return null;
    }
  }

  private static normalizeEvent(item: Object): CountdownEvent | null {
    const raw = item as Record<string, Object>;
    if (!raw || typeof raw['id'] !== 'string' || !raw['id'] || typeof raw['title'] !== 'string' || !raw['title']) {
      return null;
    }
    if (typeof raw['targetDate'] !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw['targetDate'])) {
      return null;
    }
    const remindDays: number[] = [];
    if (Array.isArray(raw['remindDays'])) {
      for (const value of raw['remindDays'] as number[]) {
        if (typeof value === 'number' && value >= 0 && value <= 365 && remindDays.indexOf(value) < 0) {
          remindDays.push(Math.floor(value));
        }
      }
    }
    const repeatValue: string = typeof raw['repeat'] === 'string' ? raw['repeat'] as string : 'none';
    const event: CountdownEvent = {
      id: raw['id'] as string,
      title: (raw['title'] as string).substring(0, 20),
      targetDate: raw['targetDate'] as string,
      isLunar: raw['isLunar'] === true,
      lunarYear: typeof raw['lunarYear'] === 'number' ? raw['lunarYear'] as number : 0,
      lunarMonth: typeof raw['lunarMonth'] === 'number' ? raw['lunarMonth'] as number : 0,
      lunarDay: typeof raw['lunarDay'] === 'number' ? raw['lunarDay'] as number : 0,
      isLeapMonth: raw['isLeapMonth'] === true,
      direction: raw['direction'] === 'up' ? 'up' : 'down',
      repeat: repeatValue === 'weekly' || repeatValue === 'monthly' || repeatValue === 'yearly'
        ? repeatValue as 'none' | 'weekly' | 'monthly' | 'yearly' : 'none',
      categoryId: typeof raw['categoryId'] === 'string' ? raw['categoryId'] as string : 'life',
      pinned: raw['pinned'] === true,
      archived: raw['archived'] === true,
      coverId: typeof raw['coverId'] === 'string' && raw['coverId'] ? raw['coverId'] as string : 'b_life_sage',
      customBgPath: '',
      remindDays: remindDays,
      remindTime: typeof raw['remindTime'] === 'string' ? raw['remindTime'] as string : '09:00',
      note: typeof raw['note'] === 'string' ? (raw['note'] as string).substring(0, 200) : '',
      createdAt: typeof raw['createdAt'] === 'number' ? raw['createdAt'] as number : Date.now(),
      updatedAt: Date.now(),
      sortOrder: typeof raw['sortOrder'] === 'number' ? raw['sortOrder'] as number : 0
    };
    return event;
  }

  /** 系统保存面板 → 写入用户选的位置。用户取消返回 false。 */
  static async exportFile(context: common.Context, json: string, name: string): Promise<boolean> {
    try {
      const viewPicker = new picker.DocumentViewPicker(context);
      const options = new picker.DocumentSaveOptions();
      options.newFileNames = [name];
      options.fileSuffixChoices = ['时光倒数备份(.json)|.json'];
      const uris: string[] = await viewPicker.save(options);
      if (!uris || uris.length === 0 || !uris[0]) {
        return false;
      }
      const file = fs.openSync(uris[0], fs.OpenMode.READ_WRITE | fs.OpenMode.TRUNC);
      fs.writeSync(file.fd, json);
      fs.closeSync(file);
      return true;
    } catch (e) {
      hilog.warn(0x0001, TAG, 'export failed: %{public}s', JSON.stringify(e));
      return false;
    }
  }

  /** 系统文件面板选一个备份文件，返回文件内容；取消或读失败返回 null。 */
  static async pickFile(context: common.Context): Promise<string | null> {
    try {
      const viewPicker = new picker.DocumentViewPicker(context);
      const options = new picker.DocumentSelectOptions();
      options.maxSelectNumber = 1;
      options.fileSuffixFilters = ['时光倒数备份(.json)|.json'];
      const uris: string[] = await viewPicker.select(options);
      if (!uris || uris.length === 0 || !uris[0]) {
        return null;
      }
      const file = fs.openSync(uris[0], fs.OpenMode.READ_ONLY);
      try {
        const size: number = fs.statSync(file.fd).size;
        const buffer: ArrayBuffer = new ArrayBuffer(size);
        fs.readSync(file.fd, buffer);
        return util.TextDecoder.create('utf-8').decodeToString(new Uint8Array(buffer));
      } finally {
        fs.closeSync(file);
      }
    } catch (e) {
      hilog.warn(0x0001, TAG, 'pick failed: %{public}s', JSON.stringify(e));
      return null;
    }
  }
}
