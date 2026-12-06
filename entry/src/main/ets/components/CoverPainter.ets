import { CardSkin, CoverSpec, DecoSpec, coverById } from '../model/Covers';

/**
 * 封面绘制器：一套 Canvas 代码同时服务 App 内卡片、桌面服务卡片和分享海报（离屏 Canvas 同 API）。
 *
 * 坐标单位由调用方的 Canvas 上下文决定（组件内是 vp，海报是 px），这里只按宽高比例画，
 * 所以同一款封面在 76vp 缩略图和整屏详情页上构图一致。
 * 全部是纯绘制，不读文件、不联网；相册封面由 CoverSurface 用 Image 画，不走这里。
 */

export const COVER_INK_LIGHT: string = '#FFFFFF';
export const COVER_INK_DARK: string = '#3A2A1E';
export const COVER_INK_MUTED: string = '#2B231D';
export const COVER_MUTED_TOP: string = '#DED8D0';
export const COVER_MUTED_BOTTOM: string = '#C9C1B8';

/** 封面上的文字颜色（浅色封面用深色字，已过期封面固定深褐墨色保证 ≥ 7:1 对比度）。 */
export function coverInk(coverId: string, muted: boolean = false): string {
  if (muted) {
    return COVER_INK_MUTED;
  }
  return coverById(coverId).fg === 'dark' ? COVER_INK_DARK : COVER_INK_LIGHT;
}

export interface CoverDrawOptions {
  /** 已过期：改画灰阶封面（不用整体透明度，避免拉低文字对比度） */
  muted: boolean;
  /** 高图（详情页整屏）：插画挪到右上，给中部的数字让位 */
  tall: boolean;
  /** 底部压暗一层，保证深色封面上的小字可读 */
  legible: boolean;
  /**
   * 字号倍率：系统 Canvas 的 font 字符串里 px 永远是物理像素，页面上的 vp 画布要传屏幕密度，
   * 离屏 PX 画布传 1，两边的装饰 emoji 才一样大。不传按 1 算。
   */
  fontScale?: number;
}

const CREAM: string = '#FFF4E6';
const GOLD: string = '#FFD36E';
const INK: string = '#1A1430';
const TAU: number = Math.PI * 2;

type SceneFn = (ctx: CanvasRenderer) => void;

// ------------------------------------------------------------------ 基础几何（场景坐标 0–100）

function rr(ctx: CanvasRenderer, x: number, y: number, w: number, h: number, r: number): void {
  const radius: number = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function circle(ctx: CanvasRenderer, cx: number, cy: number, r: number, fill: string): void {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx: CanvasRenderer, cx: number, cy: number, rx: number, ry: number, fill: string,
  rotation: number = 0): void {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, rotation, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function box(ctx: CanvasRenderer, x: number, y: number, w: number, h: number, r: number, fill: string): void {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx: CanvasRenderer, pts: number[], fill: string): void {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i: number = 2; i < pts.length; i += 2) {
    ctx.lineTo(pts[i], pts[i + 1]);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** 四角星（闪光） */
function sparkle(ctx: CanvasRenderer, cx: number, cy: number, r: number, fill: string): void {
  const k: number = r * 0.28;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function heart(ctx: CanvasRenderer, cx: number, cy: number, size: number, fill: string): void {
  const s: number = size / 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.9);
  ctx.bezierCurveTo(cx - s * 1.5, cy - s * 0.1, cx - s * 0.8, cy - s * 1.1, cx, cy - s * 0.35);
  ctx.bezierCurveTo(cx + s * 0.8, cy - s * 1.1, cx + s * 1.5, cy - s * 0.1, cx, cy + s * 0.9);
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx: CanvasRenderer, x1: number, y1: number, x2: number, y2: number, color: string, width: number): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function stars(ctx: CanvasRenderer, pts: number[], fill: string): void {
  for (let i: number = 0; i < pts.length; i += 3) {
    circle(ctx, pts[i], pts[i + 1], pts[i + 2], fill);
  }
}

// ------------------------------------------------------------------ 插画场景

function sceneDesk(ctx: CanvasRenderer): void {
  stars(ctx, [12, 14, 1.3, 30, 8, 0.9, 84, 10, 1.1, 92, 40, 0.8], 'rgba(255,255,255,0.7)');
  // 台灯的光
  poly(ctx, [16, 40, 44, 76, 2, 76], 'rgba(255,241,201,0.18)');
  // 桌面
  box(ctx, 2, 76, 96, 8, 3, 'rgba(27,31,92,0.36)');
  // 书堆
  box(ctx, 18, 66, 62, 11, 2.5, '#FF6B8B');
  box(ctx, 18, 66, 62, 3, 1.5, '#FF9DB2');
  box(ctx, 24, 56, 50, 11, 2.5, '#4FD1C5');
  box(ctx, 24, 56, 50, 3, 1.5, '#8EE6DC');
  box(ctx, 30, 46, 38, 11, 2.5, GOLD);
  box(ctx, 30, 46, 38, 3, 1.5, '#FFE7A8');
  // 台灯
  line(ctx, 16, 42, 16, 77, CREAM, 2.4);
  box(ctx, 8, 76, 16, 3, 1.5, CREAM);
  ctx.beginPath();
  ctx.moveTo(6, 42);
  ctx.arc(16, 42, 10, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = CREAM;
  ctx.fill();
}

function sceneBooks(ctx: CanvasRenderer): void {
  sparkle(ctx, 22, 16, 6, 'rgba(255,255,255,0.8)');
  sparkle(ctx, 80, 24, 4, 'rgba(255,255,255,0.5)');
  box(ctx, 12, 74, 74, 12, 2.5, '#FFB347');
  box(ctx, 12, 74, 74, 3, 1.5, '#FFD59E');
  box(ctx, 18, 63, 62, 12, 2.5, '#FF6B8B');
  box(ctx, 18, 63, 62, 3, 1.5, '#FFA5B9');
  box(ctx, 14, 52, 68, 12, 2.5, '#9B7BFF');
  box(ctx, 14, 52, 68, 3, 1.5, '#C9B8FF');
  box(ctx, 24, 41, 50, 12, 2.5, '#4FD1C5');
  box(ctx, 24, 41, 50, 3, 1.5, '#99EEE5');
  // 顶上的一支笔
  ctx.save();
  ctx.translate(50, 33);
  ctx.rotate(-0.25);
  box(ctx, -20, -2.6, 40, 5.2, 2.6, CREAM);
  poly(ctx, [20, -2.6, 27, 0, 20, 2.6], GOLD);
  ctx.restore();
}

function sceneHeart(ctx: CanvasRenderer): void {
  heart(ctx, 52, 54, 58, 'rgba(255,255,255,0.28)');
  heart(ctx, 78, 26, 18, 'rgba(255,255,255,0.9)');
  heart(ctx, 22, 78, 11, 'rgba(255,255,255,0.6)');
  sparkle(ctx, 18, 30, 5, 'rgba(255,255,255,0.7)');
}

function sceneLetter(ctx: CanvasRenderer): void {
  heart(ctx, 20, 22, 12, 'rgba(255,255,255,0.8)');
  heart(ctx, 82, 16, 8, 'rgba(255,255,255,0.6)');
  box(ctx, 14, 40, 72, 42, 4, '#FFFDF8');
  poly(ctx, [16, 42, 50, 66, 84, 42, 84, 40, 16, 40], '#F3DFCF');
  heart(ctx, 50, 56, 18, '#D62F6B');
  line(ctx, 14, 82, 30, 66, '#EBD3BF', 1.2);
  line(ctx, 86, 82, 70, 66, '#EBD3BF', 1.2);
}

function sceneCake(ctx: CanvasRenderer): void {
  ellipse(ctx, 50, 86, 38, 5, 'rgba(255,255,255,0.65)');
  box(ctx, 18, 62, 64, 22, 6, '#FFF6EA');
  // 底层淋面
  ctx.beginPath();
  ctx.moveTo(18, 66);
  for (let i: number = 0; i <= 8; i++) {
    const x: number = 18 + i * 8;
    ctx.arc(x, 66, 4, Math.PI, 0, i % 2 === 0);
  }
  ctx.lineTo(82, 62);
  ctx.lineTo(18, 62);
  ctx.closePath();
  ctx.fillStyle = '#FF7EA0';
  ctx.fill();
  box(ctx, 30, 42, 40, 20, 5, '#FFE2C6');
  ctx.beginPath();
  ctx.moveTo(30, 47);
  for (let i: number = 0; i <= 5; i++) {
    const x: number = 30 + i * 8;
    ctx.arc(x, 47, 4, Math.PI, 0, i % 2 === 0);
  }
  ctx.lineTo(70, 42);
  ctx.lineTo(30, 42);
  ctx.closePath();
  ctx.fillStyle = '#D62F6B';
  ctx.fill();
  // 蜡烛
  box(ctx, 38, 26, 5, 17, 2, '#FFFDF8');
  box(ctx, 47.5, 22, 5, 21, 2, '#FFFDF8');
  box(ctx, 57, 26, 5, 17, 2, '#FFFDF8');
  ellipse(ctx, 40.5, 20, 3, 5, GOLD);
  ellipse(ctx, 50, 15, 3, 5, GOLD);
  ellipse(ctx, 59.5, 20, 3, 5, GOLD);
  ellipse(ctx, 40.5, 21, 1.3, 2.6, '#FF7A45');
  ellipse(ctx, 50, 16, 1.3, 2.6, '#FF7A45');
  ellipse(ctx, 59.5, 21, 1.3, 2.6, '#FF7A45');
  circle(ctx, 22, 34, 2, '#D62F6B');
  circle(ctx, 80, 30, 2.4, GOLD);
  circle(ctx, 74, 48, 1.6, '#FF7EA0');
}

function sceneGift(ctx: CanvasRenderer): void {
  circle(ctx, 16, 20, 2.2, GOLD);
  circle(ctx, 84, 16, 1.8, '#FF9DB2');
  circle(ctx, 88, 34, 2.4, CREAM);
  sparkle(ctx, 14, 40, 5, 'rgba(255,255,255,0.8)');
  box(ctx, 20, 46, 60, 38, 5, '#FF8FA3');
  box(ctx, 46, 46, 8, 38, 0, CREAM);
  box(ctx, 16, 36, 68, 12, 4, '#FF6B8B');
  box(ctx, 46, 36, 8, 12, 0, CREAM);
  ellipse(ctx, 41, 30, 8, 5.5, CREAM, -0.5);
  ellipse(ctx, 59, 30, 8, 5.5, CREAM, 0.5);
  circle(ctx, 50, 33, 3.2, '#FFD36E');
}

function sceneLantern(ctx: CanvasRenderer): void {
  line(ctx, 50, 0, 50, 13, GOLD, 1.8);
  box(ctx, 36, 13, 28, 7, 2.5, GOLD);
  ellipse(ctx, 50, 47, 25, 27, '#FF6A57');
  // 竹骨
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(50, 47, 25, 27, 0, 0, TAU);
  ctx.clip();
  for (const dx of [-13, 0, 13]) {
    ctx.beginPath();
    ctx.ellipse(50 + dx, 47, 6, 27, 0, 0, TAU);
    ctx.strokeStyle = 'rgba(255,208,188,0.4)';
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
  ctx.restore();
  ellipse(ctx, 40, 36, 7, 12, 'rgba(255,255,255,0.2)', -0.5);
  box(ctx, 38, 72, 24, 7, 2.5, GOLD);
  line(ctx, 50, 79, 50, 88, GOLD, 1.8);
  poly(ctx, [45, 86, 55, 86, 52, 98, 48, 98], GOLD);
  sparkle(ctx, 20, 22, 5, 'rgba(255,211,110,0.8)');
  sparkle(ctx, 82, 60, 4, 'rgba(255,211,110,0.8)');
}

function sceneMoon(ctx: CanvasRenderer): void {
  stars(ctx, [14, 14, 1.4, 30, 30, 0.9, 86, 14, 1.1, 12, 46, 0.8, 90, 44, 1.3, 76, 8, 0.7], 'rgba(255,255,255,0.8)');
  const glow: CanvasGradient = ctx.createRadialGradient(58, 40, 14, 58, 40, 36);
  glow.addColorStop(0, 'rgba(255,241,201,0.4)');
  glow.addColorStop(1, 'rgba(255,241,201,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 100, 100);
  circle(ctx, 58, 40, 22, '#FFF1C9');
  circle(ctx, 50, 34, 4.2, '#E8D49C');
  circle(ctx, 64, 46, 3, '#E8D49C');
  circle(ctx, 66, 30, 2, '#E8D49C');
  box(ctx, 10, 68, 46, 11, 5.5, 'rgba(255,255,255,0.3)');
  box(ctx, 44, 80, 46, 10, 5, 'rgba(255,255,255,0.25)');
}

function scenePayday(ctx: CanvasRenderer): void {
  // 钞票
  ctx.save();
  ctx.translate(52, 44);
  ctx.rotate(-0.12);
  box(ctx, -34, -15, 68, 30, 3, '#F2FFF9');
  rr(ctx, -30, -11, 60, 22, 2);
  ctx.strokeStyle = '#7CC4A0';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  circle(ctx, 0, 0, 7, '#7CC4A0');
  box(ctx, -6.5, -1.3, 13, 2.6, 1.3, '#F2FFF9');
  box(ctx, -1.3, -6.5, 2.6, 13, 1.3, '#F2FFF9');
  ctx.restore();
  // 硬币堆
  for (const y of [80, 73, 66]) {
    ellipse(ctx, 36, y, 15, 6, '#D9961F');
    ellipse(ctx, 36, y - 2.2, 15, 6, GOLD);
    ellipse(ctx, 36, y - 2.2, 10, 3.8, '#FFB93E');
  }
  ellipse(ctx, 74, 80, 13, 5, '#D9961F');
  ellipse(ctx, 74, 78, 13, 5, GOLD);
  ellipse(ctx, 74, 78, 8.5, 3.2, '#FFB93E');
  sparkle(ctx, 20, 26, 5, 'rgba(255,255,255,0.7)');
  circle(ctx, 90, 60, 2, 'rgba(255,255,255,0.7)');
}

function sceneCoffee(ctx: CanvasRenderer): void {
  ctx.beginPath();
  ctx.moveTo(38, 36);
  ctx.bezierCurveTo(30, 26, 46, 22, 38, 10);
  ctx.moveTo(52, 36);
  ctx.bezierCurveTo(44, 26, 60, 22, 52, 10);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(64, 56, 9, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = 4;
  ctx.stroke();
  box(ctx, 24, 42, 42, 32, 9, CREAM);
  ellipse(ctx, 45, 43, 19, 4.5, '#8B5A3C');
  ellipse(ctx, 45, 43, 13, 2.8, '#B97A50');
  ellipse(ctx, 45, 78, 27, 5, 'rgba(255,244,230,0.7)');
}

function planeBody(ctx: CanvasRenderer, x: number, y: number, scale: number, alpha: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  poly(ctx, [0, 0, -46, 22, -28, 26], 'rgba(255,255,255,0.95)');
  poly(ctx, [0, 0, -28, 26, -24, 40], alpha);
  poly(ctx, [0, 0, -28, 26, -30, 22], 'rgba(184,200,255,0.5)');
  ctx.restore();
}

function scenePlane(ctx: CanvasRenderer): void {
  box(ctx, 8, 70, 40, 12, 6, 'rgba(255,255,255,0.3)');
  box(ctx, 40, 82, 44, 10, 5, 'rgba(255,255,255,0.25)');
  box(ctx, 56, 12, 32, 10, 5, 'rgba(255,255,255,0.2)');
  ctx.beginPath();
  ctx.moveTo(10, 60);
  ctx.bezierCurveTo(24, 44, 30, 70, 44, 50);
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.setLineDash([]);
  planeBody(ctx, 84, 34, 1, 'rgba(255,255,255,0.5)');
}

function sceneMountain(ctx: CanvasRenderer): void {
  circle(ctx, 22, 26, 8, GOLD);
  poly(ctx, [4, 82, 38, 24, 70, 82], '#3C8574');
  poly(ctx, [32, 38, 38, 24, 44, 38, 41, 36, 38, 40, 35, 36], 'rgba(255,244,230,0.9)');
  poly(ctx, [40, 82, 72, 34, 102, 82], '#2E6B5E');
  poly(ctx, [64, 45, 72, 34, 80, 45, 76, 42, 72, 47, 68, 42], 'rgba(255,244,230,0.95)');
  ctx.beginPath();
  ctx.moveTo(56, 82);
  ctx.bezierCurveTo(62, 74, 54, 68, 68, 60);
  ctx.strokeStyle = 'rgba(244,234,216,0.9)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function sceneWindow(ctx: CanvasRenderer): void {
  box(ctx, 18, 12, 64, 58, 6, 'rgba(255,255,255,0.65)');
  box(ctx, 23, 17, 54, 48, 3, '#FFE6C2');
  circle(ctx, 64, 30, 7, '#FF9E5E');
  box(ctx, 20, 34, 60, 3, 0, 'rgba(255,255,255,0.65)');
  box(ctx, 48, 17, 3, 48, 0, 'rgba(255,255,255,0.65)');
  box(ctx, 12, 70, 76, 6, 3, 'rgba(255,255,255,0.8)');
  // 盆栽
  poly(ctx, [26, 70, 40, 70, 37, 82, 29, 82], '#C96F45');
  ellipse(ctx, 29, 62, 4.5, 9, '#4E8F5B', -0.5);
  ellipse(ctx, 37, 61, 4.5, 10, '#63A872', 0.45);
  ellipse(ctx, 33, 58, 4, 9, '#7BC08A', 0);
}

function sceneTea(ctx: CanvasRenderer): void {
  ctx.beginPath();
  ctx.moveTo(34, 32);
  ctx.bezierCurveTo(26, 22, 42, 18, 34, 6);
  ctx.moveTo(50, 32);
  ctx.bezierCurveTo(42, 22, 58, 18, 50, 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(20, 44);
  ctx.lineTo(68, 44);
  ctx.bezierCurveTo(68, 68, 20, 68, 20, 44);
  ctx.closePath();
  ctx.fillStyle = '#FFFBF4';
  ctx.fill();
  ellipse(ctx, 44, 45, 21, 5, '#D08A4A');
  ellipse(ctx, 44, 45, 12, 2.6, '#B56B30');
  ctx.beginPath();
  ctx.arc(68, 52, 8, -Math.PI / 2.4, Math.PI / 2.4);
  ctx.strokeStyle = '#FFFBF4';
  ctx.lineWidth = 3.6;
  ctx.stroke();
  ellipse(ctx, 44, 72, 28, 5.5, 'rgba(255,251,244,0.9)');
  ellipse(ctx, 86, 22, 5, 2.4, 'rgba(255,255,255,0.2)', -0.6);
}

function sceneFlag(ctx: CanvasRenderer): void {
  ellipse(ctx, 50, 104, 48, 28, '#2A7050');
  line(ctx, 50, 14, 50, 74, 'rgba(255,255,255,0.95)', 3);
  poly(ctx, [50, 14, 80, 22, 50, 32], GOLD);
  sparkle(ctx, 22, 30, 6, 'rgba(255,255,255,0.8)');
  sparkle(ctx, 82, 46, 4, 'rgba(255,255,255,0.5)');
  circle(ctx, 70, 14, 1.6, 'rgba(255,255,255,0.6)');
}

function sceneTarget(ctx: CanvasRenderer): void {
  circle(ctx, 46, 54, 27, 'rgba(255,255,255,0.2)');
  circle(ctx, 46, 54, 20, '#FF6B57');
  circle(ctx, 46, 54, 13, 'rgba(255,255,255,0.95)');
  circle(ctx, 46, 54, 6.5, GOLD);
  line(ctx, 92, 8, 50, 50, '#FFF4E6', 3);
  poly(ctx, [92, 8, 80, 10, 90, 20], GOLD);
  line(ctx, 50, 50, 46, 54, INK, 1.6);
  sparkle(ctx, 18, 24, 5, 'rgba(255,255,255,0.7)');
}

function sceneGalaxy(ctx: CanvasRenderer): void {
  const glow: CanvasGradient = ctx.createRadialGradient(80, 18, 4, 80, 18, 40);
  glow.addColorStop(0, 'rgba(185,168,255,0.4)');
  glow.addColorStop(1, 'rgba(185,168,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 100, 100);
  ellipse(ctx, 50, 52, 52, 13, 'rgba(139,123,255,0.24)', -0.5);
  ellipse(ctx, 50, 52, 44, 7, 'rgba(224,212,255,0.2)', -0.5);
  stars(ctx, [12, 12, 1.2, 26, 30, 0.8, 40, 14, 1.5, 62, 22, 0.9, 86, 34, 1.1, 18, 60, 1, 36, 78, 1.3, 66, 70, 0.9,
    84, 84, 1.2, 74, 48, 0.7, 52, 40, 0.8], 'rgba(255,255,255,0.9)');
  sparkle(ctx, 30, 48, 5, '#FFFFFF');
  sparkle(ctx, 70, 30, 4, '#E6D9FF');
}

function sceneMeteor(ctx: CanvasRenderer): void {
  stars(ctx, [14, 20, 1.2, 34, 8, 0.9, 54, 30, 1.4, 76, 14, 1, 90, 40, 1.1, 20, 56, 0.9, 44, 70, 1.2, 68, 84, 1, 86, 66, 0.8],
    'rgba(255,255,255,0.9)');
  const tail1: CanvasGradient = ctx.createLinearGradient(88, 8, 46, 50);
  tail1.addColorStop(0, 'rgba(255,255,255,0.95)');
  tail1.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.beginPath();
  ctx.moveTo(88, 8);
  ctx.lineTo(46, 50);
  ctx.strokeStyle = tail1;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.stroke();
  circle(ctx, 88, 8, 2.6, '#FFFFFF');
  const tail2: CanvasGradient = ctx.createLinearGradient(64, 22, 34, 52);
  tail2.addColorStop(0, 'rgba(255,255,255,0.8)');
  tail2.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.beginPath();
  ctx.moveTo(64, 22);
  ctx.lineTo(34, 52);
  ctx.strokeStyle = tail2;
  ctx.lineWidth = 2;
  ctx.stroke();
  sparkle(ctx, 26, 30, 5, 'rgba(255,255,255,0.8)');
}

/** 杂志刊：细横线纹理，靠 CoverPainter 铺满整张封面。 */
function scenePaper(ctx: CanvasRenderer, w: number, h: number): void {
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  const step: number = Math.max(5, h / 46);
  for (let y: number = 0; y < h; y += step) {
    ctx.fillRect(0, y, w, 1);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x: number = step * 0.5; x < w; x += step) {
    ctx.fillRect(x, 0, 1, h);
  }
}

// ------------------------------------------------------------------ 对外

export class CoverPainter {
  private static drawScene(ctx: CanvasRenderer, scene: string, x: number, y: number, size: number): void {
    ctx.save();
    ctx.translate(x, y);
    const u: number = size / 100;
    ctx.scale(u, u);
    let fn: SceneFn | null = null;
    if (scene === 'desk') {
      fn = sceneDesk;
    } else if (scene === 'books') {
      fn = sceneBooks;
    } else if (scene === 'heart') {
      fn = sceneHeart;
    } else if (scene === 'letter') {
      fn = sceneLetter;
    } else if (scene === 'cake') {
      fn = sceneCake;
    } else if (scene === 'gift') {
      fn = sceneGift;
    } else if (scene === 'lantern') {
      fn = sceneLantern;
    } else if (scene === 'moon') {
      fn = sceneMoon;
    } else if (scene === 'payday') {
      fn = scenePayday;
    } else if (scene === 'coffee') {
      fn = sceneCoffee;
    } else if (scene === 'plane') {
      fn = scenePlane;
    } else if (scene === 'mountain') {
      fn = sceneMountain;
    } else if (scene === 'window') {
      fn = sceneWindow;
    } else if (scene === 'tea') {
      fn = sceneTea;
    } else if (scene === 'flag') {
      fn = sceneFlag;
    } else if (scene === 'target') {
      fn = sceneTarget;
    } else if (scene === 'galaxy') {
      fn = sceneGalaxy;
    } else if (scene === 'meteor') {
      fn = sceneMeteor;
    }
    if (fn) {
      fn(ctx);
    }
    ctx.restore();
  }

  private static drawDeco(ctx: CanvasRenderer, deco: DecoSpec, w: number, h: number, min: number): void {
    if (deco.kind === 'blob') {
      circle(ctx, deco.x / 100 * w, deco.y / 100 * h, deco.size * min / 2, deco.color);
    } else if (deco.kind === 'dot') {
      circle(ctx, deco.x / 100 * w, deco.y / 100 * h, Math.max(1.2, deco.size * min / 2), deco.color);
    } else if (deco.kind === 'ring') {
      ctx.beginPath();
      ctx.arc(deco.x / 100 * w, deco.y / 100 * h, deco.size * min / 2, 0, TAU);
      ctx.strokeStyle = deco.color;
      ctx.lineWidth = Math.max(1.5, min * 0.018);
      ctx.stroke();
    } else if (deco.kind === 'stripe') {
      const period: number = min * 0.2;
      const half: number = (w + h) / 2;
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = deco.color;
      for (let x: number = -half; x < half; x += period) {
        ctx.fillRect(x, -half, period / 2, half * 2);
      }
      ctx.restore();
    }
  }

  /**
   * 画一张封面，铺满整个画布（相当于 objectFit: Cover 的拉伸，但因为是矢量所以不糊）。
   */
  static draw(ctx: CanvasRenderer, w: number, h: number, coverId: string, options: CoverDrawOptions): void {
    if (w <= 0 || h <= 0) {
      return;
    }
    const spec: CoverSpec = coverById(coverId);
    const min: number = Math.min(w, h);
    ctx.clearRect(0, 0, w, h);
    const c0: string = options.muted ? COVER_MUTED_TOP : spec.colors[0];
    const c1: string = options.muted ? COVER_MUTED_BOTTOM : spec.colors[1];
    const bg: CanvasGradient = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, c0);
    bg.addColorStop(1, c1);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    if (options.muted) {
      // 灰阶封面只留一个淡白圆斑，保持层次但不再抢眼
      circle(ctx, w * 0.8, h * 0.26, min * 0.14, 'rgba(255,255,255,0.2)');
      return;
    }
    for (const deco of spec.deco) {
      CoverPainter.drawDeco(ctx, deco, w, h, min);
    }
    if (spec.scene === 'paper') {
      scenePaper(ctx, w, h);
    } else if (spec.scene !== '') {
      // 插画贴右下角，略出血；高图挪到右上，把中部留给大数字
      const size: number = options.tall ? Math.min(w * 0.74, h * 0.56) : min * 1.04;
      const x: number = options.tall ? w * 0.24 : w - size * 0.88;
      const y: number = options.tall ? h * 0.06 : h - size * 0.93;
      CoverPainter.drawScene(ctx, spec.scene, x, y, size);
    }
    if (spec.kind === 'base' && spec.emoji !== '') {
      // 右下角出水的大号淡 emoji。小卡片上占满，大封面（详情页 / 海报）按比例收小，免得抢数字
      let ratio: number = min >= 480 ? 0.4 : 0.74;
      if (options.tall) {
        ratio = 0.3;
      }
      const emojiSize: number = min * ratio;
      ctx.save();
      ctx.globalAlpha = options.tall ? 0.2 : 0.24;
      ctx.fillStyle = COVER_INK_LIGHT;
      ctx.font = `${Math.round(emojiSize * (options.fontScale ?? 1))}px sans-serif`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(spec.emoji, w + emojiSize * 0.06, h + emojiSize * 0.1);
      ctx.restore();
    }
    if (options.legible && spec.fg === 'light') {
      const topShade: CanvasGradient = ctx.createLinearGradient(0, 0, 0, h * 0.36);
      topShade.addColorStop(0, 'rgba(0,0,0,0.22)');
      topShade.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topShade;
      ctx.fillRect(0, 0, w, h * 0.36);

      const shade: CanvasGradient = ctx.createLinearGradient(0, h * 0.3, 0, h);
      shade.addColorStop(0, 'rgba(0,0,0,0)');
      shade.addColorStop(1, 'rgba(0,0,0,0.28)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, h * 0.3, w, h * 0.7);
    }
  }

  /**
   * 画桌面卡片的皮肤底。「跟随封面」直接画事件封面，其余是纯色 / 渐变。
   */
  static drawSkin(ctx: CanvasRenderer, w: number, h: number, skin: CardSkin, eventCoverId: string): void {
    if (w <= 0 || h <= 0) {
      return;
    }
    if (skin.kind === 'cover') {
      CoverPainter.draw(ctx, w, h, skin.coverId !== '' ? skin.coverId : eventCoverId, { muted: false, tall: false, legible: true });
      return;
    }
    ctx.clearRect(0, 0, w, h);
    const bg: CanvasGradient = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, skin.colors[0]);
    bg.addColorStop(1, skin.colors[1]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    if (skin.kind === 'solid') {
      circle(ctx, w * 0.84, h * 0.2, Math.min(w, h) * 0.16, skin.fg === 'light' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)');
    }
  }
}
