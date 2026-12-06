import { common } from '@kit.AbilityKit';
import { image } from '@kit.ImageKit';
import { fileIo as fs, fileUri } from '@kit.CoreFileKit';
import { photoAccessHelper } from '@kit.MediaLibraryKit';
import { systemShare } from '@kit.ShareKit';
import { uniformTypeDescriptor } from '@kit.ArkData';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { LengthMetricsUnit } from '@kit.ArkUI';
import { AppConstants } from '../common/Constants';
import { COVER_INK_DARK, CoverPainter, coverInk } from '../components/CoverPainter';

const TAG: string = 'MomentPoster';

export type PosterLayout = 'portrait' | 'square' | 'strip';

export interface LoadedPosterPhoto {
  pixelMap: image.PixelMap;
  width: number;
  height: number;
}

export interface PosterInput {
  /** 「距」或「已」；正数日可选 */
  caption: string;
  title: string;
  numberText: string;
  unitText: string;
  dateText: string;
  /** 是否在海报上绘制目标日期（默认 true） */
  showDate?: boolean;
  coverId: string;
  /** 自定义相册封面沙箱路径 */
  photoPath?: string;
  /** 已预解码的照片位图（用于预览 Canvas 同步绘制） */
  loadedPhoto?: LoadedPosterPhoto | null;
  /** 免费版常显，Pro 可关 */
  signature: boolean;
  layout: PosterLayout;
}

interface PosterSize {
  layout: PosterLayout;
  width: number;
  height: number;
}

const POSTER_SIZES: PosterSize[] = [
  { layout: 'portrait', width: 1080, height: 1920 },
  { layout: 'square', width: 1080, height: 1080 },
  { layout: 'strip', width: 1500, height: 600 }
];

export function posterAspectRatio(layout: PosterLayout): number {
  for (const size of POSTER_SIZES) {
    if (size.layout === layout) {
      return size.width / size.height;
    }
  }
  return 1080 / 1920;
}

interface HeadingFit {
  text: string;
  size: number;
}

function fontSpec(weight: string, size: number, fontScale: number): string {
  return `${weight} ${Math.max(8, Math.round(size * fontScale))}px sans-serif`;
}

function fitHeading(ctx: CanvasRenderer, text: string, size: number, maxWidth: number, fontScale: number): HeadingFit {
  const minSize: number = Math.round(size * 0.62);
  let fontSize: number = size;
  ctx.font = fontSpec('bold', fontSize, fontScale);
  while (ctx.measureText(text).width > maxWidth && fontSize > minSize) {
    fontSize -= 2;
    ctx.font = fontSpec('bold', fontSize, fontScale);
  }
  let out: string = text;
  if (ctx.measureText(text).width > maxWidth) {
    out = '';
    for (let i: number = 0; i < text.length; i++) {
      const candidate: string = `${text.substring(0, i + 1)}…`;
      if (ctx.measureText(candidate).width > maxWidth) {
        break;
      }
      out = candidate;
    }
  }
  const fitted: HeadingFit = { text: out, size: fontSize };
  return fitted;
}

/**
 * 分享海报：离屏 Canvas 画好导出 PNG，预览、保存到相册、系统分享共用同一张图。
 * 支持内置矢量封面与用户自定义相册照片封面（居中裁切铺满 + 可读渐变压暗）。
 */
export class PosterService {
  static async loadPhoto(photoPath: string | undefined): Promise<LoadedPosterPhoto | null> {
    if (!photoPath) {
      return null;
    }
    let fd: number = -1;
    let source: image.ImageSource | null = null;
    try {
      if (!fs.accessSync(photoPath)) {
        return null;
      }
      fd = fs.openSync(photoPath, fs.OpenMode.READ_ONLY).fd;
      source = image.createImageSource(fd);
      const info: image.ImageInfo = await source.getImageInfo();
      const pm: image.PixelMap = await source.createPixelMap();
      return {
        pixelMap: pm,
        width: Math.max(1, info.size.width),
        height: Math.max(1, info.size.height)
      };
    } catch (e) {
      hilog.warn(0x0001, TAG, 'loadPhoto failed: %{public}s', JSON.stringify(e));
      return null;
    } finally {
      if (source) {
        source.release().catch(() => {});
      }
      if (fd >= 0) {
        try {
          fs.closeSync(fd);
        } catch (_e) {
          // ignore
        }
      }
    }
  }

  static render(input: PosterInput): image.PixelMap | null {
    let size: PosterSize = POSTER_SIZES[0];
    for (const candidate of POSTER_SIZES) {
      if (candidate.layout === input.layout) {
        size = candidate;
      }
    }
    try {
      const settings: RenderingContextSettings = new RenderingContextSettings(true);
      const ctx: OffscreenCanvasRenderingContext2D =
        new OffscreenCanvasRenderingContext2D(size.width, size.height, settings, LengthMetricsUnit.PX);
      PosterService.paint(ctx, size.width, size.height, input, 1);
      return ctx.getPixelMap(0, 0, size.width, size.height);
    } catch (e) {
      hilog.error(0x0001, TAG, 'render failed: %{public}s', JSON.stringify(e));
      return null;
    }
  }

  private static drawPhotoCover(ctx: CanvasRenderer, w: number, h: number, photo: LoadedPosterPhoto): void {
    const scale: number = Math.max(w / photo.width, h / photo.height);
    const dw: number = photo.width * scale;
    const dh: number = photo.height * scale;
    const dx: number = (w - dw) / 2;
    const dy: number = (h - dh) / 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    ctx.drawImage(photo.pixelMap, dx, dy, dw, dh);
    ctx.restore();

    const scrim: CanvasGradient = ctx.createLinearGradient(0, 0, 0, h);
    scrim.addColorStop(0, 'rgba(0,0,0,0.32)');
    scrim.addColorStop(0.45, 'rgba(0,0,0,0.22)');
    scrim.addColorStop(1, 'rgba(0,0,0,0.52)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, w, h);
  }

  private static paint(ctx: CanvasRenderer, w: number, h: number, input: PosterInput, fontScale: number): void {
    const hasCustomPhoto: boolean = input.coverId === 'photo' && input.loadedPhoto != null;
    if (hasCustomPhoto && input.loadedPhoto) {
      PosterService.drawPhotoCover(ctx, w, h, input.loadedPhoto);
    } else {
      CoverPainter.draw(ctx, w, h, input.coverId, { muted: false, tall: false, legible: true });
      ctx.fillStyle = 'rgba(0,0,0,0.10)';
      ctx.fillRect(0, 0, w, h);
    }

    const darkInk: boolean = !hasCustomPhoto && coverInk(input.coverId, false) === COVER_INK_DARK;
    const ink: string = darkInk ? COVER_INK_DARK : '#FFFFFF';
    const inkSoft: string = darkInk ? 'rgba(58,42,30,0.82)' : 'rgba(255,255,255,0.90)';
    const heading: string = `${input.caption} ${input.title}`.trim();
    const showDate: boolean = input.showDate !== false && input.dateText !== '';
    const side: number = Math.round(w * 0.078);
    ctx.textBaseline = 'alphabetic';
    const digits: number = input.numberText.length;
    const shrink: number = digits >= 5 ? 0.7 : (digits >= 4 ? 0.84 : 1);

    if (input.layout === 'strip') {
      const fitted: HeadingFit = fitHeading(ctx, heading, 60, w - side * 2 - 420, fontScale);
      ctx.textAlign = 'left';
      ctx.fillStyle = ink;
      ctx.font = fontSpec('bold', fitted.size, fontScale);
      ctx.fillText(fitted.text, side, showDate ? 236 : 268);
      if (showDate) {
        ctx.font = fontSpec('500', 42, fontScale);
        ctx.fillStyle = inkSoft;
        ctx.fillText(input.dateText, side, 300);
      }

      const numberSize: number = Math.round(250 * shrink);
      const unitSize: number = Math.round(66 * shrink);
      ctx.font = fontSpec('900', numberSize, fontScale);
      const numberWidth: number = ctx.measureText(input.numberText).width;
      ctx.font = fontSpec('bold', unitSize, fontScale);
      const unitGap: number = unitSize * 0.38;
      const unitWidth: number = input.unitText ? ctx.measureText(input.unitText).width : 0;
      const totalWidth: number = numberWidth + (input.unitText ? unitGap + unitWidth : 0);
      const startX: number = w - side - totalWidth;
      ctx.textAlign = 'left';
      ctx.font = fontSpec('900', numberSize, fontScale);
      ctx.fillStyle = ink;
      ctx.fillText(input.numberText, startX, 476);
      if (input.unitText) {
        ctx.font = fontSpec('bold', unitSize, fontScale);
        ctx.fillText(input.unitText, startX + numberWidth + unitGap, 476);
      }
      if (input.signature) {
        ctx.textAlign = 'left';
        ctx.font = fontSpec('600', 36, fontScale);
        ctx.fillStyle = inkSoft;
        ctx.fillText(AppConstants.APP_NAME, side, h - 48);
      }
      return;
    }

    const square: boolean = input.layout === 'square';
    const unit: number = square ? h / 1080 : h / 1920;
    const numberSize: number = Math.round((square ? 380 : 420) * shrink * unit);
    const titleY: number = square ? 366 : 688;
    const numberY: number = square ? 668 : 1084;
    const dateY: number = numberY + (square ? 106 : 130) * unit;
    const center: number = w / 2;
    const fitted: HeadingFit =
      fitHeading(ctx, heading, Math.round((square ? 70 : 78) * unit), w - side * 2, fontScale);

    ctx.textAlign = 'center';
    ctx.fillStyle = ink;
    ctx.font = fontSpec('bold', fitted.size, fontScale);
    ctx.fillText(fitted.text, center, titleY);

    ctx.font = fontSpec('900', numberSize, fontScale);
    const numberWidth: number = ctx.measureText(input.numberText).width;
    const unitSize: number = Math.round(numberSize * 0.22);
    ctx.font = fontSpec('bold', unitSize, fontScale);
    const unitGap: number = unitSize * 0.35;
    const unitWidth: number = input.unitText ? ctx.measureText(input.unitText).width : 0;
    const totalWidth: number = numberWidth + (input.unitText ? unitGap + unitWidth : 0);
    ctx.textAlign = 'left';
    ctx.font = fontSpec('900', numberSize, fontScale);
    ctx.fillStyle = ink;
    ctx.fillText(input.numberText, center - totalWidth / 2, numberY);
    if (input.unitText) {
      ctx.font = fontSpec('bold', unitSize, fontScale);
      ctx.fillText(input.unitText, center - totalWidth / 2 + numberWidth + unitGap, numberY);
    }

    ctx.textAlign = 'center';
    if (showDate) {
      ctx.font = fontSpec('500', Math.round((square ? 46 : 54) * unit), fontScale);
      ctx.fillStyle = inkSoft;
      ctx.fillText(input.dateText, center, dateY);
    }

    if (input.signature) {
      ctx.fillStyle = inkSoft;
      ctx.font = fontSpec('600', Math.round((square ? 32 : 38) * unit), fontScale);
      ctx.fillText(AppConstants.APP_NAME, center, square ? 1012 : 1812);
    }
  }

  static paintPreview(ctx: CanvasRenderer, widthVp: number, heightVp: number, input: PosterInput,
    density: number): void {
    if (widthVp <= 0 || heightVp <= 0) {
      return;
    }
    let size: PosterSize = POSTER_SIZES[0];
    for (const candidate of POSTER_SIZES) {
      if (candidate.layout === input.layout) {
        size = candidate;
      }
    }
    const scale: number = Math.min(widthVp / size.width, heightVp / size.height);
    ctx.save();
    ctx.clearRect(0, 0, widthVp, heightVp);
    ctx.scale(scale, scale);
    PosterService.paint(ctx, size.width, size.height, input, density);
    ctx.restore();
  }

  /** 渲染成 PNG 文件（若为自定义照片封面则先解码照片再绘制）。失败返回空串。 */
  static async renderToFile(context: common.Context, input: PosterInput, name: string): Promise<string> {
    let loaded: LoadedPosterPhoto | null = input.loadedPhoto ?? null;
    let ownsLoaded: boolean = false;
    if (!loaded && input.coverId === 'photo' && input.photoPath) {
      loaded = await PosterService.loadPhoto(input.photoPath);
      ownsLoaded = loaded !== null;
    }
    const renderInput: PosterInput = {
      caption: input.caption,
      title: input.title,
      numberText: input.numberText,
      unitText: input.unitText,
      dateText: input.dateText,
      showDate: input.showDate,
      coverId: input.coverId,
      photoPath: input.photoPath,
      loadedPhoto: loaded,
      signature: input.signature,
      layout: input.layout
    };
    const pixelMap: image.PixelMap | null = PosterService.render(renderInput);
    if (!pixelMap) {
      if (ownsLoaded && loaded) {
        loaded.pixelMap.release().catch(() => {});
      }
      return '';
    }
    try {
      return await PosterService.toFile(context, pixelMap, name);
    } finally {
      pixelMap.release().catch(() => {});
      if (ownsLoaded && loaded) {
        loaded.pixelMap.release().catch(() => {});
      }
    }
  }

  static async toFile(context: common.Context, pixelMap: image.PixelMap, name: string): Promise<string> {
    let packer: image.ImagePacker | null = null;
    try {
      packer = image.createImagePacker();
      const option: image.PackingOption = { format: 'image/png', quality: 100 };
      const bytes: ArrayBuffer = await packer.packToData(pixelMap, option);
      const path: string = `${context.cacheDir}/${name}.png`;
      const file = fs.openSync(path, fs.OpenMode.CREATE | fs.OpenMode.READ_WRITE | fs.OpenMode.TRUNC);
      fs.writeSync(file.fd, bytes);
      fs.closeSync(file);
      return path;
    } catch (e) {
      hilog.error(0x0001, TAG, 'toFile failed: %{public}s', JSON.stringify(e));
      return '';
    } finally {
      if (packer) {
        packer.release().catch(() => {});
      }
    }
  }

  static async saveToAlbum(context: common.UIAbilityContext, path: string, title: string): Promise<boolean> {
    try {
      const helper = photoAccessHelper.getPhotoAccessHelper(context);
      const config: photoAccessHelper.PhotoCreationConfig = {
        title: title,
        fileNameExtension: 'png',
        photoType: photoAccessHelper.PhotoType.IMAGE
      };
      const dest: string[] = await helper.showAssetsCreationDialog([fileUri.getUriFromPath(path)], [config]);
      if (!dest || dest.length === 0 || !dest[0]) {
        return false;
      }
      fs.copyFileSync(path, dest[0]);
      return true;
    } catch (e) {
      hilog.warn(0x0001, TAG, 'saveToAlbum failed: %{public}s', JSON.stringify(e));
      return false;
    }
  }

  static async share(context: common.UIAbilityContext, path: string, title: string): Promise<boolean> {
    try {
      const data = new systemShare.SharedData({
        utd: uniformTypeDescriptor.UniformDataType.PNG,
        uri: fileUri.getUriFromPath(path),
        title: title
      });
      await new systemShare.ShareController(data).show(context, { selectionMode: systemShare.SelectionMode.SINGLE });
      return true;
    } catch (e) {
      hilog.warn(0x0001, TAG, 'share failed: %{public}s', JSON.stringify(e));
      return false;
    }
  }
}
