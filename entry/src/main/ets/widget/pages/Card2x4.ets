import { CardFace4x2 } from '../CardFaces';

const storage: LocalStorage = new LocalStorage();

/** Card2x4：卡片进程里的入口页，只负责把注入的数据转交给 CardFaces。 */
@Entry(storage)
@Component
struct Card2x4 {
  @LocalStorageProp('hasData') hasData: boolean = false;
  @LocalStorageProp('title') title: string = '';
  @LocalStorageProp('caption') caption: string = '';
  @LocalStorageProp('numberText') numberText: string = '';
  @LocalStorageProp('unitText') unitText: string = '';
  @LocalStorageProp('dateText') dateText: string = '';
  @LocalStorageProp('subText') subText: string = '';
  @LocalStorageProp('coverId') coverId: string = 'b_exam_night';
  @LocalStorageProp('muted') muted: boolean = false;
  @LocalStorageProp('eventId') eventId: string = '';
  @LocalStorageProp('hasSecond') hasSecond: boolean = false;
  @LocalStorageProp('caption2') caption2: string = '';
  @LocalStorageProp('title2') title2: string = '';
  @LocalStorageProp('number2') number2: string = '';
  @LocalStorageProp('unit2') unit2: string = '';
  @LocalStorageProp('date2') date2: string = '';
  @LocalStorageProp('sub2') sub2: string = '';
  @LocalStorageProp('eventId2') eventId2: string = '';
  @LocalStorageProp('muted2') muted2: boolean = false;
  @LocalStorageProp('skinKind') skinKind: string = 'cover';
  @LocalStorageProp('skinCoverId') skinCoverId: string = '';
  @LocalStorageProp('skinColorA') skinColorA: string = '#FFFFFF';
  @LocalStorageProp('skinColorB') skinColorB: string = '#FFFFFF';
  @LocalStorageProp('skinInk') skinInk: string = '#FFFFFF';

  build() {
    Stack() {
      CardFace4x2({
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
        caption2: this.caption2,
        title2: this.title2,
        number2: this.number2,
        unit2: this.unit2,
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
      })
    }
    .width('100%')
    .height('100%')
  }
}
