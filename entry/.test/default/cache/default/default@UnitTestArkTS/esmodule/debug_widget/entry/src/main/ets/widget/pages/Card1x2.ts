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
let bjccovmwzt9898 = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/widget/pages/Card1x2.ets", hash: "b06fb53b5ca1bc3aa7d2dcd7a892c10b62e359f14caafa4656bab8d5fa779da0", lineCnt: 34, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "hasData", count: 0, regions: { 0: { startLoc: { line: 9, col: 32 }, endLoc: { line: 9, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 0 }, 1: { name: "hasData", count: 0, regions: { 0: { startLoc: { line: 9, col: 32 }, endLoc: { line: 9, col: 48 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 }, 2: { name: "title", count: 0, regions: { 0: { startLoc: { line: 10, col: 30 }, endLoc: { line: 10, col: 35 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "title", count: 0, regions: { 0: { startLoc: { line: 10, col: 30 }, endLoc: { line: 10, col: 43 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 3 }, 4: { name: "numberText", count: 0, regions: { 0: { startLoc: { line: 11, col: 35 }, endLoc: { line: 11, col: 45 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 4 }, 5: { name: "numberText", count: 0, regions: { 0: { startLoc: { line: 11, col: 35 }, endLoc: { line: 11, col: 53 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 5 }, 6: { name: "unitText", count: 0, regions: { 0: { startLoc: { line: 12, col: 33 }, endLoc: { line: 12, col: 41 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 6 }, 7: { name: "unitText", count: 0, regions: { 0: { startLoc: { line: 12, col: 33 }, endLoc: { line: 12, col: 49 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 7 }, 8: { name: "emoji", count: 0, regions: { 0: { startLoc: { line: 13, col: 30 }, endLoc: { line: 13, col: 35 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 8 }, 9: { name: "emoji", count: 0, regions: { 0: { startLoc: { line: 13, col: 30 }, endLoc: { line: 13, col: 43 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 9 }, 10: { name: "accentHex", count: 0, regions: { 0: { startLoc: { line: 14, col: 34 }, endLoc: { line: 14, col: 43 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 10 }, 11: { name: "accentHex", count: 0, regions: { 0: { startLoc: { line: 14, col: 34 }, endLoc: { line: 14, col: 51 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 11 }, 12: { name: "eventId", count: 0, regions: { 0: { startLoc: { line: 15, col: 32 }, endLoc: { line: 15, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 12 }, 13: { name: "eventId", count: 0, regions: { 0: { startLoc: { line: 15, col: 32 }, endLoc: { line: 15, col: 47 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 13 }, 14: { name: "initialRender", count: 0, regions: { 0: { startLoc: { line: 17, col: 3 }, endLoc: { line: 32, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 14 }, 15: { name: "anonymous_1", count: 0, regions: { 0: { startLoc: { line: 18, col: 5 }, endLoc: { line: 31, col: 19 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 15 }, 16: { name: "anonymous_2", count: 0, regions: { 0: { startLoc: { line: 19, col: 5 }, endLoc: { line: 27, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 16 } }, exeLine: { 0: 1, 1: 3, 2: 6, 3: 8, 4: 9, 5: 10, 6: 11, 7: 12, 8: 13, 9: 14, 10: 15, 11: 17, 12: 18, 13: 19, 14: 20, 15: 21, 16: 22, 17: 23, 18: 24, 19: 25, 20: 26, 21: 27, 22: 30, 23: 31 } });
if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Card1x2_Params {
    hasData?: boolean;
    title?: string;
    numberText?: string;
    unitText?: string;
    emoji?: string;
    accentHex?: string;
    eventId?: string;
}
import { CardFace1x2 } from "@normalized:N&&&entry/src/main/ets/widget/CardFaces&";
const storage: LocalStorage = new LocalStorage();
class Card1x2 extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Card1x2_Params) {
    }
    updateStateVars(params: Card1x2_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__hasData.purgeDependencyOnElmtId(rmElmtId);
        this.__title.purgeDependencyOnElmtId(rmElmtId);
        this.__numberText.purgeDependencyOnElmtId(rmElmtId);
        this.__unitText.purgeDependencyOnElmtId(rmElmtId);
        this.__emoji.purgeDependencyOnElmtId(rmElmtId);
        this.__accentHex.purgeDependencyOnElmtId(rmElmtId);
        this.__eventId.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__hasData.aboutToBeDeleted();
        this.__title.aboutToBeDeleted();
        this.__numberText.aboutToBeDeleted();
        this.__unitText.aboutToBeDeleted();
        this.__emoji.aboutToBeDeleted();
        this.__accentHex.aboutToBeDeleted();
        this.__eventId.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __hasData: ObservedPropertyAbstractPU<boolean> = this.createLocalStorageProp<boolean>('hasData', false, "hasData");
    get hasData() {
        bjccovmwzt9898.instrumentFunction(0);
        return this.__hasData.get();
    }
    set hasData(newValue: boolean) {
        bjccovmwzt9898.instrumentFunction(1);
        this.__hasData.set(newValue);
    }
    private __title: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('title', '', "title");
    get title() {
        bjccovmwzt9898.instrumentFunction(2);
        return this.__title.get();
    }
    set title(newValue: string) {
        bjccovmwzt9898.instrumentFunction(3);
        this.__title.set(newValue);
    }
    private __numberText: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('numberText', '', "numberText");
    get numberText() {
        bjccovmwzt9898.instrumentFunction(4);
        return this.__numberText.get();
    }
    set numberText(newValue: string) {
        bjccovmwzt9898.instrumentFunction(5);
        this.__numberText.set(newValue);
    }
    private __unitText: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('unitText', '', "unitText");
    get unitText() {
        bjccovmwzt9898.instrumentFunction(6);
        return this.__unitText.get();
    }
    set unitText(newValue: string) {
        bjccovmwzt9898.instrumentFunction(7);
        this.__unitText.set(newValue);
    }
    private __emoji: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('emoji', '', "emoji");
    get emoji() {
        bjccovmwzt9898.instrumentFunction(8);
        return this.__emoji.get();
    }
    set emoji(newValue: string) {
        bjccovmwzt9898.instrumentFunction(9);
        this.__emoji.set(newValue);
    }
    private __accentHex: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('accentHex', '#4361EE', "accentHex");
    get accentHex() {
        bjccovmwzt9898.instrumentFunction(10);
        return this.__accentHex.get();
    }
    set accentHex(newValue: string) {
        bjccovmwzt9898.instrumentFunction(11);
        this.__accentHex.set(newValue);
    }
    private __eventId: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('eventId', '', "eventId");
    get eventId() {
        bjccovmwzt9898.instrumentFunction(12);
        return this.__eventId.get();
    }
    set eventId(newValue: string) {
        bjccovmwzt9898.instrumentFunction(13);
        this.__eventId.set(newValue);
    }
    initialRender() {
        bjccovmwzt9898.instrumentFunction(14);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt9898.instrumentFunction(15);
            Stack.create();
            Stack.width('100%');
            Stack.height('100%');
        }, Stack);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                bjccovmwzt9898.instrumentFunction(16);
                if (isInitialRender) {
                    let componentCall = new CardFace1x2(this, {
                        hasData: this.hasData,
                        title: this.title,
                        numberText: this.numberText,
                        unitText: this.unitText,
                        emoji: this.emoji,
                        accentHex: this.accentHex,
                        eventId: this.eventId,
                        interactive: true
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/widget/pages/Card1x2.ets", line: 19, col: 5 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            hasData: this.hasData,
                            title: this.title,
                            numberText: this.numberText,
                            unitText: this.unitText,
                            emoji: this.emoji,
                            accentHex: this.accentHex,
                            eventId: this.eventId,
                            interactive: true
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        hasData: this.hasData,
                        title: this.title,
                        numberText: this.numberText,
                        unitText: this.unitText,
                        emoji: this.emoji,
                        accentHex: this.accentHex,
                        eventId: this.eventId,
                        interactive: true
                    });
                }
            }, { name: "CardFace1x2" });
        }
        Stack.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
        this.__hasData.resetSource();
        this.__title.resetSource();
        this.__numberText.resetSource();
        this.__unitText.resetSource();
        this.__emoji.resetSource();
        this.__accentHex.resetSource();
        this.__eventId.resetSource();
    }
    static getEntryName(): string {
        return "Card1x2";
    }
}
ViewStackProcessor.StartGetAccessRecordingFor(ViewStackProcessor.AllocateNewElmetIdForNextComponent());
loadEtsCard(new Card1x2(undefined, {}, storage), "tech.zhongbei.momentcountdown/entry/ets/widget/pages/Card1x2");
ViewStackProcessor.StopGetAccessRecording();
