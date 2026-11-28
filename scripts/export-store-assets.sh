#!/bin/bash
# 按应用市场要求导出商店截图（等比缩放，不裁切）。
#
# 输入：store-screenshots/phone/*.jpeg 与 store-screenshots/tablet/*.jpeg
# 输出：store-screenshots/export/{phone,tablet}/<原名>.jpg
# 规则：手机统一宽 1080、平板统一宽 1440；高度随比例；边长需在 320–3840 之间。
set -euo pipefail

PROJ="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJ"

GROUP_WIDTH=(phone:1080 tablet:1440)
FAIL=0

for entry in "${GROUP_WIDTH[@]}"; do
  group="${entry%%:*}"
  width="${entry##*:}"
  src="store-screenshots/$group"
  out="store-screenshots/export/$group"
  mkdir -p "$out"
  count=0
  for f in "$src"/*.jpeg "$src"/*.jpg; do
    [ -e "$f" ] || continue
    h=$(sips -g pixelHeight "$f" | tail -1 | tr -dc '0-9')
    w=$(sips -g pixelWidth "$f" | tail -1 | tr -dc '0-9')
    if [ "$w" -lt 320 ] || [ "$h" -lt 320 ] || [ "$w" -gt 3840 ] || [ "$h" -gt 3840 ]; then
      echo "跳过（超出 320–3840）：$f ${w}x${h}" >&2
      FAIL=1
      continue
    fi
    name="$(basename "${f%.*}").jpg"
    sips --resampleWidth "$width" "$f" --out "$out/$name" >/dev/null
    echo "✓ $out/$name  ${w}x${h} → ${width}x$(( h * width / w ))"
    count=$((count + 1))
  done
  echo "$group: $count 张"
done

[ "$FAIL" -eq 0 ] || exit 1
