import { LoadedPosterPhoto, PosterInput, PosterLayout, PosterService } from '../services/PosterService';

/**
 * 海报的页内预览：一块按比例缩放的 Canvas，和导出的 PNG 用同一个绘制函数。
 * 支持内置矢量封面与相册照片封面实时预览。
 */
@ComponentV2
export struct PosterCanvasPreview {
  @Param coverId: string = 'b_exam_night';
  @Param photoPath: string = '';
  @Param caption: string = '';
  @Param title: string = '';
  @Param numberText: string = '';
  @Param unitText: string = '';
  @Param dateText: string = '';
  @Param showDate: boolean = true;
  @Param signature: boolean = true;
  @Param layout: PosterLayout = 'portrait';
  private settings: RenderingContextSettings = new RenderingContextSettings(true);
  private ctx: CanvasRenderingContext2D = new CanvasRenderingContext2D(this.settings);
  private widthVp: number = 0;
  private heightVp: number = 0;
  private loadedPhoto: LoadedPosterPhoto | null = null;
  private loadedPath: string = '';

  aboutToAppear(): void {
    this.reloadPhoto();
  }

  aboutToDisappear(): void {
    this.releasePhoto();
  }

  private releasePhoto(): void {
    if (this.loadedPhoto) {
      this.loadedPhoto.pixelMap.release().catch(() => {});
      this.loadedPhoto = null;
    }
    this.loadedPath = '';
  }

  private reloadPhoto(): void {
    if (this.coverId !== 'photo' || !this.photoPath) {
      this.releasePhoto();
      this.paint();
      return;
    }
    if (this.loadedPath === this.photoPath && this.loadedPhoto) {
      this.paint();
      return;
    }
    const targetPath: string = this.photoPath;
    PosterService.loadPhoto(targetPath).then((photo: LoadedPosterPhoto | null) => {
      if (this.photoPath !== targetPath) {
        if (photo) {
          photo.pixelMap.release().catch(() => {});
        }
        return;
      }
      this.releasePhoto();
      this.loadedPhoto = photo;
      this.loadedPath = targetPath;
      this.paint();
    }).catch(() => {});
  }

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
      showDate: this.showDate,
      coverId: this.coverId,
      photoPath: this.photoPath,
      loadedPhoto: this.loadedPhoto,
      signature: this.signature,
      layout: this.layout
    };
    PosterService.paintPreview(this.ctx, this.widthVp, this.heightVp, input, this.getUIContext().vp2px(1));
  }

  @Monitor('coverId', 'photoPath')
  onPhotoChanged(): void {
    this.reloadPhoto();
  }

  @Monitor('caption', 'title', 'numberText', 'unitText', 'dateText', 'showDate', 'signature', 'layout')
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
