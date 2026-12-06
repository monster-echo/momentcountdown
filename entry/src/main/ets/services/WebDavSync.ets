import { http } from '@kit.NetworkKit';
import { hilog } from '@kit.PerformanceAnalysisKit';
import {
  WebDavConfig,
  buildBasicAuthHeader,
  defaultWebDavConfig,
  normalizeWebDavFileUrl,
  parseWebDavConfig
} from '../model/SyncProtocol';
import { AppStore } from '../data/AppStore';
import { EventDatabase } from '../data/EventDatabase';
import { BackupFile, BackupService } from './BackupService';

const TAG: string = 'MomentWebDAV';
const SETTING_KEY: string = 'webdav_config';

export interface SyncOutcome {
  ok: boolean;
  message: string;
}

/**
 * 可选 WebDAV 云同步（兼容坚果云、Nextcloud、群晖等标准 WebDAV）：
 * 默认关闭，仅在用户主动填写服务器地址时按 HTTP Basic Auth 拉取/合并/上传明文 JSON 备份。
 */
@ObservedV2
export class WebDavSync {
  private static instance: WebDavSync | null = null;

  @Trace config: WebDavConfig = defaultWebDavConfig();
  @Trace syncing: boolean = false;

  private loaded: boolean = false;

  static getInstance(): WebDavSync {
    if (!WebDavSync.instance) {
      WebDavSync.instance = new WebDavSync();
    }
    return WebDavSync.instance;
  }

  async ensureLoaded(db: EventDatabase): Promise<void> {
    if (this.loaded) {
      return;
    }
    this.loaded = true;
    try {
      const raw: string = await db.getPref(SETTING_KEY, '');
      this.config = parseWebDavConfig(raw);
    } catch (_e) {
      // ignore
    }
  }

  async saveConfig(db: EventDatabase, next: WebDavConfig): Promise<void> {
    this.config = {
      enabled: next.enabled,
      url: next.url.trim(),
      username: next.username.trim(),
      password: next.password,
      autoSync: next.autoSync,
      lastSyncAt: next.lastSyncAt,
      lastStatus: next.lastStatus
    };
    await db.setPref(SETTING_KEY, JSON.stringify(this.config));
  }

  async autoSyncOnStartup(store: AppStore): Promise<void> {
    await this.ensureLoaded(store.database);
    if (!this.config.autoSync || !this.config.url.trim()) {
      return;
    }
    await this.syncNow(store, true);
  }

  async testConnection(cfg: WebDavConfig): Promise<SyncOutcome> {
    const fileUrl: string = normalizeWebDavFileUrl(cfg.url);
    if (!fileUrl || !/^https?:\/\//i.test(fileUrl)) {
      return { ok: false, message: '请输入正确的 http(s) WebDAV 地址' };
    }
    const req = http.createHttp();
    try {
      const headers: Record<string, string> = {};
      if (cfg.username) {
        headers['Authorization'] = buildBasicAuthHeader(cfg.username, cfg.password);
      }
      const resp = await req.request(fileUrl, {
        method: http.RequestMethod.GET,
        header: headers,
        connectTimeout: 5000,
        readTimeout: 6000
      });
      if (resp.responseCode === 200) {
        return { ok: true, message: '连接成功，云端已有同步备份' };
      }
      if (resp.responseCode === 404) {
        return { ok: true, message: '连接成功（云端尚无文件，首次同步将自动创建）' };
      }
      if (resp.responseCode === 401 || resp.responseCode === 403) {
        return { ok: false, message: `鉴权失败（HTTP ${resp.responseCode}），请检查账号与应用密码` };
      }
      return { ok: false, message: `服务器返回 HTTP ${resp.responseCode}` };
    } catch (e) {
      return { ok: false, message: `连接失败：${e instanceof Error ? e.message : '网络不可达'}` };
    } finally {
      req.destroy();
    }
  }

  async syncNow(store: AppStore, silent: boolean = false): Promise<SyncOutcome> {
    await this.ensureLoaded(store.database);
    const fileUrl: string = normalizeWebDavFileUrl(this.config.url);
    if (!fileUrl || !/^https?:\/\//i.test(fileUrl)) {
      return { ok: false, message: '请先填写 WebDAV 地址' };
    }
    if (this.syncing) {
      return { ok: false, message: '正在同步中' };
    }
    this.syncing = true;
    const req = http.createHttp();
    try {
      const authHeaders: Record<string, string> = {};
      if (this.config.username) {
        authHeaders['Authorization'] = buildBasicAuthHeader(this.config.username, this.config.password);
      }

      const getResp = await req.request(fileUrl, {
        method: http.RequestMethod.GET,
        header: authHeaders,
        connectTimeout: 6000,
        readTimeout: 10000
      });

      let mergedLabel: string = '';
      if (getResp.responseCode === 200 && typeof getResp.result === 'string' && getResp.result.trim()) {
        const parsed: BackupFile | null = BackupService.parse(getResp.result, true);
        if (parsed) {
          mergedLabel = await store.mergeWebDavBackup(parsed);
        } else if (!silent) {
          hilog.warn(0x0001, TAG, 'remote backup invalid, overwriting cleanly');
        }
      } else if (getResp.responseCode === 401 || getResp.responseCode === 403) {
        const msg: string = `同步失败：鉴权失败（${getResp.responseCode}）`;
        await this.updateStatus(store.database, msg);
        return { ok: false, message: msg };
      } else if (getResp.responseCode !== 404 && getResp.responseCode >= 400) {
        const msg: string = `同步失败：HTTP ${getResp.responseCode}`;
        await this.updateStatus(store.database, msg);
        return { ok: false, message: msg };
      }

      const json: string = BackupService.build(store.events, store.categories);
      const putHeaders: Record<string, string> = {
        'Content-Type': 'application/json; charset=utf-8'
      };
      if (this.config.username) {
        putHeaders['Authorization'] = buildBasicAuthHeader(this.config.username, this.config.password);
      }
      const putResp = await req.request(fileUrl, {
        method: http.RequestMethod.PUT,
        header: putHeaders,
        extraData: json,
        connectTimeout: 6000,
        readTimeout: 12000
      });
      if (putResp.responseCode >= 200 && putResp.responseCode < 300) {
        const msg: string = mergedLabel ? `同步完成（${mergedLabel}）` : '已上传最新备份到云端';
        await this.updateStatus(store.database, msg);
        return { ok: true, message: msg };
      }
      const failMsg: string = `上传失败：HTTP ${putResp.responseCode}`;
      await this.updateStatus(store.database, failMsg);
      return { ok: false, message: failMsg };
    } catch (e) {
      const msg: string = `同步失败：${e instanceof Error ? e.message : '网络异常'}`;
      await this.updateStatus(store.database, msg);
      return { ok: false, message: msg };
    } finally {
      req.destroy();
      this.syncing = false;
    }
  }

  private async updateStatus(db: EventDatabase, status: string): Promise<void> {
    const next: WebDavConfig = {
      enabled: this.config.enabled,
      url: this.config.url,
      username: this.config.username,
      password: this.config.password,
      autoSync: this.config.autoSync,
      lastSyncAt: Date.now(),
      lastStatus: status
    };
    await this.saveConfig(db, next);
  }
}
