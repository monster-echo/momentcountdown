import { CardFace2x2 } from '../CardFaces';

const storage: LocalStorage = new LocalStorage();

/** Card2x2：卡片进程里的入口页，只负责把注入的数据转交给 CardFaces。 */
@Entry(storage)
@Component
struct Card2x2 {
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
  @LocalStorageProp('skinKind') skinKind: string = 'cover';
  @LocalStorageProp('skinCoverId') skinCoverId: string = '';
  @LocalStorageProp('skinColorA') skinColorA: string = '#FFFFFF';
  @LocalStorageProp('skinColorB') skinColorB: string = '#FFFFFF';
  @LocalStorageProp('skinInk') skinInk: string = '#FFFFFF';

  build() {
    Stack() {
    CardFace2x2({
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
    })
    }
    .width('100%')
    .height('100%')
  }
}
