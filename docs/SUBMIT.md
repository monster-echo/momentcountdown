# 提交清单（AppGallery v1.1.0）

按顺序执行；`[x]` 是已完成并验证通过的工程门禁，`[ ]` 是需要华为开发者账号、签名证书或真机人工确认的步骤。

---

## A. 代码、无障碍与构建门禁（已完成）

- [x] 版本号已升级至 `1.1.0`（`AppScope/app.json5`：`versionCode: 1001000`，`versionName: "1.1.0"`）
- [x] debug / release 双模式构建通过：`./scripts/build.sh debug` && `./scripts/build.sh release`（产物未签名，正式签名由 AGC 证书负责）
- [x] 宿主机纯逻辑单测全绿：`./tests/run.sh`（覆盖公农历 1900–2100、二十四节气、倒数月历事件投影、多天跨度 `endDate` 状态、干支生肖星座与周岁、4 位 PIN 加盐 SHA-256 校验、里程碑、`.ics` / `MCD1:` 口令 / WebDAV 合并）
- [x] Hypium 本地单元测试全绿：`./scripts/test.sh`（`Failure: 0, Error: 0`，且 `entry/.test/` 保持未跟踪）
- [x] WCAG 2.2 浅色 / 深色对比度门禁 0 失败：`./scripts/audit-contrast.sh`（正文字号 ≥ 4.5:1，大字与图标边界 ≥ 3.0:1，全站最小字号 ≥ 10fp，可点击热区 ≥ 44vp）
- [x] SQLite 无损迁移：`event` 表自动检测并补齐 `checklist_json` 与 `end_date` 列，老版本覆盖升级零丢数据
- [x] 桌面图标长按快捷方式（`shortcuts_config.json`）：`新建日子`、`日期计算器`、`桌面与封面皮肤` 三项直达已接通
- [x] Pro 商店页按钮门禁：`立即解锁` 在 `iapSupported && !isPro && !loading` 时始终可点，自动静默恢复历史已购
- [x] 应用名称统一收口于 `AppConstants.APP_NAME`，并在 `docs/STORE.md` 提供 AGC 重名一键改名对照表
- [x] 无账号登录墙、无广告 SDK、无统计/推送 SDK、无自建业务服务器

---

## B. 账号、签名与内购配置（需要开发者操作）

- [ ] 登录 AppGallery Connect（AGC）进入 `tech.zhongbei.momentcountdown`，类目选「生活 > 生活工具」
  - 若 AGC 提示中文名「时光倒数」重名，按 `docs/STORE.md` 第 7 节一键切换为 `拾光倒数日` 或 `棱镜倒数日` 后重新打包
- [ ] 使用 release 证书（`.cer` / `.p12`）与发布 Profile（`.p7b`）对 release HAP/APP 包签名
- [ ] 在 AGC「商品运营 → 商品管理」核对非消耗型商品 `moment_pro_lifetime`（已激活，定价 ¥12）
- [ ] 上传签名后的安装包，粘贴 `whatsnew/zh-CN.txt` 与 `whatsnew/en-US.txt` 更新说明（均 ≤ 500 字符）
- [ ] 将 `docs/STORE.md` 第 6 节「给华为审核员的应用审核信息」粘贴至 AGC 审核备注栏

---

## C. 商店资料与截图上传

- [x] 一句话简介（30 字 / 20 字双版本）、首屏黄金三行、80 字短描述、完整商店详情、关键词列表 → 见 `docs/STORE.md`
- [x] 手机 8 张 + 平板 4 张分镜规范与导出脚本 → `./scripts/export-store-assets.sh`
- [x] 应用高清图标 `release/logo_1024.png`（1024×1024，与包内分层图标同源）
- [ ] 按 `docs/STORE.md` 第 8 节顺序上传手机与平板截图
- [ ] 核对年龄分级（`3+`）、ICP 备案号、运营主体（苏州终北科技有限公司）与客服邮箱（`hello@zhongbei.tech`）

---

## D. 法务与隐私合规

- [x] 应用内离线隐私政策与用户协议已同步更新至 v1.1.0（含应用密码锁、多天跨度日程、`.ics` 日历文件、分享口令与可选 WebDAV 说明）→ `entry/src/main/resources/rawfile/legal/{privacy,terms}.md`
- [ ] 将托管站点 `https://auth.zhongbei.tech/legal/momentcountdown/{privacy,terms}` 正文同步更新为最新 `rawfile/legal/*.md`，并在 AGC 隐私声明配置页核验链接返回 200
- [ ] 核对 AGC 权限用途说明与 `module.json5`（仅 `INTERNET` 与 `PUBLISH_AGENT_REMINDER`）完全一致

---

## E. 真机冒烟复测清单（提交前 10 分钟走查）

- [ ] **飞行模式全链路**：开启真机飞行模式 → 切换首页「列表 ⇄ 月历视图」→ 点击月历某天一键新建多天跨度事件 → 查看详情页干支生肖星座档案卡、纪念里程碑与准备清单 → 使用工具页「时光进度 / 日期计算器 / 二十四节气」→ 开启、验证并关闭「应用密码锁」
- [ ] **桌面交互**：长按应用图标验证 3 个快捷方式（新建日子 / 日期计算器 / 桌面与封面皮肤）；添加 1×2、2×2、2×4 桌面卡片并验证长按「编辑」切换日子与皮肤
- [ ] **互通与备份**：导出并重新导入 JSON 备份与 `.ics` 日历文件；复制并粘贴 `MCD1:` 分享口令导入；测试自备 WebDAV 连接与同步
- [ ] **多形态与深浅色**：验证浅色 / 深色切换、5 套主题色、折叠屏展开与平板分栏模式无裁切
- [ ] **华为 IAP 沙盒**：使用沙盒测试账号验证 Pro 购买、冷启动恢复与「恢复购买」按钮
