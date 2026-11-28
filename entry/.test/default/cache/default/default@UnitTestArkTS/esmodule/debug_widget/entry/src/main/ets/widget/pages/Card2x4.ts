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
let bjccovmwzt988t = new BjcCov({ version: "bjc v1.0.0", versionCode: 10000, path: "entry/src/main/ets/widget/pages/Card2x4.ets", hash: "c858c2bc03255fa7b1d130153c739751991a908df4fc11e4a99220f763b8b393", lineCnt: 64, count: 0, projectPath: "", projectPathHash: "941752574af3fb97429f73ed07ab3bee28f6e5d49b99b92dbd5c5c8bcd1759bf", functions: { 0: { name: "hasData", count: 0, regions: { 0: { startLoc: { line: 9, col: 32 }, endLoc: { line: 9, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 0 }, 1: { name: "hasData", count: 0, regions: { 0: { startLoc: { line: 9, col: 32 }, endLoc: { line: 9, col: 48 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 1 }, 2: { name: "title", count: 0, regions: { 0: { startLoc: { line: 10, col: 30 }, endLoc: { line: 10, col: 35 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 2 }, 3: { name: "title", count: 0, regions: { 0: { startLoc: { line: 10, col: 30 }, endLoc: { line: 10, col: 43 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 3 }, 4: { name: "caption", count: 0, regions: { 0: { startLoc: { line: 11, col: 32 }, endLoc: { line: 11, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 4 }, 5: { name: "caption", count: 0, regions: { 0: { startLoc: { line: 11, col: 32 }, endLoc: { line: 11, col: 47 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 5 }, 6: { name: "numberText", count: 0, regions: { 0: { startLoc: { line: 12, col: 35 }, endLoc: { line: 12, col: 45 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 6 }, 7: { name: "numberText", count: 0, regions: { 0: { startLoc: { line: 12, col: 35 }, endLoc: { line: 12, col: 53 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 7 }, 8: { name: "unitText", count: 0, regions: { 0: { startLoc: { line: 13, col: 33 }, endLoc: { line: 13, col: 41 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 8 }, 9: { name: "unitText", count: 0, regions: { 0: { startLoc: { line: 13, col: 33 }, endLoc: { line: 13, col: 49 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 9 }, 10: { name: "dateText", count: 0, regions: { 0: { startLoc: { line: 14, col: 33 }, endLoc: { line: 14, col: 41 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 10 }, 11: { name: "dateText", count: 0, regions: { 0: { startLoc: { line: 14, col: 33 }, endLoc: { line: 14, col: 49 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 11 }, 12: { name: "subText", count: 0, regions: { 0: { startLoc: { line: 15, col: 32 }, endLoc: { line: 15, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 12 }, 13: { name: "subText", count: 0, regions: { 0: { startLoc: { line: 15, col: 32 }, endLoc: { line: 15, col: 47 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 13 }, 14: { name: "coverId", count: 0, regions: { 0: { startLoc: { line: 16, col: 32 }, endLoc: { line: 16, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 14 }, 15: { name: "coverId", count: 0, regions: { 0: { startLoc: { line: 16, col: 32 }, endLoc: { line: 16, col: 47 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 15 }, 16: { name: "muted", count: 0, regions: { 0: { startLoc: { line: 17, col: 30 }, endLoc: { line: 17, col: 35 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 16 }, 17: { name: "muted", count: 0, regions: { 0: { startLoc: { line: 17, col: 30 }, endLoc: { line: 17, col: 44 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 17 }, 18: { name: "eventId", count: 0, regions: { 0: { startLoc: { line: 18, col: 32 }, endLoc: { line: 18, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 18 }, 19: { name: "eventId", count: 0, regions: { 0: { startLoc: { line: 18, col: 32 }, endLoc: { line: 18, col: 47 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 19 }, 20: { name: "hasSecond", count: 0, regions: { 0: { startLoc: { line: 19, col: 34 }, endLoc: { line: 19, col: 43 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 20 }, 21: { name: "hasSecond", count: 0, regions: { 0: { startLoc: { line: 19, col: 34 }, endLoc: { line: 19, col: 52 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 21 }, 22: { name: "title2", count: 0, regions: { 0: { startLoc: { line: 20, col: 31 }, endLoc: { line: 20, col: 37 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 22 }, 23: { name: "title2", count: 0, regions: { 0: { startLoc: { line: 20, col: 31 }, endLoc: { line: 20, col: 45 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 23 }, 24: { name: "number2", count: 0, regions: { 0: { startLoc: { line: 21, col: 32 }, endLoc: { line: 21, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 24 }, 25: { name: "number2", count: 0, regions: { 0: { startLoc: { line: 21, col: 32 }, endLoc: { line: 21, col: 47 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 25 }, 26: { name: "date2", count: 0, regions: { 0: { startLoc: { line: 22, col: 30 }, endLoc: { line: 22, col: 35 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 26 }, 27: { name: "date2", count: 0, regions: { 0: { startLoc: { line: 22, col: 30 }, endLoc: { line: 22, col: 43 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 27 }, 28: { name: "sub2", count: 0, regions: { 0: { startLoc: { line: 23, col: 29 }, endLoc: { line: 23, col: 33 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 28 }, 29: { name: "sub2", count: 0, regions: { 0: { startLoc: { line: 23, col: 29 }, endLoc: { line: 23, col: 41 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 29 }, 30: { name: "eventId2", count: 0, regions: { 0: { startLoc: { line: 24, col: 33 }, endLoc: { line: 24, col: 41 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 30 }, 31: { name: "eventId2", count: 0, regions: { 0: { startLoc: { line: 24, col: 33 }, endLoc: { line: 24, col: 49 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 31 }, 32: { name: "muted2", count: 0, regions: { 0: { startLoc: { line: 25, col: 31 }, endLoc: { line: 25, col: 37 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 32 }, 33: { name: "muted2", count: 0, regions: { 0: { startLoc: { line: 25, col: 31 }, endLoc: { line: 25, col: 46 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 33 }, 34: { name: "skinKind", count: 0, regions: { 0: { startLoc: { line: 26, col: 33 }, endLoc: { line: 26, col: 41 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 34 }, 35: { name: "skinKind", count: 0, regions: { 0: { startLoc: { line: 26, col: 33 }, endLoc: { line: 26, col: 49 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 35 }, 36: { name: "skinCoverId", count: 0, regions: { 0: { startLoc: { line: 27, col: 36 }, endLoc: { line: 27, col: 47 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 36 }, 37: { name: "skinCoverId", count: 0, regions: { 0: { startLoc: { line: 27, col: 36 }, endLoc: { line: 27, col: 55 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 37 }, 38: { name: "skinColorA", count: 0, regions: { 0: { startLoc: { line: 28, col: 35 }, endLoc: { line: 28, col: 45 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 38 }, 39: { name: "skinColorA", count: 0, regions: { 0: { startLoc: { line: 28, col: 35 }, endLoc: { line: 28, col: 53 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 39 }, 40: { name: "skinColorB", count: 0, regions: { 0: { startLoc: { line: 29, col: 35 }, endLoc: { line: 29, col: 45 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 40 }, 41: { name: "skinColorB", count: 0, regions: { 0: { startLoc: { line: 29, col: 35 }, endLoc: { line: 29, col: 53 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 41 }, 42: { name: "skinInk", count: 0, regions: { 0: { startLoc: { line: 30, col: 32 }, endLoc: { line: 30, col: 39 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 42 }, 43: { name: "skinInk", count: 0, regions: { 0: { startLoc: { line: 30, col: 32 }, endLoc: { line: 30, col: 47 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 43 }, 44: { name: "initialRender", count: 0, regions: { 0: { startLoc: { line: 32, col: 3 }, endLoc: { line: 62, col: 4 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 44 }, 45: { name: "anonymous_1", count: 0, regions: { 0: { startLoc: { line: 33, col: 5 }, endLoc: { line: 61, col: 19 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 45 }, 46: { name: "anonymous_2", count: 0, regions: { 0: { startLoc: { line: 34, col: 5 }, endLoc: { line: 57, col: 24 }, count: 0, ignored: 0 } }, branches: {}, ignored: 0, index: 46 } }, exeLine: { 0: 1, 1: 3, 2: 6, 3: 8, 4: 9, 5: 10, 6: 11, 7: 12, 8: 13, 9: 14, 10: 15, 11: 16, 12: 17, 13: 18, 14: 19, 15: 20, 16: 21, 17: 22, 18: 23, 19: 24, 20: 25, 21: 26, 22: 27, 23: 28, 24: 29, 25: 30, 26: 32, 27: 33, 28: 34, 29: 35, 30: 36, 31: 37, 32: 38, 33: 39, 34: 40, 35: 41, 36: 42, 37: 43, 38: 44, 39: 45, 40: 46, 41: 47, 42: 48, 43: 49, 44: 50, 45: 51, 46: 52, 47: 53, 48: 54, 49: 55, 50: 56, 51: 57, 52: 60, 53: 61 } });
if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Card2x4_Params {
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
    hasSecond?: boolean;
    title2?: string;
    number2?: string;
    date2?: string;
    sub2?: string;
    eventId2?: string;
    muted2?: boolean;
    skinKind?: string;
    skinCoverId?: string;
    skinColorA?: string;
    skinColorB?: string;
    skinInk?: string;
}
import { CardFace4x2 } from "@normalized:N&&&entry/src/main/ets/widget/CardFaces&";
const storage: LocalStorage = new LocalStorage();
class Card2x4 extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Card2x4_Params) {
    }
    updateStateVars(params: Card2x4_Params) {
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
        this.__hasSecond.purgeDependencyOnElmtId(rmElmtId);
        this.__title2.purgeDependencyOnElmtId(rmElmtId);
        this.__number2.purgeDependencyOnElmtId(rmElmtId);
        this.__date2.purgeDependencyOnElmtId(rmElmtId);
        this.__sub2.purgeDependencyOnElmtId(rmElmtId);
        this.__eventId2.purgeDependencyOnElmtId(rmElmtId);
        this.__muted2.purgeDependencyOnElmtId(rmElmtId);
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
        this.__hasSecond.aboutToBeDeleted();
        this.__title2.aboutToBeDeleted();
        this.__number2.aboutToBeDeleted();
        this.__date2.aboutToBeDeleted();
        this.__sub2.aboutToBeDeleted();
        this.__eventId2.aboutToBeDeleted();
        this.__muted2.aboutToBeDeleted();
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
        bjccovmwzt988t.instrumentFunction(0);
        return this.__hasData.get();
    }
    set hasData(newValue: boolean) {
        bjccovmwzt988t.instrumentFunction(1);
        this.__hasData.set(newValue);
    }
    private __title: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('title', '', "title");
    get title() {
        bjccovmwzt988t.instrumentFunction(2);
        return this.__title.get();
    }
    set title(newValue: string) {
        bjccovmwzt988t.instrumentFunction(3);
        this.__title.set(newValue);
    }
    private __caption: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('caption', '', "caption");
    get caption() {
        bjccovmwzt988t.instrumentFunction(4);
        return this.__caption.get();
    }
    set caption(newValue: string) {
        bjccovmwzt988t.instrumentFunction(5);
        this.__caption.set(newValue);
    }
    private __numberText: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('numberText', '', "numberText");
    get numberText() {
        bjccovmwzt988t.instrumentFunction(6);
        return this.__numberText.get();
    }
    set numberText(newValue: string) {
        bjccovmwzt988t.instrumentFunction(7);
        this.__numberText.set(newValue);
    }
    private __unitText: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('unitText', '', "unitText");
    get unitText() {
        bjccovmwzt988t.instrumentFunction(8);
        return this.__unitText.get();
    }
    set unitText(newValue: string) {
        bjccovmwzt988t.instrumentFunction(9);
        this.__unitText.set(newValue);
    }
    private __dateText: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('dateText', '', "dateText");
    get dateText() {
        bjccovmwzt988t.instrumentFunction(10);
        return this.__dateText.get();
    }
    set dateText(newValue: string) {
        bjccovmwzt988t.instrumentFunction(11);
        this.__dateText.set(newValue);
    }
    private __subText: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('subText', '', "subText");
    get subText() {
        bjccovmwzt988t.instrumentFunction(12);
        return this.__subText.get();
    }
    set subText(newValue: string) {
        bjccovmwzt988t.instrumentFunction(13);
        this.__subText.set(newValue);
    }
    private __coverId: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('coverId', 'b_exam_night', "coverId");
    get coverId() {
        bjccovmwzt988t.instrumentFunction(14);
        return this.__coverId.get();
    }
    set coverId(newValue: string) {
        bjccovmwzt988t.instrumentFunction(15);
        this.__coverId.set(newValue);
    }
    private __muted: ObservedPropertyAbstractPU<boolean> = this.createLocalStorageProp<boolean>('muted', false, "muted");
    get muted() {
        bjccovmwzt988t.instrumentFunction(16);
        return this.__muted.get();
    }
    set muted(newValue: boolean) {
        bjccovmwzt988t.instrumentFunction(17);
        this.__muted.set(newValue);
    }
    private __eventId: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('eventId', '', "eventId");
    get eventId() {
        bjccovmwzt988t.instrumentFunction(18);
        return this.__eventId.get();
    }
    set eventId(newValue: string) {
        bjccovmwzt988t.instrumentFunction(19);
        this.__eventId.set(newValue);
    }
    private __hasSecond: ObservedPropertyAbstractPU<boolean> = this.createLocalStorageProp<boolean>('hasSecond', false, "hasSecond");
    get hasSecond() {
        bjccovmwzt988t.instrumentFunction(20);
        return this.__hasSecond.get();
    }
    set hasSecond(newValue: boolean) {
        bjccovmwzt988t.instrumentFunction(21);
        this.__hasSecond.set(newValue);
    }
    private __title2: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('title2', '', "title2");
    get title2() {
        bjccovmwzt988t.instrumentFunction(22);
        return this.__title2.get();
    }
    set title2(newValue: string) {
        bjccovmwzt988t.instrumentFunction(23);
        this.__title2.set(newValue);
    }
    private __number2: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('number2', '', "number2");
    get number2() {
        bjccovmwzt988t.instrumentFunction(24);
        return this.__number2.get();
    }
    set number2(newValue: string) {
        bjccovmwzt988t.instrumentFunction(25);
        this.__number2.set(newValue);
    }
    private __date2: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('date2', '', "date2");
    get date2() {
        bjccovmwzt988t.instrumentFunction(26);
        return this.__date2.get();
    }
    set date2(newValue: string) {
        bjccovmwzt988t.instrumentFunction(27);
        this.__date2.set(newValue);
    }
    private __sub2: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('sub2', '', "sub2");
    get sub2() {
        bjccovmwzt988t.instrumentFunction(28);
        return this.__sub2.get();
    }
    set sub2(newValue: string) {
        bjccovmwzt988t.instrumentFunction(29);
        this.__sub2.set(newValue);
    }
    private __eventId2: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('eventId2', '', "eventId2");
    get eventId2() {
        bjccovmwzt988t.instrumentFunction(30);
        return this.__eventId2.get();
    }
    set eventId2(newValue: string) {
        bjccovmwzt988t.instrumentFunction(31);
        this.__eventId2.set(newValue);
    }
    private __muted2: ObservedPropertyAbstractPU<boolean> = this.createLocalStorageProp<boolean>('muted2', false, "muted2");
    get muted2() {
        bjccovmwzt988t.instrumentFunction(32);
        return this.__muted2.get();
    }
    set muted2(newValue: boolean) {
        bjccovmwzt988t.instrumentFunction(33);
        this.__muted2.set(newValue);
    }
    private __skinKind: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('skinKind', 'cover', "skinKind");
    get skinKind() {
        bjccovmwzt988t.instrumentFunction(34);
        return this.__skinKind.get();
    }
    set skinKind(newValue: string) {
        bjccovmwzt988t.instrumentFunction(35);
        this.__skinKind.set(newValue);
    }
    private __skinCoverId: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('skinCoverId', '', "skinCoverId");
    get skinCoverId() {
        bjccovmwzt988t.instrumentFunction(36);
        return this.__skinCoverId.get();
    }
    set skinCoverId(newValue: string) {
        bjccovmwzt988t.instrumentFunction(37);
        this.__skinCoverId.set(newValue);
    }
    private __skinColorA: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('skinColorA', '#FFFFFF', "skinColorA");
    get skinColorA() {
        bjccovmwzt988t.instrumentFunction(38);
        return this.__skinColorA.get();
    }
    set skinColorA(newValue: string) {
        bjccovmwzt988t.instrumentFunction(39);
        this.__skinColorA.set(newValue);
    }
    private __skinColorB: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('skinColorB', '#FFFFFF', "skinColorB");
    get skinColorB() {
        bjccovmwzt988t.instrumentFunction(40);
        return this.__skinColorB.get();
    }
    set skinColorB(newValue: string) {
        bjccovmwzt988t.instrumentFunction(41);
        this.__skinColorB.set(newValue);
    }
    private __skinInk: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('skinInk', '#FFFFFF', "skinInk");
    get skinInk() {
        bjccovmwzt988t.instrumentFunction(42);
        return this.__skinInk.get();
    }
    set skinInk(newValue: string) {
        bjccovmwzt988t.instrumentFunction(43);
        this.__skinInk.set(newValue);
    }
    initialRender() {
        bjccovmwzt988t.instrumentFunction(44);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            bjccovmwzt988t.instrumentFunction(45);
            Stack.create();
            Stack.width('100%');
            Stack.height('100%');
        }, Stack);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                bjccovmwzt988t.instrumentFunction(46);
                if (isInitialRender) {
                    let componentCall = new CardFace4x2(this, {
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
                        hasSecond: this.hasSecond,
                        title2: this.title2,
                        number2: this.number2,
                        date2: this.date2,
                        sub2: this.sub2,
                        eventId2: this.eventId2,
                        muted2: this.muted2,
                        skinKind: this.skinKind,
                        skinCoverId: this.skinCoverId,
                        skinColorA: this.skinColorA,
                        skinColorB: this.skinColorB,
                        skinInk: this.skinInk,
                        interactive: true
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/widget/pages/Card2x4.ets", line: 34, col: 5 });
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
                            hasSecond: this.hasSecond,
                            title2: this.title2,
                            number2: this.number2,
                            date2: this.date2,
                            sub2: this.sub2,
                            eventId2: this.eventId2,
                            muted2: this.muted2,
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
                        hasSecond: this.hasSecond,
                        title2: this.title2,
                        number2: this.number2,
                        date2: this.date2,
                        sub2: this.sub2,
                        eventId2: this.eventId2,
                        muted2: this.muted2,
                        skinKind: this.skinKind,
                        skinCoverId: this.skinCoverId,
                        skinColorA: this.skinColorA,
                        skinColorB: this.skinColorB,
                        skinInk: this.skinInk,
                        interactive: true
                    });
                }
            }, { name: "CardFace4x2" });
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
        this.__hasSecond.resetSource();
        this.__title2.resetSource();
        this.__number2.resetSource();
        this.__date2.resetSource();
        this.__sub2.resetSource();
        this.__eventId2.resetSource();
        this.__muted2.resetSource();
        this.__skinKind.resetSource();
        this.__skinCoverId.resetSource();
        this.__skinColorA.resetSource();
        this.__skinColorB.resetSource();
        this.__skinInk.resetSource();
    }
    static getEntryName(): string {
        return "Card2x4";
    }
}
ViewStackProcessor.StartGetAccessRecordingFor(ViewStackProcessor.AllocateNewElmetIdForNextComponent());
loadEtsCard(new Card2x4(undefined, {}, storage), "tech.zhongbei.momentcountdown/entry/ets/widget/pages/Card2x4");
ViewStackProcessor.StopGetAccessRecording();
