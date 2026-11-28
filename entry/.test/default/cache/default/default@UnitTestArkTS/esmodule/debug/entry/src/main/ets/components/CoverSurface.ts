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
let bjccovmwzrwra4 = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/components/CoverSurface.ets", hash: "3fceef9595cf2b1a122c0460207d406f52f1383985d453fc725451a6d4d8fb7c", lineCnt: 103, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "setInitiallyProvidedValue", count: 0, regions: { 0: { startLoc: { line: 14, col: 51 }, endLoc: { line: 22, col: 31 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 0 }, 1: { name: "updateStateVars", count: 0, regions: { 0: { startLoc: { line: 14, col: 33 }, endLoc: { line: 22, col: 18 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 }, 2: { name: "coverId", count: 0, regions: { 0: { startLoc: { line: 14, col: 33 }, endLoc: { line: 14, col: 40 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "coverId", count: 0, regions: { 0: { startLoc: { line: 14, col: 33 }, endLoc: { line: 14, col: 48 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 3 }, 4: { name: "radius", count: 0, regions: { 0: { startLoc: { line: 15, col: 9 }, endLoc: { line: 15, col: 15 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 4 }, 5: { name: "radius", count: 0, regions: { 0: { startLoc: { line: 15, col: 9 }, endLoc: { line: 15, col: 23 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 5 }, 6: { name: "muted", count: 0, regions: { 0: { startLoc: { line: 17, col: 9 }, endLoc: { line: 17, col: 14 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 6 }, 7: { name: "muted", count: 0, regions: { 0: { startLoc: { line: 17, col: 9 }, endLoc: { line: 17, col: 23 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 7 }, 8: { name: "tall", count: 0, regions: { 0: { startLoc: { line: 19, col: 9 }, endLoc: { line: 19, col: 13 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 8 }, 9: { name: "tall", count: 0, regions: { 0: { startLoc: { line: 19, col: 9 }, endLoc: { line: 19, col: 22 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 9 }, 10: { name: "legible", count: 0, regions: { 0: { startLoc: { line: 21, col: 9 }, endLoc: { line: 21, col: 16 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 10 }, 11: { name: "legible", count: 0, regions: { 0: { startLoc: { line: 21, col: 9 }, endLoc: { line: 21, col: 25 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 11 }, 12: { name: "photoPath", count: 0, regions: { 0: { startLoc: { line: 22, col: 9 }, endLoc: { line: 22, col: 18 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 12 }, 13: { name: "photoPath", count: 0, regions: { 0: { startLoc: { line: 22, col: 9 }, endLoc: { line: 22, col: 26 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 13 }, 14: { name: "paint", count: 0, regions: { 0: { startLoc: { line: 28, col: 3 }, endLoc: { line: 53, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 29, col: 50 }, endLoc: { line: 31, col: 6 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 33, col: 9 }, endLoc: { line: 35, col: 6 }, count: 0, ignored: 0 }, 3: { startLoc: { line: 35, col: 7 }, endLoc: { line: 39, col: 6 }, count: 0, ignored: 0 }, 4: { startLoc: { line: 46, col: 9 }, endLoc: { line: 48, col: 6 }, count: 0, ignored: 0 }, 5: { startLoc: { line: 48, col: 7 }, endLoc: { line: 52, col: 6 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 29, col: 9 }, endLoc: { line: 29, col: 48 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 14 }, 15: { name: "onCoverChange", count: 0, regions: { 0: { startLoc: { line: 55, col: 3 }, endLoc: { line: 57, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 56, col: 5 }, endLoc: { line: 57, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 15 }, 16: { name: "initialRender", count: 0, regions: { 0: { startLoc: { line: 59, col: 3 }, endLoc: { line: 101, col: 4 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 80, col: 13 }, endLoc: { line: 85, col: 12 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 91, col: 15 }, endLoc: { line: 93, col: 14 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 16 }, 17: { name: "anonymous_1", count: 0, regions: { 0: { startLoc: { line: 60, col: 5 }, endLoc: { line: 100, col: 15 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 17 }, 18: { name: "anonymous_2", count: 0, regions: { 0: { startLoc: { line: 61, col: 7 }, endLoc: { line: 95, col: 8 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 61, col: 34 }, endLoc: { line: 74, col: 8 }, count: 0, ignored: 0 }, 2: { startLoc: { line: 74, col: 14 }, endLoc: { line: 95, col: 8 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 61, col: 11 }, endLoc: { line: 61, col: 32 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 18 }, 19: { name: "anonymous_3", count: 0, regions: { 0: { startLoc: { line: 62, col: 9 }, endLoc: { line: 67, col: 15 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 19 }, 20: { name: "anonymous_4", count: 0, regions: { 0: { startLoc: { line: 62, col: 9 }, endLoc: { line: 66, col: 27 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 20 }, 21: { name: "anonymous_5", count: 0, regions: { 0: { startLoc: { line: 67, col: 9 }, endLoc: { line: 73, col: 12 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 21 }, 22: { name: "anonymous_6", count: 0, regions: { 0: { startLoc: { line: 75, col: 9 }, endLoc: { line: 75, col: 15 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 22 }, 23: { name: "anonymous_7", count: 0, regions: { 0: { startLoc: { line: 75, col: 9 }, endLoc: { line: 94, col: 12 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 23 }, 24: { name: "anonymous_8", count: 0, regions: { 0: { startLoc: { line: 78, col: 20 }, endLoc: { line: 85, col: 12 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 24 }, 25: { name: "anonymous_9", count: 0, regions: { 0: { startLoc: { line: 86, col: 25 }, endLoc: { line: 94, col: 12 }, count: 0, ignored: 0 }, 1: { startLoc: { line: 89, col: 69 }, endLoc: { line: 93, col: 14 }, count: 0, ignored: 0 } }, branches: { 0: { startLoc: { line: 89, col: 17 }, endLoc: { line: 89, col: 67 }, trueCount: 0, falseCount: 0, group: {}, ignored: 0 } }, ignored: 0, index: 25 } }, exeLine: { 0: 1, 1: 2, 2: 4, 3: 13, 4: 14, 5: 15, 6: 17, 7: 19, 8: 21, 9: 22, 10: 23, 11: 24, 12: 25, 13: 26, 14: 28, 15: 29, 16: 30, 17: 32, 18: 33, 19: 34, 20: 35, 21: 37, 22: 38, 23: 40, 24: 41, 25: 42, 26: 43, 27: 44, 28: 46, 29: 47, 30: 48, 31: 49, 32: 50, 33: 51, 34: 55, 35: 56, 36: 59, 37: 60, 38: 61, 39: 62, 40: 63, 41: 64, 42: 65, 43: 66, 44: 67, 45: 68, 46: 69, 47: 70, 48: 71, 49: 72, 50: 74, 51: 75, 52: 76, 53: 77, 54: 78, 55: 79, 56: 80, 57: 81, 58: 82, 59: 83, 60: 84, 61: 86, 62: 87, 63: 88, 64: 89, 65: 90, 66: 91, 67: 92, 68: 97, 69: 98, 70: 99, 71: 100 } });
if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface CoverSurface_Params {
    coverId?: string;
    radius?: number;
    muted?: boolean;
    tall?: boolean;
    legible?: boolean;
    photoPath?: string;
    settings?: RenderingContextSettings;
    ctx?: CanvasRenderingContext2D;
    widthVp?: number;
    heightVp?: number;
}
import hilog from "@ohos:hilog";
import { CoverPainter } from "@normalized:N&&&entry/src/main/ets/components/CoverPainter&";
import type { CoverDrawOptions } from "@normalized:N&&&entry/src/main/ets/components/CoverPainter&";
const TAG: string = 'MomentCover';
export class CoverSurface extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__coverId = new SynchedPropertySimpleOneWayPU(params.coverId, this, "coverId");
        this.__radius = new SynchedPropertySimpleOneWayPU(params.radius, this, "radius");
        this.__muted = new SynchedPropertySimpleOneWayPU(params.muted, this, "muted");
        this.__tall = new SynchedPropertySimpleOneWayPU(params.tall, this, "tall");
        this.__legible = new SynchedPropertySimpleOneWayPU(params.legible, this, "legible");
        this.__photoPath = new SynchedPropertySimpleOneWayPU(params.photoPath, this, "photoPath");
        this.settings = new RenderingContextSettings(true);
        this.ctx = new CanvasRenderingContext2D(this.settings);
        this.widthVp = 0;
        this.heightVp = 0;
        this.setInitiallyProvidedValue(params);
        this.declareWatch("coverId", this.onCoverChange);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: CoverSurface_Params) {
        bjccovmwzrwra4.instrumentFunction(0);
        if (params.coverId === undefined) {
            this.__coverId.set('b_exam_night');
        }
        else {
        }
        if (params.radius === undefined) {
            this.__radius.set(0);
        }
        else {
        }
        if (params.muted === undefined) {
            this.__muted.set(false);
        }
        else {
        }
        if (params.tall === undefined) {
            this.__tall.set(false);
        }
        else {
        }
        if (params.legible === undefined) {
            this.__legible.set(false);
        }
        else {
        }
        if (params.photoPath === undefined) {
            this.__photoPath.set('');
        }
        else {
        }
        if (params.settings !== undefined) {
            this.settings = params.settings;
        }
        else {
        }
        if (params.ctx !== undefined) {
            this.ctx = params.ctx;
        }
        else {
        }
        if (params.widthVp !== undefined) {
            this.widthVp = params.widthVp;
        }
        else {
        }
        if (params.heightVp !== undefined) {
            this.heightVp = params.heightVp;
        }
        else {
        }
    }
    updateStateVars(params: CoverSurface_Params) {
        bjccovmwzrwra4.instrumentFunction(1);
        this.__coverId.reset(params.coverId);
        this.__radius.reset(params.radius);
        this.__muted.reset(params.muted);
        this.__tall.reset(params.tall);
        this.__legible.reset(params.legible);
        this.__photoPath.reset(params.photoPath);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__coverId.purgeDependencyOnElmtId(rmElmtId);
        this.__radius.purgeDependencyOnElmtId(rmElmtId);
        this.__muted.purgeDependencyOnElmtId(rmElmtId);
        this.__tall.purgeDependencyOnElmtId(rmElmtId);
        this.__legible.purgeDependencyOnElmtId(rmElmtId);
        this.__photoPath.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__coverId.aboutToBeDeleted();
        this.__radius.aboutToBeDeleted();
        this.__muted.aboutToBeDeleted();
        this.__tall.aboutToBeDeleted();
        this.__legible.aboutToBeDeleted();
        this.__photoPath.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __coverId: SynchedPropertySimpleOneWayPU<string>;
    get coverId() {
        bjccovmwzrwra4.instrumentFunction(2);
        return this.__coverId.get();
    }
    set coverId(newValue: string) {
        bjccovmwzrwra4.instrumentFunction(3);
        this.__coverId.set(newValue);
    }
    private __radius: SynchedPropertySimpleOneWayPU<number>;
    get radius() {
        bjccovmwzrwra4.instrumentFunction(4);
        return this.__radius.get();
    }
    set radius(newValue: number) {
        bjccovmwzrwra4.instrumentFunction(5);
        this.__radius.set(newValue);
    }
    /** 已过期：灰阶 */
    private __muted: SynchedPropertySimpleOneWayPU<boolean>;
    get muted() {
        bjccovmwzrwra4.instrumentFunction(6);
        return this.__muted.get();
    }
    set muted(newValue: boolean) {
        bjccovmwzrwra4.instrumentFunction(7);
        this.__muted.set(newValue);
    }
    /** 高图布局：插画挪到右上 */
    private __tall: SynchedPropertySimpleOneWayPU<boolean>;
    get tall() {
        bjccovmwzrwra4.instrumentFunction(8);
        return this.__tall.get();
    }
    set tall(newValue: boolean) {
        bjccovmwzrwra4.instrumentFunction(9);
        this.__tall.set(newValue);
    }
    /** 底部压暗，保证深色封面上的小字可读 */
    private __legible: SynchedPropertySimpleOneWayPU<boolean>;
    get legible() {
        bjccovmwzrwra4.instrumentFunction(10);
        return this.__legible.get();
    }
    set legible(newValue: boolean) {
        bjccovmwzrwra4.instrumentFunction(11);
        this.__legible.set(newValue);
    }
    private __photoPath: SynchedPropertySimpleOneWayPU<string>;
    get photoPath() {
        bjccovmwzrwra4.instrumentFunction(12);
        return this.__photoPath.get();
    }
    set photoPath(newValue: string) {
        bjccovmwzrwra4.instrumentFunction(13);
        this.__photoPath.set(newValue);
    }
    private settings: RenderingContextSettings;
    private ctx: CanvasRenderingContext2D;
    private widthVp: number;
    private heightVp: number;
    private paint(): void {
        bjccovmwzrwra4.instrumentFunction(14);
        if (this.widthVp <= 0 || this.heightVp <= 0) {
            bjccovmwzrwra4.instrumentBranch(14, 0, true);
            bjccovmwzrwra4.instrumentRegion(14, 1);
            return;
        }
        else {
            bjccovmwzrwra4.instrumentBranch(14, 0, false);
        }
        let fontScale: number = 1;
        try {
            bjccovmwzrwra4.instrumentRegion(14, 2);
            fontScale = this.getUIContext().vp2px(1);
        }
        catch (e) {
            bjccovmwzrwra4.instrumentRegion(14, 3);
            // 桌面卡片的渲染进程里拿不到 UIContext 时按 1 算，只影响装饰 emoji 的大小
            fontScale = 1;
            console.error(`MCDIAG ui context failed ${JSON.stringify(e)}`);
        }
        const options: CoverDrawOptions = {
            muted: this.muted,
            tall: this.tall,
            legible: this.legible,
            fontScale: fontScale
        };
        try {
            bjccovmwzrwra4.instrumentRegion(14, 4);
            CoverPainter.draw(this.ctx, this.widthVp, this.heightVp, this.coverId, options);
        }
        catch (e) {
            bjccovmwzrwra4.instrumentRegion(14, 5);
            hilog.error(0x0001, TAG, 'draw failed %{public}d x %{public}d: %{public}s', this.widthVp, this.heightVp, JSON.stringify(e));
            console.error(`MCDIAG draw failed ${JSON.stringify(e)}`);
        }
    }
    onCoverChange(): void {
        bjccovmwzrwra4.instrumentFunction(15);
        bjccovmwzrwra4.instrumentRegion(15, 1);
        this.paint();
    }
    initialRender() {
        bjccovmwzrwra4.instrumentFunction(16);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzrwra4.instrumentFunction(17);
            Stack.create();
            Stack.width('100%');
            Stack.height('100%');
            Stack.borderRadius(this.radius);
            Stack.clip(true);
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzrwra4.instrumentFunction(18);
            If.create();
            if (this.photoPath !== '') {
                bjccovmwzrwra4.instrumentBranch(18, 0, true);
                bjccovmwzrwra4.instrumentRegion(18, 1);
                this.ifElseBranchUpdateFunction(0, () => {
                    bjccovmwzrwra4.instrumentFunction(19);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        bjccovmwzrwra4.instrumentFunction(20);
                        Image.create(`file://${this.photoPath}`);
                        Image.width('100%');
                        Image.height('100%');
                        Image.objectFit(ImageFit.Cover);
                        Image.draggable(false);
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        bjccovmwzrwra4.instrumentFunction(21);
                        Column.create();
                        Column.width('100%');
                        Column.height('100%');
                        Column.linearGradient({
                            angle: 180,
                            colors: [['#00000000', 0.25], ['#59000000', 1]]
                        });
                    }, Column);
                    Column.pop();
                });
            }
            else {
                bjccovmwzrwra4.instrumentBranch(18, 0, false);
                bjccovmwzrwra4.instrumentRegion(18, 2);
                this.ifElseBranchUpdateFunction(1, () => {
                    bjccovmwzrwra4.instrumentFunction(22);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        bjccovmwzrwra4.instrumentFunction(23);
                        Canvas.create(this.ctx);
                        Canvas.width('100%');
                        Canvas.height('100%');
                        Canvas.onReady(() => {
                            bjccovmwzrwra4.instrumentFunction(24);
                            this.widthVp = this.ctx.width;
                            bjccovmwzrwra4.instrumentRegion(16, 1);
                            this.heightVp = this.ctx.height;
                            hilog.info(0x0001, TAG, 'canvas ready %{public}d x %{public}d cover=%{public}s', this.widthVp, this.heightVp, this.coverId);
                            console.info(`MCDIAG canvas ready ${this.widthVp} x ${this.heightVp} cover=${this.coverId}`);
                            this.paint();
                        });
                        Canvas.onAreaChange((_oldValue: Area, newValue: Area) => {
                            bjccovmwzrwra4.instrumentFunction(25);
                            const width: number = Number(newValue.width);
                            const height: number = Number(newValue.height);
                            if (width !== this.widthVp || height !== this.heightVp) {
                                bjccovmwzrwra4.instrumentBranch(25, 0, true);
                                bjccovmwzrwra4.instrumentRegion(25, 1);
                                this.widthVp = width;
                                bjccovmwzrwra4.instrumentRegion(16, 2);
                                this.heightVp = height;
                                this.paint();
                            }
                            else {
                                bjccovmwzrwra4.instrumentBranch(25, 0, false);
                            }
                        });
                    }, Canvas);
                    Canvas.pop();
                });
            }
        }, If);
        If.pop();
        Stack.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
    }
}
