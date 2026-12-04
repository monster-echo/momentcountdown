# 时光倒数 工程记忆

适用 `moment-countdown`（tech.zhongbei.momentcountdown）。只记代码里看不出来、下次会再踩的经验。
产品需求见 `README.md`，功能口径见 `docs/features.md`，上架见 `docs/STORE.md` / `docs/SUBMIT.md`。

## 构建 / 测试 / 截图

```bash
./scripts/build.sh           # debug HAP（未签名，模拟器可直装）
./scripts/build.sh release   # release HAP（签名由 AGC 证书负责）
./scripts/test.sh            # 17 条单元测试；结果读 entry/.test/.../test_result.txt
./scripts/export-store-assets.sh   # store-screenshots → export（手机宽 1080、平板 1440）

export PATH="/Applications/DevEco-Studio.app/Contents/sdk/default/openharmony/toolchains:$PATH"
hdc -t <target> install -r entry/build/default/outputs/default/entry-default-unsigned.hap
EMU=<target> python3 scripts/emu.py shot home   # shot / dump / tap / wait / swipe / log / start / stop
```

- 本地 `hvigorw test` 实际是 Previewer 跑 Hypium，**不读设备**；结果文件里 `Tests run: … Failure: 0, Error: 0` 才是通过。
- `scripts/build.sh` 会自动补 `DEVECO_SDK_HOME`；手工调 `hvigorw` 不补会报 00303217。
- `emu.py` 必须用 `EMU=` 指定目标；输出按目标分目录（`/tmp/moment-emu/<target>/`），
  因为 `/tmp/moment-emu` 常被别的会话同时写。
- **模拟器是共享的**：多会话会同时抢 `5555/5557/5559…`，表现为应用被 `minimizeAllScene`、别的 App 跳到前台。
  动手前 `aa dump -l` 看顶层 mission、`ps -ef | grep zhongbei` 看是否有人在用；冲突就换一台或临时 `Emulator -create`。
- `uitest dumpLayout` 的 bounds 是**物理 px**；`emu.py tap` 默认子串匹配，会先命中「距 考研」这类文案，
  精确点按要加 `--exact`。卡片 / FAB 这类无文字控件直接给坐标（`click`）。
- 安装 / 覆盖安装会保留数据；`bm uninstall -n <bundle> -k` 可只清数据。

## UI 越界 / 裁切检查

```bash
EMU=127.0.0.1:5557 DENSITY=3 python3 scripts/ui_audit.py
```

会报四类：超出屏幕、文字超出父容器、可点击区域 <44vp、同层可点击重叠。系统状态栏节点（`__Common__` / `metaballNode` / 时间 Row）是误报，忽略。
滚动容器边缘的 3vp 残片也属正常裁切，但**标题 / 按钮 / 卡片**被裁就要修。

已踩过的坑：

- **`Button` 上不要用 `.border()` 做描边**：这个 SDK 里圆角会失效，变成方角（Chip、GhostButton 都中过）。次按钮改用 `bg_card` + 轻阴影。
- 新建分类放首页 `⋯` 菜单，不要在分类条里再放一个 `＋`：和右下角新建日子的 FAB 两个加号会混淆，也容易被误认为压住下面的内容。
- 模板分组行也要 `Scroll`，6 个分组在 360vp 上会溢出被裁。
- 编辑页保存条要盖在 `Scroll` 上（Stack），不要排在 Scroll 下面；否则表单会在滚动区底边被硬切一刀。底部 padding 要给 `96 + safeBottomVp`。
- 卡片网格不要用「百分比宽度 + Flex wrap」：子卡片的最小内容宽度会把百分比撑破，Flex 就每行只放一张、右边留半屏空白（皮肤馆窄窗口就是这样）。现在按实测内容宽度算列数，并用 Row + layoutWeight 手动分行；单卡最小宽度：封面 110vp、卡片皮肤 150vp。
- 皮肤卡片的「名称 / 使用中」行固定 20vp 高，否则同一行两张卡高度不一致；白色皮肤预览要加 1px 内描边，不然预览和白色卡面糊在一起。
- 卡片数字按位数缩：`digitsFont()`，5 位数还按 3 位数画就会把「天」挤出卡片（引导页 2×4 已实测）。
- Pro 页不要按环境改 UI：`IapService.isSupported()` 在模拟器为 false，曾经把「仅支持华为手机」画进按钮，既像报错又没信息量。价格/立即解锁/恢复购买始终照常渲染，点按不支持时用 toast 说明。
- 详情页三个操作按钮用 `layoutWeight(1)` + `maxWidth(96)`，不要写死 96，窄窗口 / 分栏会溢出。

## 造演示数据（截图 / 走查用）

数据库在 `/data/app/el2/100/database/tech.zhongbei.momentcountdown/entry/rdb/moment_countdown.db`（S1 明文）。
shell 能直接 `sqlite3` 读写，但有两个坑：

- `sqlite3 db < /data/local/tmp/x.sql` 和 `.read` 都报 `cannot open`（shell 与 sqlite3 的挂载视图不同）；
  把 SQL 作为参数一次执行：`sqlite3 $DB "DELETE FROM event; INSERT …; UPDATE pref …;"`。
- `hdc file send` 到 rdb 目录会被拒；要带文件就用 `/data/local/tmp`，再想办法内联成参数。

`pref` 表 `key='settings'` 是整段 JSON（`privacyAccepted`、`guideDismissed`、`themeMode`、`pro` 等）。
`created_at` 决定详情页「已等待 N 天」和进度条，别随手写成去年，否则进度条直接拉满。

## 界面约定 / 坑

- 间距只走 `Layout.S4/S8/S12/S16/S24/S32`，圆角只走 `R_CONTROL(12) / R_CARD(20)`；不要再写 10 / 14 / 18。
- 按钮用原生 `Button`（stateEffect 自带按压反馈）；`Chip` / `Segmented` / `PrimaryButton` / `GhostButton` 都已改原生 Button，颜色仍走令牌。
- 分类、模板、标题里不要放 emoji；图标用 `sys.symbol` 或 `media/ic_*.svg`。封面里的 emoji 水印是画面，不动。
- 空状态、加桌面引导已经改成「图 + 动效」：空状态模板卡错峰淡入，引导里卡片循环滑入桌面；再改时别把三步文字加回来。
- 卡片预览必须按真实比例：2×4 是 2:1（宽:高），1×2 也是 2:1。之前引导里把 2×4 压到 52vp 高，44fp 的数字被裁成半截，别再这么干；预览统一用 `aspectRatio(2)` 或 300×150。
- 2×4 两侧用「日期」不用「正数日」这类方向标签，左右才一致；预览里 `interactive=false` 时不画 ⇄ 切换按钮，避免压在标题上。
- 详情页天数单位后面带 14×14 的 `ic_chevron_down`（SymbolGlyph 的 chevron 占位只有一半宽，看不清），点数字切单位。
- 新建只留 FAB；归档只在「我的」；主题色只在「我的」；面板关闭靠下拉 / 遮罩，不再放「关闭」按钮。


- 详情页是沉浸式：状态栏底色取封面 `colors[0]`，文字按封面墨色深浅切换。
  **不能只改文字色**：NavDestination 会避让状态栏，底色不改就是白字 + 米色栏看不清。
  用 `NavDestination.onShown / onHidden` 上色与还原，编辑页推上来时状态栏才会回到米色。
- 封面全部 `CoverPainter` 代码绘制，没有图片资源；新增封面只改 `model/Covers.ets` + `CoverPainter`。
- 桌面卡片 `updateDuration: 0` + `scheduledUpdateTime 00:05`，编辑事件后 `CardService` 主动 `updateForm`。
- 卡片进程直接读同一个库重算天数，不依赖主进程快照；改完数据要让卡片刷新才能看到。
- 列表排序：置顶 → 手动 `sortOrder` → 生效日期；已过期排最后，今天排最前。

## 上架

- `docs/STORE.md` 是文案 / 权限 / 截图口径，`docs/SUBMIT.md` 是逐项清单（含待人工项）。
- 截图原图在 `store-screenshots/{phone,tablet}/`，导出前先跑 `export-store-assets.sh`。
- 详情 / 分享页的旧截图裁掉了状态栏（历史 bug），新截图不要再裁。
