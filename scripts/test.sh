#!/bin/bash
# 跑本地单元测试（纯逻辑：日期、农历、重复规则、排序），不需要模拟器。
#
# 用法: scripts/test.sh
# 结果: entry/.test/default/intermediates/test/coverage_data/test_result.txt
set -uo pipefail

PROJ="$(cd "$(dirname "$0")/.." && pwd)"

export DEVECO_SDK_HOME="${DEVECO_SDK_HOME:-/Applications/DevEco-Studio.app/Contents/sdk}"
export DEVECO_HOME="${DEVECO_HOME:-/Applications/DevEco-Studio.app/Contents}"
export PATH="$DEVECO_HOME/tools/node/bin:$DEVECO_HOME/tools/hvigor/bin:$DEVECO_HOME/tools/ohpm/bin:$PATH"

cd "$PROJ"
"$DEVECO_HOME/tools/ohpm/bin/ohpm" install --all >/dev/null

RESULT="$PROJ/entry/.test/default/intermediates/test/coverage_data/test_result.txt"
rm -f "$RESULT"

hvigorw --mode module -p module=entry@default -p product=default test --no-daemon >/tmp/moment-countdown-test.log 2>&1
STATUS=$?
tail -4 /tmp/moment-countdown-test.log

if [ "$STATUS" -ne 0 ]; then
  echo "❌ 测试任务失败，详见 /tmp/moment-countdown-test.log" >&2
  exit "$STATUS"
fi
if [ ! -f "$RESULT" ]; then
  echo "❌ 没找到测试结果 $RESULT" >&2
  exit 1
fi

SUMMARY=$(grep -E "^Tests run:" "$RESULT" | tail -1)
echo "$SUMMARY"
if ! echo "$SUMMARY" | grep -q "Failure: 0, Error: 0"; then
  echo "❌ 有测试失败" >&2
  grep -B1 -E "result=(Failure|Error)" "$RESULT" >&2
  exit 1
fi
echo "✅ 单元测试通过"
