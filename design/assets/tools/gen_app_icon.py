#!/usr/bin/env python3
"""生成「时光倒数」应用图标（时光 MOMENT 系列）。

构图 = 暖橙渐变底 + 白色圆角相框 + 相框内的沙漏（产品符号）
       + 右下角圆角相框角标（系列符号，全系列统一位于图标右下 1/4）。

输出（均为 1024×1024）：
  AppScope/.../background.png   分层图标背景层（满幅，不带圆角、不带 alpha 以外的内容）
  AppScope/.../foreground.png   分层图标前景层（透明底，内容居中，占画布约 62%）
  entry/.../startIcon.png       启动窗图标（两层合成 + 自带圆角，启动窗不套系统遮罩）
  release/logo_1024.png         应用市场 1024 品牌图（与 startIcon 同图）

用法（在仓库任意位置执行）：
  python3 design/assets/tools/gen_app_icon.py
改图只需改下方 GEOMETRY 数值后重跑，entry 与 AppScope 两份会同时更新。
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[3]
OUTS = {
    "bg": ROOT / "AppScope/resources/base/media/background.png",
    "fg": ROOT / "AppScope/resources/base/media/foreground.png",
    "start": ROOT / "entry/src/main/resources/base/media/startIcon.png",
    "logo": ROOT / "release/logo_1024.png",
}

SIZE = 1024          # 输出边长
SS = 4               # 超采样倍数（抗锯齿）
W = SIZE * SS        # 绘制画布边长

# ---- 颜色（取自设计规范「时光」品牌语言） ----
ORANGE_LIGHT = (255, 179, 138, 255)   # #FFB38A
ORANGE = (255, 122, 69, 255)          # #FF7A45
ORANGE_DEEP = (224, 90, 43, 255)      # #E05A2B
ORANGE_STRONG = (232, 96, 42, 255)    # #E8602A
CREAM = (255, 244, 230, 255)          # #FFF4E6
SAND = (255, 230, 199, 255)           # #FFE6C7
WHITE = (255, 255, 255, 255)


def s(v: float) -> int:
    """设计坐标（1024 画布）→ 超采样画布坐标。"""
    return round(v * SS)


def lerp(a: int, b: int, t: float) -> int:
    return round(a + (b - a) * t)


def mix(c1, c2, t: float):
    t = max(0.0, min(1.0, t))
    return tuple(lerp(c1[i], c2[i], t) for i in range(4))


def linear_gradient(size: int, c0, c1, c2, stops=(0.0, 0.6, 1.0), angle_deg=135.0) -> Image.Image:
    """按 CSS linear-gradient 语义逐像素生成渐变（angle 135deg = 左上 → 右下）。"""
    rad = math.radians(angle_deg)
    # CSS 角度：0deg 指向上，顺时针增加；投影方向取其反方向
    dx, dy = math.sin(rad), -math.cos(rad)
    img = Image.new("RGBA", (size, size))
    px = img.load()
    half = (size - 1) / 2
    denom = abs(dx) * half + abs(dy) * half or 1.0
    for y in range(size):
        for x in range(size):
            t = ((x - half) * dx + (y - half) * dy + denom) / (2 * denom)
            if t <= stops[1]:
                c = mix(c0, c1, t / stops[1])
            else:
                c = mix(c1, c2, (t - stops[1]) / (1 - stops[1]))
            px[x, y] = c
    return img


def soft_circle(size: int, center, radius: float, color, peak_alpha: int) -> Image.Image:
    """柔和的径向高光圆：边缘线性淡出，先在低分辨率逐像素算 alpha 再放大。"""
    n = 128
    small = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    px = small.load()
    cx, cy, r = center[0] * n, center[1] * n, radius * n
    for y in range(n):
        for x in range(n):
            d = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            a = max(0.0, min(1.0, 1.0 - d / r))
            if a > 0:
                px[x, y] = (color[0], color[1], color[2], round(peak_alpha * a))
    return small.resize((size, size), Image.LANCZOS)


def quad(p0, p1, p2, n=24):
    """二次贝塞尔采样点。"""
    pts = []
    for i in range(n + 1):
        t = i / n
        x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0]
        y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1]
        pts.append((s(x), s(y)))
    return pts


def hourglass_mask() -> Image.Image:
    """沙漏轮廓：上下横梁 + 两个微弧的斗。"""
    m = Image.new("L", (W, W), 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle([s(334), s(276), s(566), s(308)], radius=s(13), fill=255)
    d.rounded_rectangle([s(334), s(592), s(566), s(624)], radius=s(13), fill=255)
    # 上斗：左壁从 (356,316) 内收到底尖 (450,456)，右壁对称
    top = [(s(356), s(316))]
    top += quad((356, 316), (384, 418), (450, 456))
    top += quad((450, 456), (516, 418), (544, 316))
    d.polygon(top, fill=255)
    # 下斗：从颈口 (450,464) 向外扩到 (356,584)/(544,584)
    bot = [(s(450), s(464))]
    bot += quad((450, 464), (412, 500), (356, 584))
    bot += quad((356, 584), (450, 590), (544, 584))
    bot += quad((544, 584), (488, 500), (450, 464))
    d.polygon(bot, fill=255)
    return m


def build_foreground() -> Image.Image:
    fg = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(fg)
    # 1) 白色圆角相框（主体）
    d.rounded_rectangle([s(200), s(200), s(700), s(700)], radius=s(118), fill=WHITE)
    # 2) 相框内沙漏：竖向渐变填充
    hg = linear_gradient(W, ORANGE_STRONG, ORANGE, ORANGE_LIGHT, angle_deg=180.0)
    fg.paste(hg, (0, 0), hourglass_mask())
    # 3) 下斗里的沙（奶油色小三角）
    d.polygon([(s(450), s(508)), (s(418), s(576)), (s(482), s(576))], fill=SAND)
    # 4) 系列角标：右下 1/4 的圆角相框
    d.rounded_rectangle([s(602), s(602), s(832), s(832)], radius=s(66), fill=WHITE)
    inner = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    idraw = ImageDraw.Draw(inner)
    idraw.rounded_rectangle([s(644), s(644), s(790), s(790)], radius=s(38), fill=ORANGE)
    idraw.ellipse([s(728), s(672), s(768), s(712)], fill=CREAM)          # 太阳
    idraw.polygon([(s(640), s(782)), (s(712), s(708)), (s(760), s(752)),  # 远山
                   (s(796), s(724)), (s(796), s(794)), (s(640), s(794))], fill=CREAM)
    clip = Image.new("L", (W, W), 0)
    ImageDraw.Draw(clip).rounded_rectangle([s(644), s(644), s(790), s(790)], radius=s(38), fill=255)
    fg.paste(inner, (0, 0), clip)
    return fg


def build_background() -> Image.Image:
    bg = linear_gradient(W, ORANGE_LIGHT, ORANGE, ORANGE_DEEP, angle_deg=135.0)
    glow = soft_circle(W, (0.80, 0.15), 0.34, (255, 217, 168), 170)
    bg.alpha_composite(glow)
    return bg


def rounded_mask(size: int, radius_ratio: float) -> Image.Image:
    m = Image.new("L", (size, size), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size - 1, size - 1], radius=round(size * radius_ratio), fill=255)
    return m


def main() -> int:
    bg_big = build_background()
    fg_big = build_foreground()
    bg = bg_big.resize((SIZE, SIZE), Image.LANCZOS)
    fg = fg_big.resize((SIZE, SIZE), Image.LANCZOS)

    # 分层图标：背景层满幅不透明；前景层只保留 alpha 内容
    OUTS["bg"].parent.mkdir(parents=True, exist_ok=True)
    OUTS["fg"].parent.mkdir(parents=True, exist_ok=True)
    OUTS["start"].parent.mkdir(parents=True, exist_ok=True)
    OUTS["logo"].parent.mkdir(parents=True, exist_ok=True)
    bg.convert("RGB").save(OUTS["bg"])
    fg.save(OUTS["fg"])

    composed = Image.alpha_composite(bg, fg)
    # 启动窗 / 商店品牌图自带圆角（系统不会对它们再套遮罩）
    icon = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    icon.paste(composed, (0, 0), rounded_mask(SIZE, 0.2225))
    icon.save(OUTS["start"])
    icon.save(OUTS["logo"])

    # entry 模块自己的分层图标副本：module.json5 的 $media:layered_image 解析到这里，必须同步
    entry_media = OUTS["start"].parent
    bg.convert("RGB").save(entry_media / "background.png")
    fg.save(entry_media / "foreground.png")
    (entry_media / "layered_image.json").write_text(
        '{\n  "layered-image": {\n    "background": "$media:background",\n'
        '    "foreground": "$media:foreground"\n  }\n}\n', encoding="utf-8")

    for name, p in OUTS.items():
        print(f"{name:6s} {p.relative_to(ROOT)}  {p.stat().st_size} bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
