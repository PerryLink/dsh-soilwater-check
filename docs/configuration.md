# dsh-soilwater-check 配置与规则参考

本文件收录 `dsh-soilwater-check` 的完整配置项、工具输入参数与出厂规则清单（`rules/soilwater-check.yaml`）。

## 插件配置（`plugin.config`）

| 键名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `rulesFile` | `string` | `rules/soilwater-check.yaml` | 自定义规则文件（YAML）的相对或绝对路径，用于覆盖出厂规则或补充本机构规则。 |
| `disabledRules` | `string[]` | `[]` | 按规则 ID 停用指定出厂规则（例如 `["SW-008"]`）。 |
| `onlyRules` | `string[]` | `[]` | 仅运行列表内的规则 ID；为空数组时运行全部未停用规则。 |
| `skipNotes` | `Record<string, string>` | `{}` | 为已跳过或停用的规则附加人工说明，原样透传到结构化报告中。 |
| `timeoutMs` | `number` | `120000` | 单次工具调用的超时上限（毫秒）。 |

## 工具参数（`soilwater_check`）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `file` | `string` | 与 `material` 二选一 | 待核对的土水监测台账 JSON 文件路径。 |
| `material` | `object \| string` | 与 `file` 二选一 | 直接内联传入的台账 JSON 对象或 JSON 字符串。 |
| `rulesFile` | `string` | 否 | 单次调用临时指定的规则文件路径，优先级高于 `plugin.config.rulesFile`。 |
| `only` | `string[]` | 否 | 单次调用仅执行的规则 ID 子集。 |

## 出厂规则清单（`rules/soilwater-check.yaml`）

全部 8 条出厂规则均为 `warn` 级别、`derived-from-principle`（原则推导，未取得逐字条文，每条 `excerpt` 如实声明缺口）。

| 规则 ID | 级别 | 依据来源 | 核对要点与关键参数 |
| :--- | :--- | :--- | :--- |
| `SW-001` | `warn` | HJ 25.1—2019 | 核对每条监测记录是否填写点位名称与监测项目。 |
| `SW-002` | `warn` | HJ 164—2020 | 核对监测结果是否可解析为数值；`未检出`、`<0.01` 等检出限写法有意判为不可解析并提示复核。 |
| `SW-003` | `warn` | HJ 25.1—2019 | 核对采样日期是否可解析且不晚于当前日期；仅识别 `YYYY-MM-DD` 与 `YYYY-MM-DD HH:mm`。 |
| `SW-004` | `warn` | GB 36600—2018 | 核对记录是否填写执行标准名称或编号。 |
| `SW-005` | `warn` | GB 36600—2018 | 核对超标判定与台账自填结果、限值之间的大小关系是否自洽（等于限值按未超标处理）；支持参数 `overValues`、`atMostValues`、`tolerance`。 |
| `SW-006` | `warn` | HJ 164—2020 | 按 `(sampleId, parameter)` 组合查重，核对同一监测项目下样品编号是否唯一。 |
| `SW-007` | `warn` | HJ 25.1—2019 | 核对台账表头是否声明 `project`（项目名称）与 `phase`（监测阶段）。 |
| `SW-008` | `warn` | HJ 25.1—2019 | 核对监测项目栏是否残留模板占位符；支持通过 `terms` 词表扩展占位符清单。 |
