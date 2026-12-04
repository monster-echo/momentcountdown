import { common } from '@kit.AbilityKit';
import { bundleManager } from '@kit.AbilityKit';
import { pasteboard } from '@kit.BasicServicesKit';
import { ACCENT_THEME_IDS, accentSwatch, AppConstants } from '../common/Constants';
import { AccentTheme, LegalDocParams, ThemeMode } from '../common/Types';
import { LengthMetrics } from '@kit.ArkUI';
import { Layout } from '../common/Layout';
import { ThemeManager } from '../common/ThemeManager';
import { AppStore } from '../data/AppStore';
import { BackupFile, BackupService } from '../services/BackupService';
import { ReviewPrompt } from '../services/ReviewPrompt';
import { IapCatalog, IapService } from '../services/IapService';
import { BottomSheet, GhostButton, GroupCard, GroupTitle, PrimaryButton, ProBadge, RowDivider, SettingsRow, ToggleRow, confirmDialog, toast } from '../components/Ui';

/**
 * 我的 / 设置（P7）：按统一模板——Pro 状态卡 → 偏好 → 数据 → 关于。
 * 「我的」页头部显示 Pro 状态，不显示用户信息（无账号）。
 */
@ComponentV2
export struct MeView {
  @Local store: AppStore = AppStore.getInstance();
  @Local version: string = '';
  @Local section: string = '';
  @Local restorePreview: BackupFile | null = null;
  @Local showRestore: boolean = false;
  @Local showTimeSheet: boolean = false;
  @Local pickerInitial: Date = new Date(2000, 0, 1, 9, 0);
  @Local pickedHour: number = 9;
  @Local pickedMinute: number = 0;
  /** 商店价只有从应用市场查到才显示，查不到就只写动作 */
  @Local catalog: IapCatalog = { product: IapService.localProduct(), fromStore: false };

  aboutToAppear(): void {
    try {
      const info: bundleManager.BundleInfo = bundleManager.getBundleInfoForSelfSync(
        bundleManager.BundleFlag.GET_BUNDLE_INFO_DEFAULT);
      this.version = info.versionName;
    } catch (_e) {
      this.version = '1.0.0';
    }
    if (!IapService.isSupported()) {
      return;
    }
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    IapService.queryProduct(ctx).then((catalog: IapCatalog) => {
      this.catalog = catalog;
    }).catch(() => {});
  }

  private proPriceLine(): string {
    const price: string = this.catalog.fromStore ? this.catalog.product.priceText : '';
    return price !== '' ? `${price} 一次买断` : '一次买断';
  }

  private stack(): NavPathStack {
    return this.store.meStack;
  }

  /**
   * 默认提醒时间。用页内面板 + TimePicker，而不是系统的 TimePickerDialog：
   * 系统弹窗顶上会带一行日期标题，选时间的时候很突兀。
   */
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
        toast(this.getUIContext(), '这不是有效的时光倒数备份文件');
        return;
      }
      this.restorePreview = file;
      this.confirmRestore(file);
    }).catch(() => {
      toast(this.getUIContext(), '读取失败，请重试');
    });
  }

  /** 恢复前先让用户选：合并（保留现有，同 id 覆盖）还是整体覆盖。 */
  private confirmRestore(file: BackupFile): void {
    this.restorePreview = file;
    this.showRestore = true;
  }

  private runImport(overwrite: boolean): void {
    const file: BackupFile | null = this.restorePreview;
    if (!file) {
      this.showRestore = false;
      return;
    }
    if (overwrite) {
      confirmDialog(this.getUIContext(), '确认覆盖？', '现有的日子会全部被删除，只保留备份内容。', '覆盖', true, () => {
        this.doImport(file, true);
      });
      return;
    }
    this.doImport(file, false);
  }

  private doImport(file: BackupFile, overwrite: boolean): void {
    this.showRestore = false;
    this.store.importBackup(file, overwrite).then((total: number) => {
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


  private contactUs(): void {
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    ctx.startAbility({
      action: 'ohos.want.action.sendToData',
      uri: `mailto:${AppConstants.SUPPORT_EMAIL}?subject=${encodeURIComponent('时光倒数反馈')}`
    }).catch(() => {
      this.getUIContext().showAlertDialog({
        title: '联系我们',
        message: `邮件：${AppConstants.SUPPORT_EMAIL}\n运营者：${AppConstants.OPERATOR}`,
        confirm: {
          value: '复制邮箱',
          action: () => {
            this.copyEmail();
          }
        }
      });
    });
  }

  private copyEmail(): void {
    try {
      const data: pasteboard.PasteData = pasteboard.createData(pasteboard.MIMETYPE_TEXT_PLAIN, AppConstants.SUPPORT_EMAIL);
      pasteboard.getSystemPasteboard().setDataSync(data);
      toast(this.getUIContext(), '邮箱已复制');
    } catch (_e) {
      // 剪贴板不可用时静默
    }
  }

  private themeLabel(): string {
    const mode: ThemeMode = this.store.settings.themeMode;
    return mode === 'light' ? '浅色' : mode === 'dark' ? '深色' : '跟随系统';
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
            Text('时光倒数 Pro')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor('#F7E6C4')
            ProBadge({ label: '已解锁' })
          }
        } else {
          Text('时光倒数 Pro')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor('#F7E6C4')
          Text('全部封面 · 照片封面 · 卡片皮肤')
            .fontSize(13)
            .fontColor('#CCF7E6C4')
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
    .height(36)
    .borderRadius(12)
    .backgroundColor(this.store.settings.themeMode === mode ? $r('app.color.bg_card') : Color.Transparent)
    .onClick(() => {
      this.setThemeMode(mode);
    })
  }

  @Builder
  body() {
    if (this.section === '') {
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
        SettingsRow({ title: '外观', hint: true, onTap: (): void => { this.section = 'appearance'; } })
        RowDivider({ inset: 16 })
        SettingsRow({ title: '数据', hint: true, onTap: (): void => { this.section = 'data'; } })
        RowDivider({ inset: 16 })
        SettingsRow({ title: '关于', hint: true, onTap: (): void => { this.section = 'about'; } })
      }
    }
    .width('100%')
  }

  @Builder
  sectionHeader(title: string) {
    Row({ space: 6 }) {
      SymbolGlyph($r('sys.symbol.chevron_left')).fontSize(20).fontColor([$r('app.color.ink_primary')])
      Text(title).fontSize(20).fontWeight(FontWeight.Bold).fontColor($r('app.color.ink_primary'))
    }
    .width('100%')
    .height(44)
    .onClick((): void => { this.section = ''; })
    .accessibilityText('返回我的')
  }

  @Builder
  sectionView() {
    Column({ space: Layout.S24 }) {
      if (this.section === 'appearance') {
        this.sectionHeader('外观')
        GroupTitle({ text: '偏好' })
        GroupCard() {
          SettingsRow({ title: '默认提醒时间', value: this.store.settings.defaultRemindTime, hint: true, onTap: () => this.pickRemindTime() })
          RowDivider({ inset: 16 })
          ToggleRow({ title: '正数日从第 1 天开始', accent: this.store.palette.accent,
            isOn: this.store.settings.countFrom === 'day1',
            onChange: (value: boolean) => {
              const next = this.store.cloneSettings();
              next.countFrom = value ? 'day1' : 'day0';
              this.store.persistSettings(next).catch(() => {});
            } })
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
            Row({ space: 16 }) {
              ForEach(ACCENT_THEME_IDS, (theme: AccentTheme) => {
                Stack() {
                  Column().width(32).height(32).borderRadius(16).backgroundColor(accentSwatch(theme)).border({ width: 2, color: $r('app.color.bg_card') })
                  if (this.store.settings.accent === theme) {
                    Column().width(36).height(36).borderRadius(20).border({ width: 2, color: $r('app.color.ink_primary') })
                  }
                }.width(36).height(36).accessibilityText('主题色').onClick(() => {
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
      } else if (this.section === 'data') {
        this.sectionHeader('数据')
        GroupCard() {
          SettingsRow({ title: '备份导出', hint: true, onTap: () => this.exportBackup() })
          RowDivider({ inset: 16 })
          SettingsRow({ title: '从备份恢复', hint: true, onTap: () => this.pickRestore() })
          RowDivider({ inset: 16 })
          SettingsRow({ title: '归档的日子', value: `${this.store.archivedViews.length}`, hint: true, onTap: () => { this.stack().pushPath({ name: 'archive' }); } })
        }
      } else {
        this.sectionHeader('关于')
        GroupCard() {
          SettingsRow({ title: '给个好评', hint: true, onTap: () => {
            const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
            ReviewPrompt.openStore(ctx);
          } })
          RowDivider({ inset: 16 })
          SettingsRow({ title: '联系我们 / 官方社群', value: AppConstants.SUPPORT_EMAIL, onTap: () => this.contactUs() })
          RowDivider({ inset: 16 })
          SettingsRow({ title: '隐私政策', hint: true, onTap: () => {
            const params: LegalDocParams = { docType: 'privacy' };
            this.stack().pushPath({ name: 'legal', param: params });
          } })
          RowDivider({ inset: 16 })
          SettingsRow({ title: '用户协议', hint: true, onTap: () => {
            const params: LegalDocParams = { docType: 'agreement' };
            this.stack().pushPath({ name: 'legal', param: params });
          } })
          RowDivider({ inset: 16 })
          SettingsRow({ title: '版本', value: this.version })
        }
        Text('无账号 · 无广告 · 数据只保存在本机').fontSize(12).fontColor($r('app.color.ink_secondary')).width('100%').textAlign(TextAlign.Center)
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
    .height(36)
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
    }
    .width('100%')
    .height('100%')
  }

  @Builder
  pageBody() {
    Column() {
      // 标题和内容放进同一个限宽列，左边缘才对齐；宽屏（平板分栏 / 2in1）整列居中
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
