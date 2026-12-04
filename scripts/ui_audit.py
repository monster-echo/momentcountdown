#!/usr/bin/env python3
"""界面越界 / 裁切 / 触控区检查（基于 uitest dumpLayout）。

用法:
  EMU=127.0.0.1:5557 DENSITY=3 python3 scripts/ui_audit.py          # 检查当前页
  EMU=... DENSITY=3 python3 scripts/ui_audit.py --min-touch 44      # 自定义最小触控 vp

检查项:
  1. 节点四边超出屏幕（越界）
  2. 文字节点超出父容器（被裁切）
  3. 可点击节点小于 min-touch vp（触控区不足）
  4. 同层可点击节点的矩形重叠超过 30%（疑似互相压住）
"""
import json, os, subprocess, sys

HDC = "/Applications/DevEco-Studio.app/Contents/sdk/default/openharmony/toolchains/hdc"
T = os.environ.get("EMU", "")
DENSITY = float(os.environ.get("DENSITY", "3"))
if not T:
    sys.exit("请用 EMU=<hdc 目标> 指定模拟器，DENSITY=<密度>")

OUT = "/tmp/ui-audit/" + T.replace(":", "_")
os.makedirs(OUT, exist_ok=True)
MIN_TOUCH = 44.0
for i, a in enumerate(sys.argv):
    if a == "--min-touch" and i + 1 < len(sys.argv):
        MIN_TOUCH = float(sys.argv[i + 1])


def sh(cmd):
    return subprocess.run([HDC, "-t", T, "shell", cmd], capture_output=True, text=True).stdout


def layout():
    local = f"{OUT}/l.json"
    for _ in range(4):
        sh("uitest dumpLayout -p /data/local/tmp/l.json")
        try:
            subprocess.run([HDC, "-t", T, "file", "recv", "/data/local/tmp/l.json", local],
                           capture_output=True, text=True, timeout=30)
            with open(local, encoding="utf-8") as f:
                return json.load(f)
        except (OSError, ValueError):
            continue
    sys.exit("读不到 layout")


def bounds(node):
    b = node.get("attributes", {}).get("bounds", "")
    if not b:
        return None
    nums = [int(v) for v in b.replace("[", " ").replace("]", " ").replace(",", " ").split() if v.strip()]
    if len(nums) != 4:
        return None
    return nums


def area(r):
    return max(0, r[2] - r[0]) * max(0, r[3] - r[1])


def overlap(a, b):
    w = min(a[2], b[2]) - max(a[0], b[0])
    h = min(a[3], b[3]) - max(a[1], b[1])
    return max(0, w) * max(0, h)


root = layout()
screen = bounds(root) or [0, 0, 1080, 2400]
issues = []


def walk(node, parent, depth=0):
    r = bounds(node)
    if not r:
        for c in node.get("children", []):
            walk(c, parent, depth + 1)
        return
    text = node.get("attributes", {}).get("text", "")
    clickable = node.get("attributes", {}).get("clickable", "") == "true"
    if r[0] < screen[0] - 2 or r[1] < screen[1] - 2 or r[2] > screen[2] + 2 or r[3] > screen[3] + 2:
        issues.append(("越界", text or node.get("attributes", {}).get("type", ""), r))
    if parent and text:
        if r[0] < parent[0] - 2 or r[1] < parent[1] - 2 or r[2] > parent[2] + 2 or r[3] > parent[3] + 2:
            issues.append(("文字超出父级", text, r, parent))
    if clickable:
        w, h = (r[2] - r[0]) / DENSITY, (r[3] - r[1]) / DENSITY
        if w < MIN_TOUCH - 0.5 or h < MIN_TOUCH - 0.5:
            issues.append(("触控区不足", text or node.get("attributes", {}).get("type", ""),
                           r, f"{w:.0f}x{h:.0f}vp"))
    for c in node.get("children", []):
        walk(c, r, depth + 1)


walk(root, None)

# 同层重叠单独再扫一遍（简单版）
def scan_overlap(node):
    kids = [k for k in node.get("children", []) if bounds(k)]
    clickables = [k for k in kids if k.get("attributes", {}).get("clickable", "") == "true"]
    for i in range(len(clickables)):
        for j in range(i + 1, len(clickables)):
            a, b = bounds(clickables[i]), bounds(clickables[j])
            ov = overlap(a, b)
            if ov > 0.3 * min(area(a), area(b)):
                issues.append(("可点击重叠", clickables[i].get("attributes", {}).get("text", "") + " / " +
                               clickables[j].get("attributes", {}).get("text", ""), a, b))
    for k in kids:
        scan_overlap(k)


scan_overlap(root)

print(f"screen: {screen[2]-screen[0]}x{screen[3]-screen[1]}px @{DENSITY}x, issues: {len(issues)}")
for item in issues[:80]:
    print(" -", *item)

if not issues:
    print("✅ 未发现越界 / 裁切 / 小触控 / 重叠")
