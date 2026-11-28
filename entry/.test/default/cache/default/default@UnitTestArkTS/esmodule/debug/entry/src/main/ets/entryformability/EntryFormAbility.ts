import type Want from "@ohos:app.ability.Want";
import formBindingData from "@ohos:app.form.formBindingData";
import FormExtensionAbility from "@ohos:app.form.FormExtensionAbility";
import formInfo from "@ohos:app.form.formInfo";
import hilog from "@ohos:hilog";
import { CardService } from "@normalized:N&&&entry/src/main/ets/services/CardService&";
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
let bjccovmwzrwr6m = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/entryformability/EntryFormAbility.ets", hash: "01d8c784d244ab19649336e05a34a7352a46e8133ee37935c3b97c0fd5c59fb1", lineCnt: 70, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "EntryFormAbility.onAddForm", count: 0, regions: { 0: { startLoc: { line: 16, col: 3 }, endLoc: { line: 24, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 17, col: 5 }, endLoc: { line: 24, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 0 }, 1: { name: "anonymous_0", count: 0, regions: { 0: { startLoc: { line: 20, col: 105 }, endLoc: { line: 22, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 21, col: 7 }, endLoc: { line: 22, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 }, 2: { name: "EntryFormAbility.onUpdateForm", count: 0, regions: { 0: { startLoc: { line: 26, col: 3 }, endLoc: { line: 30, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 27, col: 5 }, endLoc: { line: 30, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "anonymous_1", count: 0, regions: { 0: { startLoc: { line: 27, col: 60 }, endLoc: { line: 29, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 28, col: 7 }, endLoc: { line: 29, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 3 }, 4: { name: "EntryFormAbility.onFormEvent", count: 0, regions: { 0: { startLoc: { line: 33, col: 3 }, endLoc: { line: 46, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 35, col: 9 }, endLoc: { line: 38, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 38, col: 7 }, endLoc: { line: 40, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 41, col: 5 }, endLoc: { line: 46, col: 4 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 37, col: 12 }, endLoc: { line: 37, col: 64 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 1: { startLoc: { line: 41, col: 26 }, endLoc: { line: 41, col: 68 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 }, 2: { startLoc: { line: 42, col: 26 }, endLoc: { line: 42, col: 56 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 4 }, 5: { name: "anonymous_2", count: 0, regions: { 0: { startLoc: { line: 43, col: 68 }, endLoc: { line: 45, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 44, col: 7 }, endLoc: { line: 45, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 5 }, 6: { name: "EntryFormAbility.onChangeFormVisibility", count: 0, regions: { 0: { startLoc: { line: 48, col: 3 }, endLoc: { line: 53, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 50, col: 5 }, endLoc: { line: 52, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 6 }, 7: { name: "anonymous_3", count: 0, regions: { 0: { startLoc: { line: 51, col: 62 }, endLoc: { line: 51, col: 70 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 7 }, 8: { name: "EntryFormAbility.onCastToNormalForm", count: 0, regions: { 0: { startLoc: { line: 55, col: 3 }, endLoc: { line: 57, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 56, col: 5 }, endLoc: { line: 57, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 8 }, 9: { name: "anonymous_4", count: 0, regions: { 0: { startLoc: { line: 56, col: 60 }, endLoc: { line: 56, col: 68 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 9 }, 10: { name: "EntryFormAbility.onRemoveForm", count: 0, regions: { 0: { startLoc: { line: 59, col: 3 }, endLoc: { line: 64, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 60, col: 5 }, endLoc: { line: 64, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 10 }, 11: { name: "anonymous_5", count: 0, regions: { 0: { startLoc: { line: 61, col: 56 }, endLoc: { line: 63, col: 6 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 62, col: 7 }, endLoc: { line: 63, col: 6 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 11 }, 12: { name: "EntryFormAbility.onAcquireFormState", count: 0, regions: { 0: { startLoc: { line: 66, col: 3 }, endLoc: { line: 68, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 67, col: 5 }, endLoc: { line: 68, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 12 } }, exeLine: { 0: 1, 1: 2, 2: 3, 3: 4, 4: 6, 5: 15, 6: 16, 7: 17, 8: 18, 9: 19, 10: 20, 11: 21, 12: 23, 13: 26, 14: 27, 15: 28, 16: 33, 17: 34, 18: 35, 19: 36, 20: 37, 21: 38, 22: 39, 23: 41, 24: 42, 25: 43, 26: 44, 27: 48, 28: 50, 29: 51, 30: 55, 31: 56, 32: 59, 33: 60, 34: 61, 35: 62, 36: 66, 37: 67 } });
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
        bjccovmwzrwr6m.instrumentFunction(0);
        bjccovmwzrwr6m.instrumentRegion(0, 1);
        const formId: string = CardService.formIdOf(want);
        const formName: string = CardService.formNameOf(want);
        hilog.info(0x0001, TAG, 'onAddForm id=%{public}s name=%{public}s', formId, formName);
        CardService.renderForm(this.context, formId, formName, CardService.formDimensionOf(formName)).catch((e: Error) => {
            bjccovmwzrwr6m.instrumentFunction(1);
            bjccovmwzrwr6m.instrumentRegion(1, 1);
            hilog.warn(0x0001, TAG, 'first render failed: %{public}s', e.message);
        });
        return formBindingData.createFormBindingData(CardService.readDefaultsSnapshot(this.context));
    }
    onUpdateForm(formId: string): void {
        bjccovmwzrwr6m.instrumentFunction(2);
        bjccovmwzrwr6m.instrumentRegion(2, 1);
        CardService.renderFormById(this.context, formId).catch((e: Error) => {
            bjccovmwzrwr6m.instrumentFunction(3);
            bjccovmwzrwr6m.instrumentRegion(3, 1);
            hilog.warn(0x0001, TAG, 'update failed id=%{public}s: %{public}s', formId, e.message);
        });
    }
    /** 卡片上的 ⇄ 按钮：postCardAction 的 message 会原样送到这里，形如 {"op":"next"} */
    onFormEvent(formId: string, message: string): void {
        bjccovmwzrwr6m.instrumentFunction(4);
        let op: string = '';
        try {
            bjccovmwzrwr6m.instrumentRegion(4, 1);
            const parsed = JSON.parse(message) as Record<string, string>;
            op = typeof parsed['op'] === 'string' ? (bjccovmwzrwr6m.instrumentBranch(4, 0, true), parsed['op']) : (bjccovmwzrwr6m.instrumentBranch(4, 0, false), '');
        }
        catch (_e) {
            bjccovmwzrwr6m.instrumentRegion(4, 2);
            op = message;
        }
        bjccovmwzrwr6m.instrumentRegion(4, 3);
        const slot: string = op.endsWith('2') ? (bjccovmwzrwr6m.instrumentBranch(4, 1, true), 'secondary') : (bjccovmwzrwr6m.instrumentBranch(4, 1, false), 'primary');
        const step: number = op.startsWith('prev') ? (bjccovmwzrwr6m.instrumentBranch(4, 2, true), -1) : (bjccovmwzrwr6m.instrumentBranch(4, 2, false), 1);
        CardService.cycleEvent(this.context, formId, slot, step).catch((e: Error) => {
            bjccovmwzrwr6m.instrumentFunction(5);
            bjccovmwzrwr6m.instrumentRegion(5, 1);
            hilog.warn(0x0001, TAG, 'cycle failed id=%{public}s: %{public}s', formId, e.message);
        });
    }
    onChangeFormVisibility(newStatus: Record<string, number>): void {
        bjccovmwzrwr6m.instrumentFunction(6);
        // 回到桌面可见时顺手重算，覆盖「跨零点时卡片不可见、定点刷新被延后」的情况
        for (const formId of Object.keys(newStatus)) {
            bjccovmwzrwr6m.instrumentRegion(6, 1);
            CardService.renderFormById(this.context, formId).catch(() => { bjccovmwzrwr6m.instrumentFunction(7); });
        }
    }
    onCastToNormalForm(formId: string): void {
        bjccovmwzrwr6m.instrumentFunction(8);
        bjccovmwzrwr6m.instrumentRegion(8, 1);
        CardService.renderFormById(this.context, formId).catch(() => { bjccovmwzrwr6m.instrumentFunction(9); });
    }
    onRemoveForm(formId: string): void {
        bjccovmwzrwr6m.instrumentFunction(10);
        bjccovmwzrwr6m.instrumentRegion(10, 1);
        hilog.info(0x0001, TAG, 'onRemoveForm id=%{public}s', formId);
        CardService.removeForm(this.context, formId).catch((e: Error) => {
            bjccovmwzrwr6m.instrumentFunction(11);
            bjccovmwzrwr6m.instrumentRegion(11, 1);
            hilog.warn(0x0001, TAG, 'remove binding failed: %{public}s', e.message);
        });
    }
    onAcquireFormState(want: Want): formInfo.FormState {
        bjccovmwzrwr6m.instrumentFunction(12);
        bjccovmwzrwr6m.instrumentRegion(12, 1);
        return formInfo.FormState.READY;
    }
}
