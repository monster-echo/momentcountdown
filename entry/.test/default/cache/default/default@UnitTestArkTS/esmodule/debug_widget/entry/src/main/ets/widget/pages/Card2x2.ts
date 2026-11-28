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
let bjccovmwzt988a = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/widget/pages/Card2x2.ets", hash: "2c7cea41f26bb885eacd9ef6489b1827b1c6064e981fab1cd34ee15176cae36b", lineCnt: 50, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "hasData", count: 0, regions: { 0: { startLoc: { line: 9, col: 32 }, endLoc: { line: 9, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 0 }, 1: { name: "hasData", count: 0, regions: { 0: { startLoc: { line: 9, col: 32 }, endLoc: { line: 9, col: 48 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 }, 2: { name: "title", count: 0, regions: { 0: { startLoc: { line: 10, col: 30 }, endLoc: { line: 10, col: 35 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "title", count: 0, regions: { 0: { startLoc: { line: 10, col: 30 }, endLoc: { line: 10, col: 43 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 3 }, 4: { name: "caption", count: 0, regions: { 0: { startLoc: { line: 11, col: 32 }, endLoc: { line: 11, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 4 }, 5: { name: "caption", count: 0, regions: { 0: { startLoc: { line: 11, col: 32 }, endLoc: { line: 11, col: 47 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 5 }, 6: { name: "numberText", count: 0, regions: { 0: { startLoc: { line: 12, col: 35 }, endLoc: { line: 12, col: 45 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 6 }, 7: { name: "numberText", count: 0, regions: { 0: { startLoc: { line: 12, col: 35 }, endLoc: { line: 12, col: 53 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 7 }, 8: { name: "unitText", count: 0, regions: { 0: { startLoc: { line: 13, col: 33 }, endLoc: { line: 13, col: 41 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 8 }, 9: { name: "unitText", count: 0, regions: { 0: { startLoc: { line: 13, col: 33 }, endLoc: { line: 13, col: 49 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 9 }, 10: { name: "dateText", count: 0, regions: { 0: { startLoc: { line: 14, col: 33 }, endLoc: { line: 14, col: 41 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 10 }, 11: { name: "dateText", count: 0, regions: { 0: { startLoc: { line: 14, col: 33 }, endLoc: { line: 14, col: 49 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 11 }, 12: { name: "subText", count: 0, regions: { 0: { startLoc: { line: 15, col: 32 }, endLoc: { line: 15, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 12 }, 13: { name: "subText", count: 0, regions: { 0: { startLoc: { line: 15, col: 32 }, endLoc: { line: 15, col: 47 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 13 }, 14: { name: "coverId", count: 0, regions: { 0: { startLoc: { line: 16, col: 32 }, endLoc: { line: 16, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 14 }, 15: { name: "coverId", count: 0, regions: { 0: { startLoc: { line: 16, col: 32 }, endLoc: { line: 16, col: 47 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 15 }, 16: { name: "muted", count: 0, regions: { 0: { startLoc: { line: 17, col: 30 }, endLoc: { line: 17, col: 35 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 16 }, 17: { name: "muted", count: 0, regions: { 0: { startLoc: { line: 17, col: 30 }, endLoc: { line: 17, col: 44 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 17 }, 18: { name: "eventId", count: 0, regions: { 0: { startLoc: { line: 18, col: 32 }, endLoc: { line: 18, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 18 }, 19: { name: "eventId", count: 0, regions: { 0: { startLoc: { line: 18, col: 32 }, endLoc: { line: 18, col: 47 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 19 }, 20: { name: "skinKind", count: 0, regions: { 0: { startLoc: { line: 19, col: 33 }, endLoc: { line: 19, col: 41 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 20 }, 21: { name: "skinKind", count: 0, regions: { 0: { startLoc: { line: 19, col: 33 }, endLoc: { line: 19, col: 49 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 21 }, 22: { name: "skinCoverId", count: 0, regions: { 0: { startLoc: { line: 20, col: 36 }, endLoc: { line: 20, col: 47 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 22 }, 23: { name: "skinCoverId", count: 0, regions: { 0: { startLoc: { line: 20, col: 36 }, endLoc: { line: 20, col: 55 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 23 }, 24: { name: "skinColorA", count: 0, regions: { 0: { startLoc: { line: 21, col: 35 }, endLoc: { line: 21, col: 45 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 24 }, 25: { name: "skinColorA", count: 0, regions: { 0: { startLoc: { line: 21, col: 35 }, endLoc: { line: 21, col: 53 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 25 }, 26: { name: "skinColorB", count: 0, regions: { 0: { startLoc: { line: 22, col: 35 }, endLoc: { line: 22, col: 45 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 26 }, 27: { name: "skinColorB", count: 0, regions: { 0: { startLoc: { line: 22, col: 35 }, endLoc: { line: 22, col: 53 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 27 }, 28: { name: "skinInk", count: 0, regions: { 0: { startLoc: { line: 23, col: 32 }, endLoc: { line: 23, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 28 }, 29: { name: "skinInk", count: 0, regions: { 0: { startLoc: { line: 23, col: 32 }, endLoc: { line: 23, col: 47 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 29 }, 30: { name: "initialRender", count: 0, regions: { 0: { startLoc: { line: 25, col: 3 }, endLoc: { line: 48, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 30 }, 31: { name: "anonymous_1", count: 0, regions: { 0: { startLoc: { line: 26, col: 5 }, endLoc: { line: 47, col: 19 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 31 }, 32: { name: "anonymous_2", count: 0, regions: { 0: { startLoc: { line: 27, col: 5 }, endLoc: { line: 43, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 32 } }, exeLine: { 0: 1, 1: 3, 2: 6, 3: 8, 4: 9, 5: 10, 6: 11, 7: 12, 8: 13, 9: 14, 10: 15, 11: 16, 12: 17, 13: 18, 14: 19, 15: 20, 16: 21, 17: 22, 18: 23, 19: 25, 20: 26, 21: 27, 22: 28, 23: 29, 24: 30, 25: 31, 26: 32, 27: 33, 28: 34, 29: 35, 30: 36, 31: 37, 32: 38, 33: 39, 34: 40, 35: 41, 36: 42, 37: 43, 38: 46, 39: 47 } });
if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Card2x2_Params {
    hasData?: boolean;
    title?: string;
    caption?: string;
    numberText?: string;
    unitText?: string;
    dateText?: string;
    subText?: string;
    coverId?: string;
    muted?: boolean;
    eventId?: string;
    skinKind?: string;
    skinCoverId?: string;
    skinColorA?: string;
    skinColorB?: string;
    skinInk?: string;
}
import { CardFace2x2 } from "@normalized:N&&&entry/src/main/ets/widget/CardFaces&";
const storage: LocalStorage = new LocalStorage();
class Card2x2 extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Card2x2_Params) {
    }
    updateStateVars(params: Card2x2_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__hasData.purgeDependencyOnElmtId(rmElmtId);
        this.__title.purgeDependencyOnElmtId(rmElmtId);
        this.__caption.purgeDependencyOnElmtId(rmElmtId);
        this.__numberText.purgeDependencyOnElmtId(rmElmtId);
        this.__unitText.purgeDependencyOnElmtId(rmElmtId);
        this.__dateText.purgeDependencyOnElmtId(rmElmtId);
        this.__subText.purgeDependencyOnElmtId(rmElmtId);
        this.__coverId.purgeDependencyOnElmtId(rmElmtId);
        this.__muted.purgeDependencyOnElmtId(rmElmtId);
        this.__eventId.purgeDependencyOnElmtId(rmElmtId);
        this.__skinKind.purgeDependencyOnElmtId(rmElmtId);
        this.__skinCoverId.purgeDependencyOnElmtId(rmElmtId);
        this.__skinColorA.purgeDependencyOnElmtId(rmElmtId);
        this.__skinColorB.purgeDependencyOnElmtId(rmElmtId);
        this.__skinInk.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__hasData.aboutToBeDeleted();
        this.__title.aboutToBeDeleted();
        this.__caption.aboutToBeDeleted();
        this.__numberText.aboutToBeDeleted();
        this.__unitText.aboutToBeDeleted();
        this.__dateText.aboutToBeDeleted();
        this.__subText.aboutToBeDeleted();
        this.__coverId.aboutToBeDeleted();
        this.__muted.aboutToBeDeleted();
        this.__eventId.aboutToBeDeleted();
        this.__skinKind.aboutToBeDeleted();
        this.__skinCoverId.aboutToBeDeleted();
        this.__skinColorA.aboutToBeDeleted();
        this.__skinColorB.aboutToBeDeleted();
        this.__skinInk.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __hasData: ObservedPropertyAbstractPU<boolean> = this.createLocalStorageProp<boolean>('hasData', false, "hasData");
    get hasData() {
        bjccovmwzt988a.instrumentFunction(0);
        return this.__hasData.get();
    }
    set hasData(newValue: boolean) {
        bjccovmwzt988a.instrumentFunction(1);
        this.__hasData.set(newValue);
    }
    private __title: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('title', '', "title");
    get title() {
        bjccovmwzt988a.instrumentFunction(2);
        return this.__title.get();
    }
    set title(newValue: string) {
        bjccovmwzt988a.instrumentFunction(3);
        this.__title.set(newValue);
    }
    private __caption: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('caption', '', "caption");
    get caption() {
        bjccovmwzt988a.instrumentFunction(4);
        return this.__caption.get();
    }
    set caption(newValue: string) {
        bjccovmwzt988a.instrumentFunction(5);
        this.__caption.set(newValue);
    }
    private __numberText: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('numberText', '', "numberText");
    get numberText() {
        bjccovmwzt988a.instrumentFunction(6);
        return this.__numberText.get();
    }
    set numberText(newValue: string) {
        bjccovmwzt988a.instrumentFunction(7);
        this.__numberText.set(newValue);
    }
    private __unitText: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('unitText', '', "unitText");
    get unitText() {
        bjccovmwzt988a.instrumentFunction(8);
        return this.__unitText.get();
    }
    set unitText(newValue: string) {
        bjccovmwzt988a.instrumentFunction(9);
        this.__unitText.set(newValue);
    }
    private __dateText: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('dateText', '', "dateText");
    get dateText() {
        bjccovmwzt988a.instrumentFunction(10);
        return this.__dateText.get();
    }
    set dateText(newValue: string) {
        bjccovmwzt988a.instrumentFunction(11);
        this.__dateText.set(newValue);
    }
    private __subText: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('subText', '', "subText");
    get subText() {
        bjccovmwzt988a.instrumentFunction(12);
        return this.__subText.get();
    }
    set subText(newValue: string) {
        bjccovmwzt988a.instrumentFunction(13);
        this.__subText.set(newValue);
    }
    private __coverId: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('coverId', 'b_exam_night', "coverId");
    get coverId() {
        bjccovmwzt988a.instrumentFunction(14);
        return this.__coverId.get();
    }
    set coverId(newValue: string) {
        bjccovmwzt988a.instrumentFunction(15);
        this.__coverId.set(newValue);
    }
    private __muted: ObservedPropertyAbstractPU<boolean> = this.createLocalStorageProp<boolean>('muted', false, "muted");
    get muted() {
        bjccovmwzt988a.instrumentFunction(16);
        return this.__muted.get();
    }
    set muted(newValue: boolean) {
        bjccovmwzt988a.instrumentFunction(17);
        this.__muted.set(newValue);
    }
    private __eventId: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('eventId', '', "eventId");
    get eventId() {
        bjccovmwzt988a.instrumentFunction(18);
        return this.__eventId.get();
    }
    set eventId(newValue: string) {
        bjccovmwzt988a.instrumentFunction(19);
        this.__eventId.set(newValue);
    }
    private __skinKind: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('skinKind', 'cover', "skinKind");
    get skinKind() {
        bjccovmwzt988a.instrumentFunction(20);
        return this.__skinKind.get();
    }
    set skinKind(newValue: string) {
        bjccovmwzt988a.instrumentFunction(21);
        this.__skinKind.set(newValue);
    }
    private __skinCoverId: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('skinCoverId', '', "skinCoverId");
    get skinCoverId() {
        bjccovmwzt988a.instrumentFunction(22);
        return this.__skinCoverId.get();
    }
    set skinCoverId(newValue: string) {
        bjccovmwzt988a.instrumentFunction(23);
        this.__skinCoverId.set(newValue);
    }
    private __skinColorA: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('skinColorA', '#FFFFFF', "skinColorA");
    get skinColorA() {
        bjccovmwzt988a.instrumentFunction(24);
        return this.__skinColorA.get();
    }
    set skinColorA(newValue: string) {
        bjccovmwzt988a.instrumentFunction(25);
        this.__skinColorA.set(newValue);
    }
    private __skinColorB: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('skinColorB', '#FFFFFF', "skinColorB");
    get skinColorB() {
        bjccovmwzt988a.instrumentFunction(26);
        return this.__skinColorB.get();
    }
    set skinColorB(newValue: string) {
        bjccovmwzt988a.instrumentFunction(27);
        this.__skinColorB.set(newValue);
    }
    private __skinInk: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('skinInk', '#FFFFFF', "skinInk");
    get skinInk() {
        bjccovmwzt988a.instrumentFunction(28);
        return this.__skinInk.get();
    }
    set skinInk(newValue: string) {
        bjccovmwzt988a.instrumentFunction(29);
        this.__skinInk.set(newValue);
    }
    initialRender() {
        bjccovmwzt988a.instrumentFunction(30);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt988a.instrumentFunction(31);
            Stack.create();
            Stack.width('100%');
            Stack.height('100%');
        }, Stack);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                bjccovmwzt988a.instrumentFunction(32);
                if (isInitialRender) {
                    let componentCall = new CardFace2x2(this, {
                        hasData: this.hasData,
                        title: this.title,
                        caption: this.caption,
                        numberText: this.numberText,
                        unitText: this.unitText,
                        dateText: this.dateText,
                        subText: this.subText,
                        coverId: this.coverId,
                        muted: this.muted,
                        eventId: this.eventId,
                        skinKind: this.skinKind,
                        skinCoverId: this.skinCoverId,
                        skinColorA: this.skinColorA,
                        skinColorB: this.skinColorB,
                        skinInk: this.skinInk,
                        interactive: true
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/widget/pages/Card2x2.ets", line: 27, col: 5 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            hasData: this.hasData,
                            title: this.title,
                            caption: this.caption,
                            numberText: this.numberText,
                            unitText: this.unitText,
                            dateText: this.dateText,
                            subText: this.subText,
                            coverId: this.coverId,
                            muted: this.muted,
                            eventId: this.eventId,
                            skinKind: this.skinKind,
                            skinCoverId: this.skinCoverId,
                            skinColorA: this.skinColorA,
                            skinColorB: this.skinColorB,
                            skinInk: this.skinInk,
                            interactive: true
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        hasData: this.hasData,
                        title: this.title,
                        caption: this.caption,
                        numberText: this.numberText,
                        unitText: this.unitText,
                        dateText: this.dateText,
                        subText: this.subText,
                        coverId: this.coverId,
                        muted: this.muted,
                        eventId: this.eventId,
                        skinKind: this.skinKind,
                        skinCoverId: this.skinCoverId,
                        skinColorA: this.skinColorA,
                        skinColorB: this.skinColorB,
                        skinInk: this.skinInk,
                        interactive: true
                    });
                }
            }, { name: "CardFace2x2" });
        }
        Stack.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
        this.__hasData.resetSource();
        this.__title.resetSource();
        this.__caption.resetSource();
        this.__numberText.resetSource();
        this.__unitText.resetSource();
        this.__dateText.resetSource();
        this.__subText.resetSource();
        this.__coverId.resetSource();
        this.__muted.resetSource();
        this.__eventId.resetSource();
        this.__skinKind.resetSource();
        this.__skinCoverId.resetSource();
        this.__skinColorA.resetSource();
        this.__skinColorB.resetSource();
        this.__skinInk.resetSource();
    }
    static getEntryName(): string {
        return "Card2x2";
    }
}
ViewStackProcessor.StartGetAccessRecordingFor(ViewStackProcessor.AllocateNewElmetIdForNextComponent());
loadEtsCard(new Card2x2(undefined, {}, storage), "tech.zhongbei.momentcountdown/entry/ets/widget/pages/Card2x2");
ViewStackProcessor.StopGetAccessRecording();
