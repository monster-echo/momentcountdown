import { AbilityConstant, UIAbility, Want } from '@kit.AbilityKit';
import { window } from '@kit.ArkUI';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { ThemeManager } from '../common/ThemeManager';

const DOMAIN: number = 0x0001;
const TAG: string = 'MomentCardEdit';

/**
 * 桌面卡片编辑页（form_config.json 的 formConfigAbility 指向这里）。
 * 桌面长按卡片 →「编辑」时启动，want 里带着被编辑卡片的 ID。
 */
export default class CardEditAbility extends UIAbility {
  private readFormId(want: Want): string {
    if (!want.parameters) {
      return '';
    }
    const direct: Object | undefined = want.parameters['formId'];
    if (typeof direct === 'string' && direct) {
      return direct;
    }
    const identity: Object | undefined = want.parameters['ohos.extra.param.key.form_identity'];
    if (typeof identity === 'string' && identity) {
      return identity;
    }
    return '';
  }

  onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    const formId: string = this.readFormId(want);
    hilog.info(DOMAIN, TAG, 'onCreate formId=%{public}s', formId);
    AppStorage.setOrCreate('editFormId', formId);
    ThemeManager.init(this.context.getApplicationContext(), null);
  }

  onNewWant(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    AppStorage.setOrCreate('editFormId', this.readFormId(want));
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    windowStage.getMainWindow((err, win) => {
      const errCode: number = err ? err.code : 0;
      if (errCode === 0 && win) {
        ThemeManager.init(this.context.getApplicationContext(), win);
      }
    });
    windowStage.loadContent('pages/CardEditPage', (err) => {
      if (err.code) {
        hilog.error(DOMAIN, TAG, 'loadContent failed: %{public}s', JSON.stringify(err));
      }
    });
  }
}
