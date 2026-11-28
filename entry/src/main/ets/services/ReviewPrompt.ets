import { common } from '@kit.AbilityKit';
import { commentManager } from '@kit.AppGalleryKit';
import { preferences } from '@kit.ArkData';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { AppConstants } from '../common/Constants';

const TAG: string = 'MomentReview';
const KEY_LAST_PROMPT: string = 'review.lastPromptAt';

/**
 * 应用内评分：只在用户真正用起来之后问一次——建满 3 个日子后弹，
 * 之后 90 天内不再打扰。启动、首启、付费页都不弹。
 */
export class ReviewPrompt {
  static async maybePrompt(context: common.UIAbilityContext, createdCount: number): Promise<void> {
    if (createdCount < AppConstants.REVIEW_MIN_EVENTS) {
      return;
    }
    try {
      const prefs: preferences.Preferences =
        preferences.getPreferencesSync(context, { name: AppConstants.PREFS_NAME });
      const lastPromptAt: number = prefs.getSync(KEY_LAST_PROMPT, 0) as number;
      if (lastPromptAt > 0 && Date.now() - lastPromptAt < AppConstants.REVIEW_COOLDOWN_MS) {
        return;
      }
      prefs.putSync(KEY_LAST_PROMPT, Date.now());
      await prefs.flush();
      await commentManager.showCommentDialog(context);
      hilog.info(0x0001, TAG, 'comment dialog shown after %{public}d events', createdCount);
    } catch (e) {
      // 未上架 / 设备没有应用市场服务：静默跳过，绝不影响主流程
      hilog.warn(0x0001, TAG, 'showCommentDialog skipped: %{public}s', JSON.stringify(e));
    }
  }

  /** 设置页的「给个好评」：直接打开应用市场详情页。 */
  static openStore(context: common.UIAbilityContext): void {
    context.startAbility({
      action: 'ohos.want.action.viewData',
      uri: AppConstants.STORE_DETAIL_URL
    }).catch(() => {
      hilog.warn(0x0001, TAG, 'store page unavailable');
    });
  }
}
