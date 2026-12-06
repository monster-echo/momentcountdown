import { CardFace1x2 } from '../CardFaces';

const storage: LocalStorage = new LocalStorage();

/** Card1x2：卡片进程里的入口页，只负责把注入的数据转交给 CardFaces。 */
@Entry(storage)
@Component
struct Card1x2 {
  @LocalStorageProp('hasData') hasData: boolean = false;
  @LocalStorageProp('title') title: string = '';
  @LocalStorageProp('numberText') numberText: string = '';
  @LocalStorageProp('unitText') unitText: string = '';
  @LocalStorageProp('emoji') emoji: string = '';
  @LocalStorageProp('categoryId') categoryId: string = 'exam';
  @LocalStorageProp('accentHex') accentHex: string = '#3651D4';
  @LocalStorageProp('eventId') eventId: string = '';

  build() {
    Stack() {
      CardFace1x2({
        hasData: this.hasData,
        title: this.title,
        numberText: this.numberText,
        unitText: this.unitText,
        emoji: this.emoji,
        categoryId: this.categoryId,
        accentHex: this.accentHex,
        eventId: this.eventId,
        interactive: true
      })
    }
    .width('100%')
    .height('100%')
  }
}
