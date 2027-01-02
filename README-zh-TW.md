# dsh-soilwater-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-soilwater-check` 是面向土壤與地下水監測台帳的 DeepSeek Harness 純離線核對外掛，透過 `soilwater_check` 工具按版本化 YAML 規則庫檢查點位、監測項目、數值格式、採樣日期、執行標準、超標判定自洽性、樣品編號唯一性與表頭完整性，並輸出可定位的結構化差異清單。

![dsh-soilwater-check 工具卡片](docs/assets/dsh-soilwater-check-tool-card-2026-12-13.png)

> **合規與標準層級聲明**：本外掛不內建任何限值表，也不核對台帳所填限值是否取自正確的標準或用地類別（如 GB 36600 第一類/第二類用地或 GB/T 14848 地下水分類）。GB 36600—2018 為強制性國家標準（2024-07-23 複審繼續有效），HJ 25.1—2019 與 HJ 164—2020 為生態環境行業標準；因目前規則庫未取得逐字條文，每條規則的 `excerpt` 均如實聲明缺口且嚴重度封頂為 `warn`。輸出結果僅用於台帳格式與算術自洽預檢，不構成場地是否污染或修復達標的判定。

## 快速上手

1. 安裝外掛：

```bash
dsh plugin --profile <name> add dsh-soilwater-check
```

2. 在本機倉庫或外掛目錄執行內建最小範例腳本：

```bash
node samples/quickstart/run.mjs --json
```

3. 預設範例讀取 `samples/quickstart/input/SW-001-unsafe.json`，預期傳回：

```json
{"tool":"soilwater_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}
```

![快速上手執行效果](docs/assets/quickstart.png)

## 核心能力

- **點位與項目必填核對（`SW-001`、`SW-007`）**：檢查每筆記錄的點位名稱、監測項目以及表頭的專案名稱（`project`）與監測階段（`phase`）。
- **監測數值與日期格式驗證（`SW-002`、`SW-003`）**：驗證監測結果可解析為數值（將 `未检出`、`<0.01` 等檢出限文字有意標出以便人工覆核），並驗證採樣日期符合 `YYYY-MM-DD` 或 `YYYY-MM-DD HH:mm` 且不在未來。
- **執行標準與超標自洽比對（`SW-004`、`SW-005`）**：核對執行標準是否填寫，並按台帳自填結果與限值驗證超標結論（等於限值按未超標處理）。
- **樣品編號去重與預留位置攔截（`SW-006`、`SW-008`）**：按 `(sampleId, parameter)` 組合核對樣品編號唯一性，並攔截監測項目欄殘留的範本預留位置。

## 工作原理

![dsh-soilwater-check 工作流程圖](docs/assets/dsh-soilwater-check-flow-v5-light.svg)

1. 接收 `file` 路徑或內嵌 `material` JSON 台帳，並載入預設或自訂 YAML 規則檔案。
2. 逐條執行 8 項規則，記錄命中的列號、欄位名、規則依據與 `excerpt` 缺口說明。
3. 彙總 `issueCount`、`summary`（按 `error`/`warn`/`info` 分類）及 `skippedCount` 傳回給呼叫方。

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具，無 CLI 子命令或 Web UI：

| 工具名 | 用途 | 核心參數 |
| :--- | :--- | :--- |
| `soilwater_check` | 按規則庫核對土水監測台帳並輸出差異清單 | `file` 或 `material`（二選一），可選 `rulesFile`、`only` |

## 設定

外掛支援透過 `plugin.config` 自訂規則檔案路徑、啟用/停用子集與逾時時間。常用設定鍵：`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（預設 `120000`）。

完整設定說明與全部 8 條規則參數請見 [設定與規則參考](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **零外聯與唯讀執行**：`network: false`、`writes: []`、`external: []`，全程在本機記憶體完成解析與比對，不上傳監測資料，不修改原始檔案。
- **不內建限值與標準條文**：不驗證限值取值本身是否正確，也不判斷場地污染等級或修復驗收結論；全部出廠規則封頂 `warn`。
- **已知格式邊界**：`SW-002` 會將 `未检出`、`<0.01` 等檢出限寫法判為非純數值以提醒核對；`SW-003` 僅識別 `YYYY-MM-DD` 與 `YYYY-MM-DD HH:mm` 兩種日期格式。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`

## 擴充與進階

- **覆寫超標詞表與容差**：複製 `rules/soilwater-check.yaml` 為本機檔案，調整 `SW-005` 的 `overValues`、`atMostValues`、`tolerance` 或擴充 `SW-008` 的 `terms` 預留位置詞表，再透過 `rulesFile` 指向該檔案。
- **按階段定向抽檢**：在 CI 或批次腳本中傳入 `only: ["SW-005", "SW-006"]`，僅核對超標自洽性與樣品編號唯一性。

## FAQ

**為什麼「未检出」或「<0.01」會觸發 `SW-002` 提示？**
`SW-002` 僅接受純數值，以便在進入 `SW-005` 數值大小比對前顯式提示人工確認檢出限折算口徑。

**為什麼外掛不直接內建 GB 36600 的篩選值？**
不同地塊涉及第一類/第二類用地、地下水分類及地方補充標準，強行內建單一限值表易引入誤判，因此本外掛只驗證台帳自填數值與自填限值之間的邏輯自洽性。

## 生態與互通

`dsh-soilwater-check` 屬於 PerryLink 維護的 DeepSeek Harness 行業核對外掛家族，與其餘規則核對外掛共用統一的結構化報告格式與 YAML 規則約定。完整外掛目錄見 [外掛家族目錄](docs/family.md)。

## 開發與授權條款

本機驗證（含型別檢查、單元測試、引文驗證、README 驗證、自包含驗證與鎖定檔驗證）：

```bash
pnpm run check
```

本專案採用 [Apache-2.0](LICENSE) 授權條款開源。
