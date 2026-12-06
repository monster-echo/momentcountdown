import { hilog } from '@kit.PerformanceAnalysisKit';
import { CoverDrawOptions, CoverPainter } from './CoverPainter';

const TAG: string = 'MomentCover';

/**
 * 封面表面：一张铺满父容器的 Canvas，按 coverId 画基础 / 插画 / 系列封面。
 *
 * 用 V1 写（@Prop + @Watch），因为桌面卡片页面也直接复用它；
 * 相册封面不走 Canvas，用 Image 铺满再压一层渐变，保证白字或灰阶深字可读。
 */
@Component
export struct CoverSurface {
  @Prop @Watch('onCoverChange') coverId: string = 'b_exam_night';
  @Prop radius: number = 0;
  /** 已过期：灰阶高对比暖灰底 */
  @Prop @Watch('onCoverChange') muted: boolean = false;
  /** 高图布局：插画挪到右上 */
  @Prop @Watch('onCoverChange') tall: boolean = false;
  /** 顶底压暗，保证深色封面上的标题与小字可读 */
  @Prop @Watch('onCoverChange') legible: boolean = false;
  @Prop @Watch('onCoverChange') photoPath: string = '';
  private settings: RenderingContextSettings = new RenderingContextSettings(true);
  private ctx: CanvasRenderingContext2D = new CanvasRenderingContext2D(this.settings);
  private widthVp: number = 0;
  private heightVp: number = 0;

  private paint(): void {
    if (this.widthVp <= 0 || this.heightVp <= 0) {
      return;
    }
    let fontScale: number = 1;
    try {
      fontScale = this.getUIContext().vp2px(1);
    } catch (_e) {
      fontScale = 1;
    }
    const options: CoverDrawOptions = {
      muted: this.muted,
      tall: this.tall,
      legible: this.legible,
      fontScale: fontScale
    };
    try {
      CoverPainter.draw(this.ctx, this.widthVp, this.heightVp, this.coverId, options);
    } catch (e) {
      hilog.error(0x0001, TAG, 'draw failed %{public}d x %{public}d: %{public}s',
        this.widthVp, this.heightVp, JSON.stringify(e));
    }
  }

  onCoverChange(): void {
    this.paint();
  }

  build() {
    Stack() {
      if (this.photoPath !== '') {
        Image(`file://${this.photoPath}`)
          .width('100%')
          .height('100%')
          .objectFit(ImageFit.Cover)
          .draggable(false)
        if (this.muted) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor('#E0DED8D0')
        } else {
          Column()
            .width('100%')
            .height('100%')
            .linearGradient({
              angle: 180,
              colors: [['#47000000', 0], ['#14000000', 0.35], ['#66000000', 1]]
            })
        }
      } else {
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
    .width('100%')
    .height('100%')
    .borderRadius(this.radius)
    .clip(true)
  }
}
