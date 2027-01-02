# dsh-soilwater-check 截图分镜与视觉素材清单

## 现有实机与视觉资产

| 资产路径 | 用途 | 备注 |
|---|---|---|
| `docs/assets/dsh-soilwater-check-tool-card-2026-12-13.png` | 工具卡片主图 | 展示 `soilwater_check` 8 条规则核对摘要与分级定位 |
| `docs/assets/quickstart.png` | 快速上手运行效果 | 基于 `samples/quickstart/input/SW-001-unsafe.json`（`issueCount: 1`, `warn: 1`） |
| `docs/assets/dsh-soilwater-check-flow-v5-light.svg` | 工作流程图 | 展示 JSON 台账解析 -> `SW-001`–`SW-008` 逐行核对 -> 结构化差异清单 |

## 推荐分镜（如重新采集）

1. **分镜 1 — 自带样例首跑**：输入 `samples/quickstart/input/SW-001-unsafe.json`，展示 `issueCount: 1`（`warn: 1`）与 GB 36600—2018 / HJ 25.1—2019 / HJ 164—2020 标准边界声明。
2. **分镜 2 — 数值与超标自洽核对**：展示 `SW-002`（检出限文本提醒）与 `SW-005`（数值与限值比对不一致）行号定位。
3. **分镜 3 — 定向规则抽检**：展示 `only: ["SW-005", "SW-006"]` 仅核对超标自洽性与样品编号唯一性的输出。
