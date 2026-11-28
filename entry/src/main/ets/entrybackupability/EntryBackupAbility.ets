import { hilog } from '@kit.PerformanceAnalysisKit';
import { BackupExtensionAbility, BundleVersion } from '@kit.CoreFileKit';

const DOMAIN = 0x0001;

/**
 * 系统备份扩展（手机克隆 / 云备份）。数据库和自定义封面都在应用沙箱里，随沙箱一起备份恢复；
 * 这里只需要留一个空的实现入口。
 */
export default class EntryBackupAbility extends BackupExtensionAbility {
  async onBackup() {
    hilog.info(DOMAIN, 'MomentBackupAbility', 'onBackup');
    await Promise.resolve();
  }

  async onRestore(bundleVersion: BundleVersion) {
    hilog.info(DOMAIN, 'MomentBackupAbility', 'onRestore %{public}s', JSON.stringify(bundleVersion));
    await Promise.resolve();
  }
}
