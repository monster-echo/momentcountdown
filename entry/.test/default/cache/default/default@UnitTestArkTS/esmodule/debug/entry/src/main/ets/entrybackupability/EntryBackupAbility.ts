import hilog from "@ohos:hilog";
import BackupExtensionAbility from "@ohos:application.BackupExtensionAbility";
import type { BundleVersion } from "@ohos:application.BackupExtensionAbility";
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
let bjccovmwzrwr6t = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/entrybackupability/EntryBackupAbility.ets", hash: "756e3261e86e303bd770f74b6e5ac0105806477090e8e7c88653289631e2f4d4", lineCnt: 21, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "EntryBackupAbility.onBackup", count: 0, regions: { 0: { startLoc: { line: 11, col: 3 }, endLoc: { line: 14, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 12, col: 5 }, endLoc: { line: 14, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 0 }, 1: { name: "EntryBackupAbility.onRestore", count: 0, regions: { 0: { startLoc: { line: 16, col: 3 }, endLoc: { line: 19, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 17, col: 5 }, endLoc: { line: 19, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 } }, exeLine: { 0: 1, 1: 2, 2: 4, 3: 10, 4: 11, 5: 12, 6: 13, 7: 16, 8: 17, 9: 18 } });
const DOMAIN = 0x0001;
/**
 * 系统备份扩展（手机克隆 / 云备份）。数据库和自定义封面都在应用沙箱里，随沙箱一起备份恢复；
 * 这里只需要留一个空的实现入口。
 */
export default class EntryBackupAbility extends BackupExtensionAbility {
    async onBackup() {
        bjccovmwzrwr6t.instrumentFunction(0);
        bjccovmwzrwr6t.instrumentRegion(0, 1);
        hilog.info(DOMAIN, 'MomentBackupAbility', 'onBackup');
        await Promise.resolve();
    }
    async onRestore(bundleVersion: BundleVersion) {
        bjccovmwzrwr6t.instrumentFunction(1);
        bjccovmwzrwr6t.instrumentRegion(1, 1);
        hilog.info(DOMAIN, 'MomentBackupAbility', 'onRestore %{public}s', JSON.stringify(bundleVersion));
        await Promise.resolve();
    }
}
