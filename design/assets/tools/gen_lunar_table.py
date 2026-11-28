#!/usr/bin/env python3
"""生成并校验「时光倒数」内置农历历表（1900–2100），输出到 entry/src/main/ets/model/LunarCalendar.ets 的 LUNAR_INFO。

数据来源与校验策略：
  1. 主数据：lunar-python（香港天文台《公历与农历对照表》）逐日走一遍农历 1900–2100 年，统计每月天数与闰月。
  2. 交叉校验：sxtwl（寿星天文历，天文历算）逐日对比；2026-11 生成时 73412 天仅 2057-09-28 一天不同
     （朔时刻落在午夜前后几秒，历法界公认的边界日），以天文台口径为准。
  3. 再把生成的 ArkTS 模块放到 node 里跑一遍，与 lunar-python 逐日比对，必须 0 mismatch。

用法（只依赖临时 venv，不污染工程）：
  python3 -m venv /tmp/mc-venv && /tmp/mc-venv/bin/pip install lunar-python sxtwl
  /tmp/mc-venv/bin/python design/assets/tools/gen_lunar_table.py            # 生成并校验
  /tmp/mc-venv/bin/python design/assets/tools/gen_lunar_table.py --check     # 只做第 3 步校验

压缩格式（每个农历年一个 16 位整数）：
  低 13 位 = 大月位图（第 i 位为 1 → 第 i 月 30 天；i=0..11 正月..腊月，i=12 固定代表闰月）
  第 13–16 位 = 闰哪个月（0 = 无闰月）
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
MODULE = ROOT / "entry/src/main/ets/model/LunarCalendar.ets"
NODE = Path("/Applications/DevEco-Studio.app/Contents/tools/node/bin/node")


def build_table():
    from lunar_python import Solar

    counts: dict[tuple[int, int, bool], int] = {}
    day = Solar.fromYmd(1900, 1, 31)  # 农历 1900 年正月初一
    while day.getLunar().getYear() <= 2100:
        lunar = day.getLunar()
        key = (lunar.getYear(), abs(lunar.getMonth()), lunar.getMonth() < 0)
        counts[key] = counts.get(key, 0) + 1
        day = day.next(1)

    table = []
    for year in range(1900, 2101):
        leap = next((m for m in range(1, 13) if (year, m, True) in counts), 0)
        days = [counts[(year, m, False)] for m in range(1, 13)]
        days.append(counts[(year, leap, True)] if leap else 0)
        assert all(v in (0, 29, 30) for v in days), (year, days)
        table.append((leap, days))

    packed = []
    for leap, days in table:
        bits = 0
        for i, v in enumerate(days):
            if v == 30:
                bits |= 1 << i
        packed.append((leap << 13) | bits)
    return packed


def cross_check_with_sxtwl() -> int:
    """返回与天文历算不一致的天数（预期 0 或 1，2057-09-28 边界日）。"""
    import sxtwl
    from lunar_python import Solar

    d = sxtwl.fromSolar(1900, 1, 31)
    mismatches = 0
    while d.getLunarYear() <= 2100:
        lunar = Solar.fromYmd(d.getSolarYear(), d.getSolarMonth(), d.getSolarDay()).getLunar()
        lp = (lunar.getYear(), abs(lunar.getMonth()), lunar.getDay(), lunar.getMonth() < 0)
        sx = (d.getLunarYear(), d.getLunarMonth(), d.getLunarDay(), bool(d.isLunarLeap()))
        mismatches += lp != sx
        d = d.after(1)
    return mismatches


def verify_arkts_module() -> int:
    """把 ArkTS 模块当 TS 跑（node 24 自带类型擦除），逐日与 lunar-python 比对。"""
    from lunar_python import Solar

    work = Path(tempfile.mkdtemp(prefix="mc-lunar-"))
    (work / "LunarCalendar.ts").write_text(MODULE.read_text(encoding="utf-8"), encoding="utf-8")
    (work / "dump.ts").write_text(
        "import { toDayNumber, solarToLunar } from './LunarCalendar.ts';\n"
        "const out: string[] = [];\n"
        "for (let dn = toDayNumber({year:1900,month:1,day:1}); dn <= toDayNumber({year:2101,month:3,day:1}); dn++) {\n"
        "  const t = new Date(dn * 86400000);\n"
        "  const s = { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() };\n"
        "  const l = solarToLunar(s);\n"
        "  out.push(`${s.year}-${s.month}-${s.day} ${l ? l.year : 0} ${l ? l.month : 0} ${l ? l.day : 0} ${l && l.isLeap ? 1 : 0}`);\n"
        "}\n"
        "console.log(out.join('\\n'));\n", encoding="utf-8")
    result = subprocess.run([str(NODE), str(work / "dump.ts")], capture_output=True, text=True, check=True)
    bad = total = 0
    for line in result.stdout.splitlines():
        parts = line.split()
        ly, lm, ld, lp = map(int, parts[1:5])
        if ly == 0:
            continue
        y, m, d = map(int, parts[0].split("-"))
        lunar = Solar.fromYmd(y, m, d).getLunar()
        expect = (lunar.getYear(), abs(lunar.getMonth()), lunar.getDay(), 1 if lunar.getMonth() < 0 else 0)
        total += 1
        bad += expect != (ly, lm, ld, lp)
    print(f"ArkTS 模块 vs 香港天文台数据：{total} 天，mismatch {bad}")
    return bad


def main() -> int:
    check_only = "--check" in sys.argv
    if not check_only:
        packed = build_table()
        lines = []
        for i in range(0, len(packed), 10):
            body = ", ".join(f"0x{v:04X}" for v in packed[i:i + 10])
            last = i + 10 >= len(packed)
            years = f"{1900 + i}-{min(1900 + i + 9, 2100)}"
            lines.append(f"  {body}{'' if last else ','} // {years}")
        new_block = "const LUNAR_INFO: number[] = [\n" + "\n".join(lines) + "\n];"
        text = MODULE.read_text(encoding="utf-8")
        text, count = re.subn(r"const LUNAR_INFO: number\[\] = \[.*?\n\];", new_block, text, count=1, flags=re.S)
        assert count == 1, "没有在 LunarCalendar.ets 里找到 LUNAR_INFO 数组"
        MODULE.write_text(text, encoding="utf-8")
        print(f"已写入 {MODULE.relative_to(ROOT)}（{len(packed)} 年）")
        diff = cross_check_with_sxtwl()
        print(f"与天文历算 sxtwl 逐日比对：不一致 {diff} 天（预期 ≤ 1，2057-09-28 边界日）")
    bad = verify_arkts_module()
    if bad:
        print("❌ 校验失败")
        return 1
    print("✅ 农历历表校验通过")
    return 0


if __name__ == "__main__":
    sys.exit(main())
