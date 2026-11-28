import { PosterInput, PosterLayout, PosterService } from '../services/PosterService';

/**
 * 海报的页内预览：一块按比例缩放的 Canvas，和导出的 PNG 用同一个绘制函数。
 * 任何一项输入变了就重画，所以切换版式 / 署名时预览即时更新。
 */
@ComponentV2
export struct PosterCanvasPreview {
  @Param coverId: string = 'b_exam_night';
  @Param caption: string = '';
  @Param title: string = '';
  @Param numberText: string = '';
  @Param unitText: string = '';
  @Param dateText: string = '';
  @Param signature: boolean = true;
  @Param layout: PosterLayout = 'portrait';
  private settings: RenderingContextSettings = new RenderingContextSettings(true);
  private ctx: CanvasRenderingContext2D = new CanvasRenderingContext2D(this.settings);
  private widthVp: number = 0;
  private heightVp: number = 0;

  private paint(): void {
    if (this.widthVp <= 0 || this.heightVp <= 0) {
      return;
    }
    const input: PosterInput = {
      caption: this.caption,
      title: this.title,
      numberText: this.numberText,
      unitText: this.unitText,
      dateText: this.dateText,
      coverId: this.coverId,
      signature: this.signature,
      layout: this.layout
    };
    PosterService.paintPreview(this.ctx, this.widthVp, this.heightVp, input, this.getUIContext().vp2px(1));
  }

  @Monitor('coverId', 'caption', 'title', 'numberText', 'unitText', 'dateText', 'signature', 'layout')
  onInputChanged(): void {
    this.paint();
  }

  build() {
    Canvas(this.ctx)
      .width('100%')
      .height('100%')
      .onReady(() => {
        this.widthVp = this.ctx.width;
        this.heightVp = this.ctx.height;
        this.paint();
      })
      .onAreaChange((_oldValue: Area, newValue: Area) => {
        const width: number = Number(newValue.width);
        const height: number = Number(newValue.height);
        if (width !== this.widthVp || height !== this.heightVp) {
          this.widthVp = width;
          this.heightVp = height;
          this.paint();
        }
      })
  }
}
