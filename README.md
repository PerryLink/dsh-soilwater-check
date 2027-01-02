# dsh-soilwater-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,135**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-soilwater-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-soilwater-check` 是面向土壤与地下水监测台账的 DeepSeek Harness 纯离线核对插件，通过 `soilwater_check` 工具按版本化 YAML 规则库检查点位、监测项目、数值格式、采样日期、执行标准、超标判定自洽性、样品编号唯一性与表头完整性，并输出可定位的结构化差异清单。

![dsh-soilwater-check 工具卡片](docs/assets/dsh-soilwater-check-tool-card-2026-12-13.png)

> **合规与标准层级声明**：本插件不内置任何限值表，也不核对台账所填限值是否取自正确的标准或用地类别（如 GB 36600 第一类/第二类用地或 GB/T 14848 地下水分类）。GB 36600—2018 为强制性国家标准（2024-07-23 复审继续有效），HJ 25.1—2019 与 HJ 164—2020 为生态环境行业标准；因当前规则库未取得逐字条文，每条规则的 `excerpt` 均如实声明缺口且严重度封顶为 `warn`。输出结果仅用于台账格式与算术自洽预检，不构成场地是否污染或修复达标的判定。

## 快速上手

1. 安装插件：

```bash
dsh plugin --profile <name> add dsh-soilwater-check
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/SW-001-unsafe.json`，零准备直接可测)*


2. 在本地仓库或插件目录运行自带的最小样例脚本：

```bash
node samples/quickstart/run.mjs --json
```

3. 默认样例读取 `samples/quickstart/input/SW-001-unsafe.json`，预期返回：

```json
{"tool":"soilwater_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}
```

**首跑对话示例**：*「用 `soilwater_check` 核验 `samples/quickstart/input/SW-001-unsafe.json`，检查土水监测数值格式、采样日期与超标结论自洽性。」*

![快速上手运行效果](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **点位与项目必填核对（`SW-001`、`SW-007`）**：检查每条记录的点位名称、监测项目以及表头的项目名称（`project`）与监测阶段（`phase`）。
- **监测数值与日期格式校验（`SW-002`、`SW-003`）**：验证监测结果可解析为数值（将 `未检出`、`<0.01` 等检出限文本有意标出以便人工复核），并校验采样日期符合 `YYYY-MM-DD` 或 `YYYY-MM-DD HH:mm` 且不在未来。
- **执行标准与超标自洽比对（`SW-004`、`SW-005`）**：核对执行标准是否填写，并按台账自填结果与限值校验超标结论（等于限值按未超标处理）。
- **样品编号去重与占位符拦截（`SW-006`、`SW-008`）**：按 `(sampleId, parameter)` 组合核对样品编号唯一性，并拦截监测项目栏残留的模板占位符。

## 工作原理

![dsh-soilwater-check 工作流程图](docs/assets/dsh-soilwater-check-flow-v5-light.svg)

1. 接收 `file` 路径或内联 `material` JSON 台账，并加载默认或自定义 YAML 规则文件。
2. 逐条执行 8 项规则，记录命中的行号、字段名、规则依据与 `excerpt` 缺口说明。
3. 汇总 `issueCount`、`summary`（按 `error`/`warn`/`info` 分类）及 `skippedCount` 返回给调用方。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具，无 CLI 子命令或 Web UI：

| 工具名 | 用途 | 核心参数 |
| :--- | :--- | :--- |
| `soilwater_check` | 按规则库核对土水监测台账并输出差异清单 | `file` 或 `material`（二选一），可选 `rulesFile`、`only` |

## 配置

插件支持通过 `plugin.config` 定制规则文件路径、启用/停用子集与超时时间。常用配置键：`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（默认 `120000`）。

完整配置说明与全部 8 条规则参数请见 [配置与规则参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **零外联与只读执行**：`network: false`、`writes: []`、`external: []`，全程在本地内存完成解析与比对，不上传监测数据，不修改源文件。
- **不内置限值与标准条文**：不验证限值取值本身是否正确，也不判断场地污染等级或修复验收结论；全部出厂规则封顶 `warn`。
- **已知格式边界**：`SW-002` 会将 `未检出`、`<0.01` 等检出限写法判为非纯数值以提醒核对；`SW-003` 仅识别 `YYYY-MM-DD` 与 `YYYY-MM-DD HH:mm` 两种日期格式。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`

## 扩展与进阶

- **覆盖超标词表与容差**：复制 `rules/soilwater-check.yaml` 为本地文件，调整 `SW-005` 的 `overValues`、`atMostValues`、`tolerance` 或扩展 `SW-008` 的 `terms` 占位符词表，再通过 `rulesFile` 指向该文件。
- **按阶段定向抽检**：在 CI 或批处理脚本中传入 `only: ["SW-005", "SW-006"]`，仅核对超标自洽性与样品编号唯一性。

## FAQ

**为什么“未检出”或“<0.01”会触发 `SW-002` 提示？**
`SW-002` 仅接受纯数值，以便在进入 `SW-005` 数值大小比对前显式提示人工确认检出限折算口径（如按检出限一半或零值参与统计）。

**为什么插件不直接内置 GB 36600 的筛选值？**
不同地块涉及第一类/第二类用地、地下水分类及地方补充标准，强行内置单一限值表易引入误判，因此本插件只校验台账自填数值与自填限值之间的逻辑自洽性。

## 生态与互操作

`dsh-soilwater-check` 属于 PerryLink 维护的 DeepSeek Harness 行业核对插件家族，与其余规则核对插件共享统一的结构化报告格式与 YAML 规则约定。完整 99 个插件列表见 [插件家族目录](docs/family.md)。

## 开发与许可证

本地验证（含类型检查、单元测试、引文校验、README 校验、自包含校验与锁文件校验）：

```bash
pnpm run check
```

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
