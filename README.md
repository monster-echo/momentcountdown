# 时光倒数 Moment Countdown（v1.1.0）

> **所属系列**：时光 MOMENT（生活记录与效率工具）
> **包名与版本**：`tech.zhongbei.momentcountdown` · `v1.1.0`（`versionCode: 1001000`）
> **产品定位**：无开屏广告的纯血鸿蒙（HarmonyOS NEXT）原生倒数日、纪念日与公农历时间工具
> **商业模式**：基础功能永久免费 + Pro 一次性买断（`moment_pro_lifetime`，无订阅、无自动续费）
> **运行模式**：单机本地优先、免注册即用、零广告/零统计 SDK、支持标准 `.ics` 与自备 WebDAV 同步

---

## 1. 核心特性（v1.1.0 对标行业标杆完整版）

1. **列表 ⇄ 倒数月历双视图**：首页顶栏一键切换封面列表与倒数月历。月历遵循周一/周日起始偏好，同屏呈现公历、农历、二十四节气、传统/公历节日及当月事件彩色圆点，点击任意日期即可查看当天事件或一键在该日新建日子。
2. **倒数 / 正数 / 多天跨度事件（`endDate`）**：支持目标倒数、累计正数以及跨多天的考试周/旅行/假期。处于多天区间 `[targetDate..endDate]` 时，首页与详情页实时展示「`进行中 · 第 X / Y 天（还剩 Z 天结束）`」与跨度进度条。
3. **精准离线农历与历法档案卡**：内置 1900–2100 香港天文台对照历表（支持闰月与腊月三十自动兜底），自动推算 **天干地支纪年、十二生肖（农历年分界）、十二星座与周岁 / 周年数**。
4. **纪念里程碑与准备清单**：自动推算 100 天、520 天、1 周年、1000 天、1314 天、10000 天等 13 个里程碑及倒数冲刺节点，可一键存为新倒数日；每个日子可附带准备事项清单与备注。
5. **时间工具箱（「工具」Tab）**：包含实时 **时光进度**（今日/本周/本月/本年）、**公农历日期计算器**（间隔年月日周拆解 + 前后 N 天推算）与 **二十四节气及传统节日速查**。
6. **鸿蒙桌面服务卡片与快捷方式**：提供 `1×2`、`2×2`、`2×4` 三尺寸桌面卡片与多套免费皮肤；桌面长按图标直达「新建日子」「日期计算器」「桌面与封面皮肤」。
7. **应用密码锁与开放数据互通**：内置本机加盐多轮 SHA-256 的 **4 位数字隐私密码锁**；支持明文 JSON 备份恢复、标准 **RFC 5545 `.ics` 日历文件**无权限导入导出、**`MCD1:` 分享口令**互传，以及可选 **自备 WebDAV 云同步**。
8. **一多适配与高对比度视觉**：原生适配手机、折叠屏、平板与鸿蒙电脑（2in1 左侧栏 + 双栏分屏），浅色与深色双主题全量通过 WCAG 2.2 对比度自动化审计。

---

## 2. 工程目录结构

```text
moment-countdown/
├── AppScope/                         # 全局包名、版本号 (1.1.0 / 1001000) 与应用名资源
├── entry/src/main/ets/
│   ├── common/                       # 常量 (AppConstants)、类型 (CoreTypes)、一多尺规 (Layout)、主题管理
│   ├── model/                        # 纯 TS 零依赖核心算法（宿主机与设备共用）：
│   │   ├── LunarCore.ts              # 1900–2100 农历历表与公农历双向换算
│   │   ├── DateCore.ts               # 重复规则、多天跨度状态、月历网格事件投影、时光进度与日期计算器
│   │   ├── AlmanacInfo.ts            # 天干地支、十二生肖、十二星座与周岁/周年推算
│   │   ├── SolarTerms.ts             # 二十四节气天文定气算法与传统/公历节日库
│   │   ├── Milestones.ts             # 13 项纪念里程碑与 7 项倒数关键节点推算
│   │   ├── PinLock.ts                # 4 位隐私密码锁纯 TS 加盐多轮 SHA-256 校验
│   │   ├── IcsCodec.ts               # RFC 5545 .ics 日历编解码（含多天 DTEND 与 VALARM）
│   │   ├── ShareCode.ts              # MCD1: Base64URL 分享口令编解码
│   │   ├── SyncProtocol.ts           # WebDAV Basic Auth 与时间戳智能合并
│   │   ├── Covers.ets                # 封面与桌面卡片皮肤目录
│   │   └── Templates.ets             # 场景模板库
│   ├── data/                         # SQLite 数据库 (EventDatabase 含无损迁移)、全局状态 (AppStore)、表单
│   ├── services/                     # 桌面卡片同步、系统代理提醒、海报渲染、备份/.ics Picker、IAP、WebDAV
│   ├── components/                   # 通用 UI、封面绘制器、倒数月历 (EventCalendarGrid)、密码锁遮罩 (PinLockOverlay)
│   ├── views/                        # 四大主视图：HomeView / ToolsView / SkinsView / MeView
│   ├── pages/                        # 路由页：Index / EventDetailPage / EventEditPage / ArchivePage / ProStorePage / LegalDocPage
│   └── widget/                       # Form Kit 1x2 / 2x2 / 2x4 桌面服务卡片
├── tests/                            # 宿主机极速 TypeScript 单元测试套件 (./tests/run.sh)
├── entry/src/test/                   # DevEco Hypium 本地单元测试套件 (./scripts/test.sh)
├── docs/                             # 上架文案 (STORE.md)、提交清单 (SUBMIT.md)、功能规格 (features.md)
└── whatsnew/                         # 中英文版本更新说明 (zh-CN.txt / en-US.txt, ≤ 500 字)
```

---

## 3. 构建、测试与发布前验证门禁

```bash
# 1. 宿主机纯 TS 逻辑单测（日期、农历、节气、月历投影、多天 endDate、干支生肖星座、PIN 锁、.ics/口令/WebDAV）
./tests/run.sh

# 2. DevEco Hypium 本地单元测试
./scripts/test.sh

# 3. WCAG 2.2 浅色 / 深色无障碍对比度门禁（要求 0 失败）
./scripts/audit-contrast.sh

# 4. 命令行构建 Debug 与 Release HAP
./scripts/build.sh debug
./scripts/build.sh release

# 5. 导出商店截图资产
./scripts/export-store-assets.sh
```

- 完整商店文案、AGC 关键词、审核员备注模板与重名应急改名指南见 [docs/STORE.md](docs/STORE.md)。
- 逐项提审核对清单见 [docs/SUBMIT.md](docs/SUBMIT.md)，详细功能与页面状态定义见 [docs/features.md](docs/features.md)。
