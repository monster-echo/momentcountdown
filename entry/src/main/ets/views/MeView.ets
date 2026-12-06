import { common, bundleManager } from '@kit.AbilityKit';
import { pasteboard } from '@kit.BasicServicesKit';
import { ACCENT_THEME_IDS, accentSwatch, AppConstants } from '../common/Constants';
import { AccentTheme, CountdownEvent, LegalDocParams, ThemeMode, WeekStartDay } from '../common/Types';
import { Layout } from '../common/Layout';
import { ThemeManager } from '../common/ThemeManager';
import { AppStore } from '../data/AppStore';
import { exportEventsToIcs, parseIcsToEvents } from '../model/IcsCodec';
import { WebDavConfig } from '../model/SyncProtocol';
import { BackupFile, BackupService } from '../services/BackupService';
import { ReviewPrompt } from '../services/ReviewPrompt';
import { IapCatalog, IapService } from '../services/IapService';
import { SyncOutcome, WebDavSync } from '../services/WebDavSync';
import { PinLockOverlay, PinOverlayMode } from '../components/PinLockOverlay';
import {
  BottomSheet,
  ConfirmOverlay,
  GhostButton,
  GroupCard,
  GroupTitle,
  PrimaryButton,
  ProBadge,
  RowDivider,
  SettingsRow,
  ToggleRow,
  toast
} from '../components/Ui';

/**
 * 我的 / 设置（P7）：Pro 状态卡 → 外观 / 数据 / 关于 三大二级分区。
 * 支持 JSON 备份与恢复、标准 .ics 日历导入导出、可选 WebDAV 云同步，以及系统返回手势回退到首页。
 */
@ComponentV2
export struct MeView {
  @Local store: AppStore = AppStore.getInstance();
  @Local webdav: WebDavSync = WebDavSync.getInstance();
  @Local version: string = '';
  @Local restorePreview: BackupFile | null = null;
  @Local showRestore: boolean = false;
  @Local showOverwriteConfirm: boolean = false;
  @Local showTimeSheet: boolean = false;
  @Local pickerInitial: Date = new Date(2000, 0, 1, 9, 0);
  @Local pickedHour: number = 9;
  @Local pickedMinute: number = 0;
  @Local catalog: IapCatalog = { product: IapService.localProduct(), fromStore: false, available: false, error: '' };

  // WebDAV 表单状态
  @Local davUrl: string = '';
  @Local davUser: string = '';
  @Local davPass: string = '';
  @Local davAutoSync: boolean = false;
  @Local davBusy: boolean = false;
  @Local davStatus: string = '';

  // 应用隐私密码锁管理层
  @Local showPinOverlay: boolean = false;
  @Local pinOverlayMode: PinOverlayMode = 'setup';
  /** 'disable' | 'change' */
  @Local pinVerifyFollowup: string = '';
  private pinCountedInSheetDepth: boolean = false;

  aboutToAppear(): void {
    try {
      const info: bundleManager.BundleInfo = bundleManager.getBundleInfoForSelfSync(
        bundleManager.BundleFlag.GET_BUNDLE_INFO_DEFAULT);
      this.version = info.versionName;
    } catch (_e) {
      this.version = '1.1.0';
    }
    this.loadWebDavState();
    if (!IapService.isSupported()) {
      return;
    }
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    IapService.queryProduct(ctx).then((catalog: IapCatalog) => {
      this.catalog = catalog;
    }).catch(() => {});
  }

  aboutToDisappear(): void {
    this.closePinOverlay();
  }

  private openPinSetup(): void {
    this.pinOverlayMode = 'setup';
    this.pinVerifyFollowup = '';
    if (!this.pinCountedInSheetDepth) {
      this.store.tabSheetDepth++;
      this.pinCountedInSheetDepth = true;
    }
    this.store.mePinOverlayOpen = true;
    this.showPinOverlay = true;
  }

  private openPinVerify(followup: string): void {
    this.pinOverlayMode = 'verify';
    this.pinVerifyFollowup = followup;
    if (!this.pinCountedInSheetDepth) {
      this.store.tabSheetDepth++;
      this.pinCountedInSheetDepth = true;
    }
    this.store.mePinOverlayOpen = true;
    this.showPinOverlay = true;
  }

  private closePinOverlay(): void {
    this.showPinOverlay = false;
    this.store.mePinOverlayOpen = false;
    this.pinVerifyFollowup = '';
    if (this.pinCountedInSheetDepth) {
      this.store.tabSheetDepth--;
      this.pinCountedInSheetDepth = false;
    }
  }

  @Monitor('store.mePinOverlayOpen')
  onPinOverlayStoreChange(): void {
    if (!this.store.mePinOverlayOpen && this.showPinOverlay) {
      this.closePinOverlay();
    }
  }

  private loadWebDavState(): void {
    this.webdav.ensureLoaded(this.store.database).then(() => {
      this.davUrl = this.webdav.config.url;
      this.davUser = this.webdav.config.username;
      this.davPass = this.webdav.config.password;
      this.davAutoSync = this.webdav.config.autoSync;
      this.davStatus = this.webdav.config.lastStatus;
    }).catch(() => {});
  }

  private buildDavConfig(): WebDavConfig {
    return {
      enabled: this.davUrl.trim().length > 0,
      url: this.davUrl.trim(),
      username: this.davUser.trim(),
      password: this.davPass,
      autoSync: this.davAutoSync,
      lastSyncAt: this.webdav.config.lastSyncAt,
      lastStatus: this.davStatus
    };
  }

  private async persistDavConfig(): Promise<void> {
    await this.webdav.saveConfig(this.store.database, this.buildDavConfig());
  }

  private testDav(): void {
    if (this.davBusy) {
      return;
    }
    this.davBusy = true;
    this.davStatus = '正在检测连接…';
    const cfg: WebDavConfig = this.buildDavConfig();
    this.persistDavConfig().then(() => {
      return this.webdav.testConnection(cfg);
    }).then((res: SyncOutcome) => {
      this.davBusy = false;
      this.davStatus = res.message;
      toast(this.getUIContext(), res.message);
    }).catch(() => {
      this.davBusy = false;
      this.davStatus = '连接检测失败';
    });
  }

  private syncDavNow(): void {
    if (this.davBusy) {
      return;
    }
    this.davBusy = true;
    this.davStatus = '正在同步…';
    this.persistDavConfig().then(() => {
      return this.webdav.syncNow(this.store, false);
    }).then((res: SyncOutcome) => {
      this.davBusy = false;
      this.davStatus = res.message;
      toast(this.getUIContext(), res.message);
    }).catch(() => {
      this.davBusy = false;
      this.davStatus = '同步失败，请稍后重试';
    });
  }

  private proPriceLine(): string {
    const price: string = this.catalog.fromStore ? this.catalog.product.priceText : '';
    return price !== '' ? `${price} 一次买断` : '一次买断 · 永久使用';
  }

  private stack(): NavPathStack {
    return this.store.meStack;
  }

  private pickRemindTime(): void {
    const parts: string[] = this.store.settings.defaultRemindTime.split(':');
    const hour: number = Number(parts[0]) || 9;
    const minute: number = Number(parts[1]) || 0;
    this.pickedHour = hour;
    this.pickedMinute = minute;
    this.pickerInitial = new Date(2000, 0, 1, hour, minute);
    this.showTimeSheet = true;
  }

  private confirmRemindTime(): void {
    const next = this.store.cloneSettings();
    next.defaultRemindTime = `${this.pickedHour < 10 ? '0' : ''}${this.pickedHour}:${this.pickedMinute < 10 ? '0' : ''}${this.pickedMinute}`;
    this.store.persistSettings(next).catch(() => {});
    this.showTimeSheet = false;
    toast(this.getUIContext(), `以后新建的日子默认 ${next.defaultRemindTime} 提醒`);
  }

  @Builder
  timeSheet() {
    Column({ space: 4 }) {
      TimePicker({ selected: this.pickerInitial })
        .useMilitaryTime(true)
        .loop(true)
        .selectedTextStyle({ color: $r('app.color.ink_primary'), font: { size: 20, weight: FontWeight.Bold } })
        .textStyle({ color: $r('app.color.ink_secondary'), font: { size: 18 } })
        .disappearTextStyle({ color: $r('app.color.hint_text'), font: { size: 16 } })
        .width('100%')
        .height(256)
        .onChange((value: TimePickerResult) => {
          this.pickedHour = value.hour ?? 9;
          this.pickedMinute = value.minute ?? 0;
        })
      PrimaryButton({
        label: '确定',
        onTap: () => {
          this.confirmRemindTime();
        }
      })
    }
    .width('100%')
    .alignItems(HorizontalAlign.Center)
  }

  private exportBackup(): void {
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    const json: string = BackupService.build(this.store.events, this.store.categories);
    BackupService.exportFile(ctx, json, BackupService.fileName()).then((ok: boolean) => {
      toast(this.getUIContext(), ok ? '备份已导出' : '已取消');
    }).catch(() => {
      toast(this.getUIContext(), '导出失败，请重试');
    });
  }

  private pickRestore(): void {
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    BackupService.pickFile(ctx).then((text: string | null) => {
      if (!text) {
        return;
      }
      const file: BackupFile | null = BackupService.parse(text);
      if (!file) {
        toast(this.getUIContext(), `这不是有效的${AppConstants.APP_NAME}备份文件`);
        return;
      }
      this.restorePreview = file;
      this.showRestore = true;
    }).catch(() => {
      toast(this.getUIContext(), '读取失败，请重试');
    });
  }

  private exportIcs(): void {
    const active: CountdownEvent[] = this.store.events.filter((ev: CountdownEvent) => !ev.archived);
    if (active.length === 0) {
      toast(this.getUIContext(), '还没有可导出的日子');
      return;
    }
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    const ics: string = exportEventsToIcs(active, this.store.categories, Date.now(), AppConstants.APP_NAME);
    BackupService.exportIcsFile(ctx, ics, BackupService.icsFileName()).then((ok: boolean) => {
      toast(this.getUIContext(), ok ? `已导出 ${active.length} 条日历日程 (.ics)` : '已取消');
    }).catch(() => {
      toast(this.getUIContext(), '导出失败，请重试');
    });
  }

  private importIcs(): void {
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    BackupService.pickIcsFile(ctx).then((text: string | null) => {
      if (!text) {
        return;
      }
      const events: CountdownEvent[] = parseIcsToEvents(text, Date.now());
      if (events.length === 0) {
        toast(this.getUIContext(), '该 .ics 文件中没有可识别的日程');
        return;
      }
      this.store.importIcsEvents(events).then((count: number) => {
        this.store.meSection = '';
        this.store.activeTab = 0;
        toast(this.getUIContext(), `已从日历导入 ${count} 个日子`);
      }).catch(() => {
        toast(this.getUIContext(), '导入失败，请重试');
      });
    }).catch(() => {
      toast(this.getUIContext(), '读取文件失败，请重试');
    });
  }

  private runImport(overwrite: boolean): void {
    const file: BackupFile | null = this.restorePreview;
    if (!file) {
      this.showRestore = false;
      return;
    }
    if (overwrite) {
      this.showRestore = false;
      this.showOverwriteConfirm = true;
      return;
    }
    this.doImport(file, false);
  }

  private doImport(file: BackupFile, overwrite: boolean): void {
    this.showRestore = false;
    this.showOverwriteConfirm = false;
    this.store.importBackup(file, overwrite).then((total: number) => {
      this.store.meSection = '';
      this.store.activeTab = 0;
      toast(this.getUIContext(), `恢复完成，现在共 ${total} 个日子`);
    }).catch(() => {
      toast(this.getUIContext(), '恢复失败，请重试');
    });
  }

  @Builder
  restoreDialog(file: BackupFile) {
    Stack() {
      Column()
        .width('100%')
        .height('100%')
        .backgroundColor($r('app.color.scrim'))
        .onClick(() => {
          this.showRestore = false;
        })

      Column({ space: 16 }) {
        Text('从备份恢复')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor($r('app.color.ink_primary'))
        Text(`包含 ${file.events.length} 个日子、${file.categories.length} 个分类。\n\n合并：保留现有日子，备份里相同的日子会被覆盖。\n覆盖：删掉现有日子，只保留备份内容。`)
          .fontSize(14)
          .lineHeight(22)
          .fontColor($r('app.color.ink_secondary'))
          .width('100%')
        PrimaryButton({
          label: '合并',
          onTap: () => {
            this.runImport(false);
          }
        })
        GhostButton({
          label: '覆盖现有日子',
          danger: true,
          onTap: () => {
            this.runImport(true);
          }
        })
        GhostButton({
          label: '取消',
          onTap: () => {
            this.showRestore = false;
          }
        })
      }
      .width('88%')
      .constraintSize({ maxWidth: 440 })
      .padding(24)
      .borderRadius(20)
      .backgroundColor($r('app.color.bg_card'))
      .alignItems(HorizontalAlign.Start)
    }
    .width('100%')
    .height('100%')
  }

  /** 联系我们：立即复制邮箱到剪贴板并给出轻提示，同时尝试拉起邮件客户端（无系统弹窗）。 */
  private contactUs(): void {
    this.copyEmail();
    try {
      const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
      ctx.startAbility({
        action: 'ohos.want.action.sendToData',
        uri: `mailto:${AppConstants.SUPPORT_EMAIL}?subject=${encodeURIComponent(`${AppConstants.APP_NAME}反馈`)}`
      }).catch(() => {});
    } catch (_e) {
      // 无邮件客户端时已复制邮箱，静默即可
    }
  }

  private copyEmail(): void {
    try {
      const data: pasteboard.PasteData = pasteboard.createData(pasteboard.MIMETYPE_TEXT_PLAIN, AppConstants.SUPPORT_EMAIL);
      pasteboard.getSystemPasteboard().setDataSync(data);
      toast(this.getUIContext(), `联系邮箱已复制：${AppConstants.SUPPORT_EMAIL}`);
    } catch (_e) {
      toast(this.getUIContext(), AppConstants.SUPPORT_EMAIL);
    }
  }

  private setThemeMode(mode: ThemeMode): void {
    const next = this.store.cloneSettings();
    next.themeMode = mode;
    this.store.persistSettings(next).catch(() => {});
    ThemeManager.applyMode(mode);
    setTimeout(() => {
      this.store.refreshToday();
    }, 120);
  }

  // ------------------------------------------------------------------ 各区块

  @Builder
  proCard() {
    Stack({ alignContent: Alignment.TopStart }) {
      Column()
        .width('100%')
        .height('100%')
        .linearGradient({ angle: 135, colors: [['#3B2F23', 0], ['#5A4530', 1]] })
      Text('PRO')
        .fontSize(56)
        .fontWeight(FontWeight.Bold)
        .fontColor('#1AF7E6C4')
        .letterSpacing(2)
        .position({ x: '100%', y: '100%' })
        .markAnchor({ x: 150, y: 92 })
      Column({ space: Layout.S8 }) {
        if (this.store.isPro) {
          Row({ space: Layout.S8 }) {
            Text(`${AppConstants.APP_NAME} Pro`)
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor('#F7E6C4')
            ProBadge({ label: '已解锁' })
          }
        } else {
          Text(`${AppConstants.APP_NAME} Pro`)
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor('#F7E6C4')
          Text('全部封面 · 照片封面 · 卡片皮肤')
            .fontSize(13)
            .fontColor('#E6F7E6C4')
          Text(this.proPriceLine())
            .fontSize(13)
            .fontWeight(FontWeight.Medium)
            .fontColor($r('app.color.on_accent'))
            .padding({ left: 12, right: 12, top: 4, bottom: 4 })
            .borderRadius(99)
            .backgroundColor($r('app.color.pro_gold'))
            .margin({ top: Layout.S4 })
        }
      }
      .alignItems(HorizontalAlign.Start)
      .padding(Layout.S24)
    }
    .width('100%')
    .height(this.store.isPro ? 96 : 140)
    .borderRadius(Layout.R_CARD)
    .clip(true)
    .onClick(() => {
      if (!this.store.isPro) {
        this.stack().pushPath({ name: 'pro' });
      }
    })
  }

  @Builder
  themeOption(mode: ThemeMode, label: string) {
    Button({ type: ButtonType.Normal, stateEffect: true }) {
      Text(label)
        .fontSize(14)
        .fontWeight(this.store.settings.themeMode === mode ? FontWeight.Medium : FontWeight.Regular)
        .fontColor(this.store.settings.themeMode === mode ? $r('app.color.ink_primary') : $r('app.color.ink_secondary'))
        .textAlign(TextAlign.Center)
    }
    .layoutWeight(1)
    .height(44)
    .borderRadius(12)
    .backgroundColor(this.store.settings.themeMode === mode ? $r('app.color.bg_card') : Color.Transparent)
    .onClick(() => {
      this.setThemeMode(mode);
    })
  }

  @Builder
  weekStartOption(value: WeekStartDay, label: string) {
    Button({ type: ButtonType.Normal, stateEffect: true }) {
      Text(label)
        .fontSize(14)
        .fontWeight(this.store.settings.weekStart === value ? FontWeight.Medium : FontWeight.Regular)
        .fontColor(this.store.settings.weekStart === value ? $r('app.color.ink_primary') : $r('app.color.ink_secondary'))
        .textAlign(TextAlign.Center)
    }
    .layoutWeight(1)
    .height(44)
    .borderRadius(12)
    .backgroundColor(this.store.settings.weekStart === value ? $r('app.color.bg_card') : Color.Transparent)
    .onClick(() => {
      const next = this.store.cloneSettings();
      next.weekStart = value;
      this.store.persistSettings(next).catch(() => {});
    })
  }

  @Builder
  body() {
    if (this.store.meSection === '') {
      this.hub()
    } else {
      this.sectionView()
    }
  }

  @Builder
  hub() {
    Column({ space: Layout.S24 }) {
      this.proCard()
      GroupCard() {
        SettingsRow({
          title: '外观与偏好',
          value: '主题 · 提醒 · 历法',
          hint: true,
          onTap: (): void => { this.store.meSection = 'appearance'; }
        })
        RowDivider({ inset: 16 })
        SettingsRow({
          title: '安全与数据',
          value: '密码锁 · 备份 · 日历 · WebDAV',
          hint: true,
          onTap: (): void => {
            this.loadWebDavState();
            this.store.meSection = 'data';
          }
        })
        RowDivider({ inset: 16 })
        SettingsRow({
          title: '关于',
          value: '协议 · 联系 · 版本',
          hint: true,
          onTap: (): void => { this.store.meSection = 'about'; }
        })
      }
    }
    .width('100%')
  }

  @Builder
  sectionHeader(title: string) {
    Row({ space: 8 }) {
      Image($r('app.media.ic_chevron_left'))
        .width(16)
        .height(16)
        .fillColor($r('app.color.ink_primary'))
        .draggable(false)
      Text(title)
        .fontSize(20)
        .fontWeight(FontWeight.Bold)
        .fontColor($r('app.color.ink_primary'))
    }
    .width('100%')
    .height(44)
    .alignItems(VerticalAlign.Center)
    .onClick((): void => { this.store.meSection = ''; })
    .accessibilityText('返回我的')
  }

  @Builder
  webDavSection() {
    Column({ space: Layout.S12 }) {
      TextInput({ text: this.davUrl, placeholder: 'WebDAV 地址（如 https://dav.jianguoyun.com/dav/moment/）' })
        .width('100%')
        .height(44)
        .fontSize(13)
        .fontColor($r('app.color.ink_primary'))
        .placeholderColor($r('app.color.ink_secondary'))
        .caretColor(this.store.palette.accent)
        .backgroundColor($r('app.color.bg_primary'))
        .borderRadius(Layout.R_CONTROL)
        .border({ width: 1, color: $r('app.color.field_border') })
        .onChange((val: string) => {
          this.davUrl = val;
        })

      TextInput({ text: this.davUser, placeholder: '账号 / 邮箱' })
        .width('100%')
        .height(44)
        .fontSize(13)
        .fontColor($r('app.color.ink_primary'))
        .placeholderColor($r('app.color.ink_secondary'))
        .caretColor(this.store.palette.accent)
        .backgroundColor($r('app.color.bg_primary'))
        .borderRadius(Layout.R_CONTROL)
        .border({ width: 1, color: $r('app.color.field_border') })
        .onChange((val: string) => {
          this.davUser = val;
        })

      TextInput({ text: this.davPass, placeholder: '应用专用密码' })
        .type(InputType.Password)
        .width('100%')
        .height(44)
        .fontSize(13)
        .fontColor($r('app.color.ink_primary'))
        .placeholderColor($r('app.color.ink_secondary'))
        .caretColor(this.store.palette.accent)
        .backgroundColor($r('app.color.bg_primary'))
        .borderRadius(Layout.R_CONTROL)
        .border({ width: 1, color: $r('app.color.field_border') })
        .onChange((val: string) => {
          this.davPass = val;
        })

      Row({ space: Layout.S12 }) {
        Column({ space: 2 }) {
          Text('启动时自动同步')
            .fontSize(14)
            .fontColor($r('app.color.ink_primary'))
          Text('按修改时间智能合并日子与自定义分类')
            .fontSize(12)
            .fontColor($r('app.color.ink_secondary'))
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Start)

        Toggle({ type: ToggleType.Switch, isOn: this.davAutoSync })
          .selectedColor(this.store.palette.accent)
          .switchPointColor($r('app.color.bg_card'))
          .onChange((on: boolean) => {
            this.davAutoSync = on;
            this.persistDavConfig().catch(() => {});
          })
      }
      .width('100%')
      .constraintSize({ minHeight: 48 })

      Row({ space: Layout.S12 }) {
        Button({ type: ButtonType.Normal, stateEffect: true }) {
          Text(this.davBusy ? '处理中…' : '测试连接')
            .fontSize(14)
            .fontWeight(FontWeight.Medium)
            .fontColor($r('app.color.ink_primary'))
        }
        .layoutWeight(1)
        .height(44)
        .borderRadius(Layout.R_CONTROL)
        .backgroundColor($r('app.color.bg_track'))
        .enabled(!this.davBusy)
        .onClick(() => {
          this.testDav();
        })

        Button({ type: ButtonType.Normal, stateEffect: true }) {
          Text(this.davBusy ? '同步中…' : '立即同步')
            .fontSize(14)
            .fontWeight(FontWeight.Bold)
            .fontColor($r('app.color.on_accent'))
        }
        .layoutWeight(1)
        .height(44)
        .borderRadius(Layout.R_CONTROL)
        .backgroundColor(this.store.palette.strong)
        .enabled(!this.davBusy)
        .onClick(() => {
          this.syncDavNow();
        })
      }
      .width('100%')

      if (this.davStatus !== '') {
        Text(this.davStatus)
          .fontSize(12)
          .fontColor($r('app.color.ink_secondary'))
          .width('100%')
      }
    }
    .width('100%')
    .padding(Layout.S16)
    .borderRadius(Layout.R_CARD)
    .backgroundColor($r('app.color.bg_card'))
  }

  @Builder
  sectionView() {
    Column({ space: Layout.S24 }) {
      if (this.store.meSection === 'appearance') {
        this.sectionHeader('外观与偏好')
        GroupCard() {
          SettingsRow({ title: '默认提醒时间', value: this.store.settings.defaultRemindTime, hint: true, onTap: () => this.pickRemindTime() })
          RowDivider({ inset: 16 })
          ToggleRow({
            title: '正数日从第 1 天开始',
            accent: this.store.palette.accent,
            isOn: this.store.settings.countFrom === 'day1',
            onChange: (value: boolean) => {
              const next = this.store.cloneSettings();
              next.countFrom = value ? 'day1' : 'day0';
              this.store.persistSettings(next).catch(() => {});
            }
          })
          RowDivider({ inset: 16 })
          Column({ space: 12 }) {
            Text('每周起始日').fontSize(15).fontColor($r('app.color.ink_primary')).width('100%')
            Row() {
              this.weekStartOption('mon', '周一')
              this.weekStartOption('sun', '周日')
            }.width('100%').padding(4).backgroundColor($r('app.color.bg_track')).borderRadius(12)
          }.width('100%').padding({ left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S12 }).alignItems(HorizontalAlign.Start)
          RowDivider({ inset: 16 })
          Column({ space: 12 }) {
            Text('2 月 29 日的每年重复').fontSize(15).fontColor($r('app.color.ink_primary')).width('100%')
            Row() {
              this.leapOption('feb28', '按 2 月 28 日')
              this.leapOption('mar1', '按 3 月 1 日')
            }.width('100%').padding(4).backgroundColor($r('app.color.bg_track')).borderRadius(12)
          }.width('100%').padding({ left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S12 }).alignItems(HorizontalAlign.Start)
          RowDivider({ inset: 16 })
          Column({ space: 12 }) {
            Text('主题色').fontSize(15).fontColor($r('app.color.ink_primary')).width('100%')
            Row({ space: 12 }) {
              ForEach(ACCENT_THEME_IDS, (theme: AccentTheme) => {
                Stack() {
                  Column().width(32).height(32).borderRadius(16).backgroundColor(accentSwatch(theme)).border({ width: 2, color: $r('app.color.bg_card') })
                  if (this.store.settings.accent === theme) {
                    Column().width(38).height(38).borderRadius(19).border({ width: 2, color: $r('app.color.ink_primary') })
                  }
                }
                .width(44)
                .height(44)
                .accessibilityText('主题色')
                .onClick(() => {
                  const next = this.store.cloneSettings();
                  next.accent = theme;
                  this.store.persistSettings(next).catch(() => {});
                })
              }, (theme: AccentTheme) => `${theme}_${this.store.settings.accent === theme}`)
            }.width('100%')
          }.width('100%').padding({ left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S12 }).alignItems(HorizontalAlign.Start)
          RowDivider({ inset: 16 })
          Column({ space: 12 }) {
            Text('深色模式').fontSize(15).fontColor($r('app.color.ink_primary')).width('100%')
            Row() {
              this.themeOption('system', '跟随系统')
              this.themeOption('light', '浅色')
              this.themeOption('dark', '深色')
            }.width('100%').padding(4).backgroundColor($r('app.color.bg_track')).borderRadius(12)
          }.width('100%').padding({ left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S12 }).alignItems(HorizontalAlign.Start)
        }
      } else if (this.store.meSection === 'data') {
        this.sectionHeader('安全与数据')
        Column({ space: Layout.S8 }) {
          GroupTitle({ text: '隐私安全（本机加密校验，断网可用）' })
          GroupCard() {
            SettingsRow({
              title: '应用密码锁',
              value: this.store.hasPinLock() ? '已开启 · 点击关闭' : '未开启 · 4 位密码',
              hint: true,
              onTap: () => {
                if (this.store.hasPinLock()) {
                  this.openPinVerify('disable');
                } else {
                  this.openPinSetup();
                }
              }
            })
            if (this.store.hasPinLock()) {
              RowDivider({ inset: 16 })
              SettingsRow({
                title: '修改解锁密码',
                value: '重新设置 4 位数字',
                hint: true,
                onTap: () => {
                  this.openPinVerify('change');
                }
              })
            }
          }
        }
        .width('100%')

        Column({ space: Layout.S8 }) {
          GroupTitle({ text: '本地文件与日历互通' })
          GroupCard() {
            SettingsRow({ title: '备份导出 (.json)', value: '日子 · 清单 · 分类', hint: true, onTap: () => this.exportBackup() })
            RowDivider({ inset: 16 })
            SettingsRow({ title: '从备份恢复 (.json)', value: '合并或覆盖', hint: true, onTap: () => this.pickRestore() })
            RowDivider({ inset: 16 })
            SettingsRow({ title: '导出日历文件 (.ics)', value: '兼容系统日历', hint: true, onTap: () => this.exportIcs() })
            RowDivider({ inset: 16 })
            SettingsRow({ title: '导入日历文件 (.ics)', value: '零日历权限', hint: true, onTap: () => this.importIcs() })
            RowDivider({ inset: 16 })
            SettingsRow({
              title: '归档的日子',
              value: `${this.store.archivedViews.length}`,
              hint: true,
              onTap: () => { this.stack().pushPath({ name: 'archive' }); }
            })
          }
        }
        .width('100%')

        Column({ space: Layout.S8 }) {
          GroupTitle({ text: '可选 WebDAV 云同步（自备网盘，默认关闭）' })
          this.webDavSection()
        }
        .width('100%')
      } else {
        this.sectionHeader('关于')
        GroupCard() {
          SettingsRow({
            title: '给个好评',
            hint: true,
            onTap: () => {
              const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
              ReviewPrompt.openStore(ctx);
            }
          })
          RowDivider({ inset: 16 })
          SettingsRow({ title: '联系我们（点击复制邮箱）', value: AppConstants.SUPPORT_EMAIL, onTap: () => this.contactUs() })
          RowDivider({ inset: 16 })
          SettingsRow({
            title: '隐私政策',
            hint: true,
            onTap: () => {
              const params: LegalDocParams = { docType: 'privacy' };
              this.stack().pushPath({ name: 'legal', param: params });
            }
          })
          RowDivider({ inset: 16 })
          SettingsRow({
            title: '用户协议',
            hint: true,
            onTap: () => {
              const params: LegalDocParams = { docType: 'agreement' };
              this.stack().pushPath({ name: 'legal', param: params });
            }
          })
          RowDivider({ inset: 16 })
          SettingsRow({ title: '版本', value: this.version })
        }
        Text('无账号 · 无广告 · 默认数据只保存在本机')
          .fontSize(12)
          .fontColor($r('app.color.ink_secondary'))
          .width('100%')
          .textAlign(TextAlign.Center)
      }
    }
    .width('100%')
  }

  @Builder
  leapOption(value: string, label: string) {
    Button({ type: ButtonType.Normal, stateEffect: true }) {
      Text(label)
        .fontSize(14)
        .fontWeight(this.store.settings.leapDayRule === value ? FontWeight.Medium : FontWeight.Regular)
        .fontColor(this.store.settings.leapDayRule === value ? $r('app.color.ink_primary') : $r('app.color.ink_secondary'))
        .textAlign(TextAlign.Center)
    }
    .layoutWeight(1)
    .height(44)
    .borderRadius(12)
    .backgroundColor(this.store.settings.leapDayRule === value ? $r('app.color.bg_card') : Color.Transparent)
    .onClick(() => {
      const next = this.store.cloneSettings();
      next.leapDayRule = value === 'mar1' ? 'mar1' : 'feb28';
      this.store.persistSettings(next).catch(() => {});
    })
  }

  build() {
    Stack() {
      this.pageBody()
      if (this.showRestore && this.restorePreview) {
        this.restoreDialog(this.restorePreview)
      }
      ConfirmOverlay({
        show: this.showOverwriteConfirm && this.restorePreview !== null,
        title: '确认覆盖现有日子？',
        message: '现有的日子会全部删除，仅保留备份文件中的内容。',
        confirmText: '确认覆盖',
        danger: true,
        onConfirm: () => {
          if (this.restorePreview) {
            this.doImport(this.restorePreview, true);
          }
        },
        onCancel: () => {
          this.showOverwriteConfirm = false;
        }
      })
      BottomSheet({
        show: this.showTimeSheet,
        title: '默认提醒时间',
        panelHeight: 372,
        bottomInset: Layout.useSidebar(this.store.currentBreakpoint) ? 0 : this.store.safeBottomVp,
        floating: Layout.useSidebar(this.store.currentBreakpoint),
        maxWidth: 480,
        onClose: () => {
          this.showTimeSheet = false;
        }
      }) {
        this.timeSheet()
      }
      if (this.showPinOverlay) {
        PinLockOverlay({
          mode: this.pinOverlayMode,
          verifyHint: this.pinVerifyFollowup === 'disable' ? '验证当前密码后关闭应用密码锁' : '验证当前密码后设置新密码',
          onSetupDone: (newPin: string) => {
            this.closePinOverlay();
            this.store.enablePinLock(newPin).then((ok: boolean) => {
              toast(this.getUIContext(), ok ? '应用密码锁已开启' : '密码设置失败');
            }).catch(() => {});
          },
          onVerified: () => {
            if (this.pinVerifyFollowup === 'disable') {
              this.closePinOverlay();
              this.store.disablePinLock().then(() => {
                toast(this.getUIContext(), '应用密码锁已关闭');
              }).catch(() => {});
            } else {
              this.pinVerifyFollowup = '';
              this.pinOverlayMode = 'setup';
            }
          },
          onCancel: () => {
            this.closePinOverlay();
          }
        })
      }
    }
    .width('100%')
    .height('100%')
  }

  @Builder
  pageBody() {
    Column() {
      Column() {
        Row({ space: 12 }) {
          Text('我的')
            .fontSize(28)
            .fontWeight(FontWeight.Bold)
            .fontColor($r('app.color.ink_primary'))
        }
        .width('100%')
        .padding({ left: Layout.gutter(this.store.currentBreakpoint), right: 16, top: 12, bottom: 12 })

        Scroll() {
          Column() {
            this.body()
          }
          .width('100%')
          .padding({
            left: Layout.gutter(this.store.currentBreakpoint),
            right: Layout.gutter(this.store.currentBreakpoint),
            top: Layout.S4,
            bottom: Layout.S32 + this.store.safeBottomVp + Layout.tabBarInset(this.store.currentBreakpoint)
          })
        }
        .width('100%')
        .layoutWeight(1)
        .align(Alignment.Top)
        .edgeEffect(EdgeEffect.Spring)
        .scrollBar(BarState.Off)
      }
      .width('100%')
      .height('100%')
      .constraintSize({
        maxWidth: Layout.readingMax(this.store.currentBreakpoint) + Layout.gutter(this.store.currentBreakpoint) * 2
      })
    }
    .width('100%')
    .height('100%')
    .alignItems(HorizontalAlign.Center)
  }
}
