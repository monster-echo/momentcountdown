import type common from "@ohos:app.ability.common";
import commentManager from "@hms:core.appgalleryservice.commentManager";
import preferences from "@ohos:data.preferences";
import hilog from "@ohos:hilog";
import { AppConstants } from "@normalized:N&&&entry/src/main/ets/common/Constants&";
class BjcCov {
    coverage: {
        [key: string]: string | number;
    };
    constructor(covData: object) {
        const gcv = "__coverage__";
        let coverage = globalThis[gcv] || (globalThis[gcv] = {});
        if (!coverage[covData.path] && true) {
            coverage[covData.path] = covData;
        }
        this.coverage = coverage[covData.path];
    }
    instrumentFunction(func: number) {
        this.coverage.functions[func].count++;
        this.coverage.functions[func].regions[0].count++;
    }
    instrumentRegion(func: number, region: number) {
        this.coverage.functions[func].regions[region].count++;
    }
    instrumentReturn(func: number, retIdx: number) {
        this.coverage.functions[func].returnes[retIdx].count++;
    }
    instrumentBranch(func: number, branch: number, trueOrFalse: boolean) {
        if (trueOrFalse) {
            this.coverage.functions[func].branches[branch].trueCount++;
            for (let r of Object.values(this.coverage.functions[func].branches[branch].group)) {
                if (r !== branch) {
                    this.coverage.functions[func].branches[r as number].falseCount++;
                }
            }
        }
        else {
            this.coverage.functions[func].branches[branch].falseCount++;
        }
    }
}
let bjccovmwzrwrd2 = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/services/ReviewPrompt.ets", hash: "ffeb493aa9def11b849f7c789ca8ddf6bff087e717a6217fcf890d6b85253067", lineCnt: 46, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "ReviewPrompt.maybePrompt", count: 0, regions: { 0: { startLoc: { line: 15, col: 3 }, endLoc: { line: 34, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 16, col: 56 }, endLoc: { line: 18, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 19, col: 9 }, endLoc: { line: 30, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 30, col: 7 }, endLoc: { line: 33, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 23, col: 92 }, endLoc: { line: 25, col: 8 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 26, col: 7 }, endLoc: { line: 30, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 16, col: 9 }, endLoc: { line: 16, col: 54 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 23, col: 11 }, endLoc: { line: 23, col: 90 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 0 }, 1: { name: "ReviewPrompt.openStore", count: 0, regions: { 0: { startLoc: { line: 37, col: 3 }, endLoc: { line: 44, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 38, col: 5 }, endLoc: { line: 44, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 }, 2: { name: "anonymous_0", count: 0, regions: { 0: { startLoc: { line: 41, col: 14 }, endLoc: { line: 43, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 42, col: 7 }, endLoc: { line: 43, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 } }, exeLine: { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 7, 6: 8, 7: 14, 8: 15, 9: 16, 10: 17, 11: 19, 12: 20, 13: 21, 14: 22, 15: 23, 16: 24, 17: 26, 18: 27, 19: 28, 20: 29, 21: 30, 22: 32, 23: 37, 24: 38, 25: 39, 26: 40, 27: 41, 28: 42 } });
const TAG: string = 'MomentReview';
const KEY_LAST_PROMPT: string = 'review.lastPromptAt';
/**
 * 应用内评分：只在用户真正用起来之后问一次——建满 3 个日子后弹，
 * 之后 90 天内不再打扰。启动、首启、付费页都不弹。
 */
export class ReviewPrompt {
    static async maybePrompt(context: common.UIAbilityContext, createdCount: number): Promise<void> {
        bjccovmwzrwrd2.instrumentFunction(0);
        if (createdCount < AppConstants.REVIEW_MIN_EVENTS) {
            bjccovmwzrwrd2.instrumentBranch(0, 0, true);
            bjccovmwzrwrd2.instrumentRegion(0, 1);
            return;
        }
        else {
            bjccovmwzrwrd2.instrumentBranch(0, 0, false);
        }
        try {
            bjccovmwzrwrd2.instrumentRegion(0, 2);
            const prefs: preferences.Preferences = preferences.getPreferencesSync(context, { name: AppConstants.PREFS_NAME });
            const lastPromptAt: number = prefs.getSync(KEY_LAST_PROMPT, 0) as number;
            if (lastPromptAt > 0 && Date.now() - lastPromptAt < AppConstants.REVIEW_COOLDOWN_MS) {
                bjccovmwzrwrd2.instrumentBranch(0, 1, true);
                bjccovmwzrwrd2.instrumentRegion(0, 4);
                return;
            }
            else {
                bjccovmwzrwrd2.instrumentBranch(0, 1, false);
            }
            bjccovmwzrwrd2.instrumentRegion(0, 5);
            prefs.putSync(KEY_LAST_PROMPT, Date.now());
            await prefs.flush();
            await commentManager.showCommentDialog(context);
            hilog.info(0x0001, TAG, 'comment dialog shown after %{public}d events', createdCount);
        }
        catch (e) {
            bjccovmwzrwrd2.instrumentRegion(0, 3);
            // 未上架 / 设备没有应用市场服务：静默跳过，绝不影响主流程
            hilog.warn(0x0001, TAG, 'showCommentDialog skipped: %{public}s', JSON.stringify(e));
        }
    }
    /** 设置页的「给个好评」：直接打开应用市场详情页。 */
    static openStore(context: common.UIAbilityContext): void {
        bjccovmwzrwrd2.instrumentFunction(1);
        bjccovmwzrwrd2.instrumentRegion(1, 1);
        context.startAbility({
            action: 'ohos.want.action.viewData',
            uri: AppConstants.STORE_DETAIL_URL
        }).catch(() => {
            bjccovmwzrwrd2.instrumentFunction(2);
            bjccovmwzrwrd2.instrumentRegion(2, 1);
            hilog.warn(0x0001, TAG, 'store page unavailable');
        });
    }
}
