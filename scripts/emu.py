#!/usr/bin/env python3
"""模拟器 / 真机走查小工具（时光倒数）。

必须用环境变量 EMU 指定目标，不设默认值——这台机器上多台模拟器常被不同会话同时占用，
宁可报错也不要误点到别人的模拟器上。

用法:
  EMU=127.0.0.1:5557 python3 scripts/emu.py shot home            # 截图到 /tmp/moment-emu/<name>.jpeg
  EMU=... python3 scripts/emu.py dump [关键词]                     # 打印界面上的文字与 bounds（物理 px）
  EMU=... python3 scripts/emu.py tap "同意并继续"                  # 按文字定位并点击
  EMU=... python3 scripts/emu.py wait "时光倒数" 5                  # 等文字出现（秒）
  EMU=... python3 scripts/emu.py click 640 1200                   # 按物理像素点击
  EMU=... python3 scripts/emu.py swipe up                         # 上滑（up/down/left/right）
  EMU=... python3 scripts/emu.py start | stop                     # 启动 / 强停本应用
  EMU=... python3 scripts/emu.py install <hap>                    # 装包（先强停）
  EMU=... python3 scripts/emu.py clear                            # 清应用数据（回到首启）
  EMU=... python3 scripts/emu.py log [标签] [行数]                 # hilog -x | grep 标签
"""
import json, os, subprocess, sys, time

HDC = "/Applications/DevEco-Studio.app/Contents/sdk/default/openharmony/toolchains/hdc"
T = os.environ.get("EMU", "")
if not T:
    sys.exit("请用 EMU=<hdc 目标> 指定模拟器 / 真机，例如 EMU=127.0.0.1:5557")
BUNDLE = "tech.zhongbei.momentcountdown"
ABILITY = "EntryAbility"
OUT = "/tmp/moment-emu/" + T.replace(":", "_")
os.makedirs(OUT, exist_ok=True)


def sh(cmd, timeout=60):
    return subprocess.run([HDC, "-t", T, "shell", cmd], capture_output=True, text=True, timeout=timeout).stdout


def shot(name):
    sh(f"snapshot_display -f /data/local/tmp/{name}.jpeg")
    subprocess.run([HDC, "-t", T, "file", "recv", f"/data/local/tmp/{name}.jpeg", f"{OUT}/{name}.jpeg"],
                   capture_output=True, text=True)
    print(f"{OUT}/{name}.jpeg")


def layout():
    local = f"{OUT}/l.json"
    last = None
    for _ in range(4):
        sh("uitest dumpLayout -p /data/local/tmp/l.json")
        if os.path.exists(local):
            os.remove(local)
        subprocess.run([HDC, "-t", T, "file", "recv", "/data/local/tmp/l.json", local],
                       capture_output=True, text=True)
        try:
            with open(local, encoding="utf-8") as f:
                return json.load(f)
        except (OSError, ValueError) as e:
            last = e
            time.sleep(0.4)
    raise SystemExit(f"dumpLayout 读不到有效布局: {last}")


def nodes():
    out = []

    def walk(n, depth=0):
        a = n.get("attributes", {})
        out.append((a.get("text", ""), a.get("bounds", ""), a.get("type", ""), a.get("clickable", ""), depth))
        for c in n.get("children", []):
            walk(c, depth + 1)

    walk(layout())
    return out


def parse_bounds(b):
    x1, y1, x2, y2 = [int(v) for v in b.replace("[", "").replace("]", ",").split(",") if v.strip()]
    return x1, y1, x2, y2


def screen_size():
    # snapshot_display 的输出里带宽高；这里用 dump 根节点兜底
    root = layout()
    x1, y1, x2, y2 = parse_bounds(root.get("attributes", {}).get("bounds", "[0,0,1280,2832]"))
    return x2 - x1, y2 - y1


def tap_text(text, exact=False, index=0):
    hits = [n for n in nodes() if ((n[0] == text) if exact else (text in n[0]))]
    if not hits:
        print(f"未找到文字: {text!r}")
        return False
    t, b, ty, clk, depth = hits[min(index, len(hits) - 1)]
    x1, y1, x2, y2 = parse_bounds(b)
    x, y = (x1 + x2) // 2, (y1 + y2) // 2
    sh(f"uitest uiInput click {x} {y}")
    print(f"tapped {t!r} at {x},{y}")
    return True


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    cmd = sys.argv[1]
    if cmd == "shot":
        shot(sys.argv[2] if len(sys.argv) > 2 else "shot")
    elif cmd == "dump":
        kw = sys.argv[2] if len(sys.argv) > 2 else None
        for text, bounds, ty, clk, depth in nodes():
            if not text:
                continue
            if kw and kw not in text:
                continue
            print(f"{'  ' * min(depth, 8)}{text!r} {bounds} {ty} clickable={clk}")
    elif cmd == "tap":
        exact = "--exact" in sys.argv
        args = [a for a in sys.argv[2:] if a != "--exact"]
        if not tap_text(args[0], exact):
            sys.exit(1)
    elif cmd == "wait":
        text = sys.argv[2]
        seconds = float(sys.argv[3]) if len(sys.argv) > 3 else 5.0
        deadline = time.time() + seconds
        while time.time() < deadline:
            if any(text in n[0] for n in nodes()):
                print(f"找到 {text!r}")
                return
            time.sleep(0.3)
        sys.exit(f"等待超时: {text!r}")
    elif cmd == "click":
        sh(f"uitest uiInput click {sys.argv[2]} {sys.argv[3]}")
        print(f"clicked {sys.argv[2]},{sys.argv[3]}")
    elif cmd == "swipe":
        direction = sys.argv[2] if len(sys.argv) > 2 else "up"
        w, h = screen_size()
        cx, cy = w // 2, h // 2
        vectors = {
            "up": (cx, int(h * 0.75), cx, int(h * 0.3)),
            "down": (cx, int(h * 0.3), cx, int(h * 0.75)),
            "left": (int(w * 0.8), cy, int(w * 0.2), cy),
            "right": (int(w * 0.2), cy, int(w * 0.8), cy),
        }
        x1, y1, x2, y2 = vectors[direction]
        sh(f"uitest uiInput swipe {x1} {y1} {x2} {y2} 300")
        print(f"swiped {direction}")
    elif cmd == "start":
        print(sh(f"aa start -a {ABILITY} -b {BUNDLE}").strip())
    elif cmd == "stop":
        print(sh(f"aa force-stop {BUNDLE}").strip())
    elif cmd == "install":
        sh(f"aa force-stop {BUNDLE}")
        r = subprocess.run([HDC, "-t", T, "install", "-r", sys.argv[2]], capture_output=True, text=True)
        print(r.stdout.strip() or r.stderr.strip())
    elif cmd == "clear":
        sh(f"bm uninstall -n {BUNDLE} -k")
        print("已清应用数据（保留包）")
    elif cmd == "log":
        tag = sys.argv[2] if len(sys.argv) > 2 else "Moment"
        lines = sys.argv[3] if len(sys.argv) > 3 else "200"
        out = subprocess.run([HDC, "-t", T, "shell", f"hilog -x | grep {tag} | tail -{lines}"],
                             capture_output=True, text=True, timeout=30).stdout
        print(out)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
