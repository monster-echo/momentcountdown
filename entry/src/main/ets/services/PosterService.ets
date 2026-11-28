import { common } from '@kit.AbilityKit';
import { image } from '@kit.ImageKit';
import { fileIo as fs, fileUri } from '@kit.CoreFileKit';
import { photoAccessHelper } from '@kit.MediaLibraryKit';
import { systemShare } from '@kit.ShareKit';
import { uniformTypeDescriptor } from '@kit.ArkData';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { LengthMetricsUnit } from '@kit.ArkUI';
import { COVER_INK_DARK, CoverDrawOptions, CoverPainter, coverInk } from '../components/CoverPainter';

const TAG: string = 'MomentPoster';

export type PosterLayout = 'portrait' | 'square' | 'strip';

export interface PosterInput {
  /** 「距离」；正数日留空 */
  caption: string;
  title: string;
  numberText: string;
  unitText: string;
  dateText: string;
  coverId: string;
  /** 免费版常显，Pro 可关 */
  signature: boolean;
  layout: PosterLayout;
}

interface PosterSize {
  layout: PosterLayout;
  width: number;
  height: number;
}

/** 三种版式的像素尺寸：竖版 9:16、方图 1:1、长条 5:2 */
const POSTER_SIZES: PosterSize[] = [
  { layout: 'portrait', width: 1080, height: 1920 },
  { layout: 'square', width: 1080, height: 1080 },
  { layout: 'strip', width: 1500, height: 600 }
];

/** 全 App 署名，和设计稿一致 */
const SIGNATURE: string = '时光倒数';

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

/**
 * 字体规格。fontScale 用来抵消系统 Canvas 的一个坑：font 字符串里的 px 永远是物理像素，
 * 跟画布单位无关。离屏画布（PX 单位）传 1；页面上的 vp 画布要传屏幕密度，文字才和图形等比。
 */
function fontSpec(weight: string, size: number, fontScale: number): string {
  return `${weight} ${Math.max(8, Math.round(size * fontScale))}px sans-serif`;
}

/** 标题过长：先把字号缩到下限，还放不下就截断加省略号，保证永远一行放得下。 */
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
 * 封面直接复用 CoverPainter，所以海报和 App 里看到的是同一套画法。
 */
export class PosterService {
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

  private static paint(ctx: CanvasRenderer, w: number, h: number, input: PosterInput, fontScale: number): void {
    CoverPainter.draw(ctx, w, h, input.coverId, { muted: false, tall: false, legible: true });
    // 整体轻压暗，保证大数字在任何封面上都清楚
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    ctx.fillRect(0, 0, w, h);
    const darkInk: boolean = coverInk(input.coverId) === COVER_INK_DARK;
    const ink: string = darkInk ? COVER_INK_DARK : '#FFFFFF';
    const inkSoft: string = darkInk ? 'rgba(58,42,30,0.80)' : 'rgba(255,255,255,0.88)';
    const heading: string = `${input.caption} ${input.title}`.trim();
    const side: number = Math.round(w * 0.078);
    ctx.textBaseline = 'alphabetic';
    const digits: number = input.numberText.length;
    const shrink: number = digits >= 5 ? 0.7 : (digits >= 4 ? 0.84 : 1);

    if (input.layout === 'strip') {
      // 长条：文字靠左、大数字靠右，适合发微博 / 朋友圈配图说明
      const fitted: HeadingFit = fitHeading(ctx, heading, 60, w - side * 2 - 420, fontScale);
      ctx.textAlign = 'left';
      ctx.fillStyle = ink;
      ctx.font = fontSpec('bold', fitted.size, fontScale);
      ctx.fillText(fitted.text, side, 236);
      ctx.font = fontSpec('500', 42, fontScale);
      ctx.fillStyle = inkSoft;
      ctx.fillText(input.dateText, side, 300);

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
        ctx.fillText(SIGNATURE, side, h - 48);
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
    ctx.font = fontSpec('500', Math.round((square ? 46 : 54) * unit), fontScale);
    ctx.fillStyle = inkSoft;
    ctx.fillText(input.dateText, center, dateY);

    if (input.signature) {
      ctx.font = fontSpec('600', Math.round((square ? 32 : 38) * unit), fontScale);
      ctx.fillText(SIGNATURE, center, square ? 1012 : 1812);
    }
  }

  /**
   * 在页面上的一块 Canvas 里按比例画出同一张海报（分享面板的实时预览，所见即所得）。
   * 画布单位是 vp：先按比例缩放上下文，再复用海报的像素坐标绘制。
   */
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
    // 字体按物理像素计：乘上密度后，文字和图形在 vp 画布上才是同一个比例
    PosterService.paint(ctx, size.width, size.height, input, density);
    ctx.restore();
  }

  /** 渲染成 PNG 文件：预览、保存到相册、系统分享共用。失败返回空串。 */
  static async renderToFile(context: common.Context, input: PosterInput, name: string): Promise<string> {
    const pixelMap: image.PixelMap | null = PosterService.render(input);
    if (!pixelMap) {
      return '';
    }
    try {
      return await PosterService.toFile(context, pixelMap, name);
    } finally {
      pixelMap.release().catch(() => {});
    }
  }

  /** 导出 PNG 到缓存目录，返回沙箱绝对路径；失败返回空串。 */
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

  /**
   * 保存到相册。走系统「保存图片」确认框，不需要申请相册权限；
   * 用户在弹窗里取消时返回 false。
   */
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

  /** 调起系统分享面板（分享的是图片文件，不是链接）。 */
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
