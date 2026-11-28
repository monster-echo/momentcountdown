import { common } from '@kit.AbilityKit';
import { image } from '@kit.ImageKit';
import { fileIo as fs } from '@kit.CoreFileKit';
import { photoAccessHelper } from '@kit.MediaLibraryKit';
import { hilog } from '@kit.PerformanceAnalysisKit';

const TAG: string = 'MomentMedia';
/** 封面最长边压到这个像素：卡片和详情页足够清晰，文件也只有一两百 KB */
const MAX_EDGE: number = 1440;

/**
 * 相册封面（Pro）：用系统相册选择器选一张照片，不需要任何权限；
 * 选完立刻压缩进应用沙箱，之后不再依赖相册里那张原图（用户删了原图封面也还在）。
 */
export class MediaService {
  static async pickPhotoCover(context: common.Context, eventId: string): Promise<string> {
    let imageSource: image.ImageSource | null = null;
    let pixelMap: image.PixelMap | null = null;
    let packer: image.ImagePacker | null = null;
    let fd: number = -1;
    try {
      const pickerInstance = new photoAccessHelper.PhotoViewPicker();
      const result: photoAccessHelper.PhotoSelectResult = await pickerInstance.select({
        MIMEType: photoAccessHelper.PhotoViewMIMETypes.IMAGE_TYPE,
        maxSelectNumber: 1
      });
      if (!result.photoUris || result.photoUris.length === 0) {
        return '';
      }
      fd = fs.openSync(result.photoUris[0], fs.OpenMode.READ_ONLY).fd;
      imageSource = image.createImageSource(fd);
      const info: image.ImageInfo = await imageSource.getImageInfo();
      const width: number = info.size.width;
      const height: number = info.size.height;
      const scale: number = Math.min(1, MAX_EDGE / Math.max(width, height));
      const decodingOptions: image.DecodingOptions = {
        desiredSize: { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
      };
      pixelMap = await imageSource.createPixelMap(decodingOptions);
      packer = image.createImagePacker();
      const bytes: ArrayBuffer = await packer.packToData(pixelMap, { format: 'image/jpeg', quality: 86 });
      const dir: string = `${context.filesDir}/covers`;
      if (!fs.accessSync(dir)) {
        fs.mkdirSync(dir);
      }
      const path: string = `${dir}/${eventId}.jpg`;
      const file = fs.openSync(path, fs.OpenMode.CREATE | fs.OpenMode.READ_WRITE | fs.OpenMode.TRUNC);
      fs.writeSync(file.fd, bytes);
      fs.closeSync(file);
      return path;
    } catch (e) {
      hilog.warn(0x0001, TAG, 'pickPhotoCover failed: %{public}s', JSON.stringify(e));
      return '';
    } finally {
      if (packer) {
        packer.release().catch(() => {});
      }
      if (pixelMap) {
        pixelMap.release().catch(() => {});
      }
      if (imageSource) {
        imageSource.release().catch(() => {});
      }
      if (fd >= 0) {
        try {
          fs.closeSync(fd);
        } catch (_e) {
          // Ignore
        }
      }
    }
  }
}
