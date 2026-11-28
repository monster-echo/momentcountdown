import { Want } from '@kit.AbilityKit';
import { formBindingData, FormExtensionAbility, formInfo, formProvider } from '@kit.FormKit';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { CardService } from '../services/CardService';

const TAG: string = 'MomentFormAbility';

/**
 * 桌面卡片的提供方，跑在独立进程里。
 *
 * onAddForm 必须同步返回一份数据：先用主进程留下的「最近的日子」快照让卡片立刻有内容，
 * 再异步读库按这张卡片自己的绑定重算并 updateForm。之后每日定点刷新、应用内改动触发的
 * reloadAllForms 都走 onUpdateForm → 直接读库重算，所以卡片永远和库里的数据一致。
 */
export default class EntryFormAbility extends FormExtensionAbility {
  onAddForm(want: Want): formBindingData.FormBindingData {
    const formId: string = CardService.formIdOf(want);
    const formName: string = CardService.formNameOf(want);
    hilog.info(0x0001, TAG, 'onAddForm id=%{public}s name=%{public}s', formId, formName);
    CardService.renderForm(this.context, formId, formName, CardService.formDimensionOf(formName)).catch((e: Error) => {
      hilog.warn(0x0001, TAG, 'first render failed: %{public}s', e.message);
    });
    return formBindingData.createFormBindingData(CardService.readDefaultsSnapshot(this.context));
  }

  onUpdateForm(formId: string): void {
    CardService.renderFormById(this.context, formId).catch((e: Error) => {
      hilog.warn(0x0001, TAG, 'update failed id=%{public}s: %{public}s', formId, e.message);
    });
  }

  /** 卡片上的 ⇄ 按钮：postCardAction 的 message 会原样送到这里，形如 {"op":"next"} */
  onFormEvent(formId: string, message: string): void {
    let op: string = '';
    try {
      const parsed = JSON.parse(message) as Record<string, string>;
      op = typeof parsed['op'] === 'string' ? parsed['op'] : '';
    } catch (_e) {
      op = message;
    }
    const slot: string = op.endsWith('2') ? 'secondary' : 'primary';
    const step: number = op.startsWith('prev') ? -1 : 1;
    CardService.cycleEvent(this.context, formId, slot, step).catch((e: Error) => {
      hilog.warn(0x0001, TAG, 'cycle failed id=%{public}s: %{public}s', formId, e.message);
    });
  }

  onChangeFormVisibility(newStatus: Record<string, number>): void {
    // 回到桌面可见时顺手重算，覆盖「跨零点时卡片不可见、定点刷新被延后」的情况
    for (const formId of Object.keys(newStatus)) {
      CardService.renderFormById(this.context, formId).catch(() => {});
    }
  }

  onCastToNormalForm(formId: string): void {
    CardService.renderFormById(this.context, formId).catch(() => {});
  }

  onRemoveForm(formId: string): void {
    hilog.info(0x0001, TAG, 'onRemoveForm id=%{public}s', formId);
    CardService.removeForm(this.context, formId).catch((e: Error) => {
      hilog.warn(0x0001, TAG, 'remove binding failed: %{public}s', e.message);
    });
  }

  onAcquireFormState(want: Want): formInfo.FormState {
    return formInfo.FormState.READY;
  }
}
