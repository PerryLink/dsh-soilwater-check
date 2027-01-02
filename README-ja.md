# dsh-soilwater-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・読み取り専用ローカルプラグイン
<!-- /automd:compat -->

## 概要

`dsh-soilwater-check` は、土壌・地下水モニタリング台帳向けの完全オフライン・読み取り専用 DeepSeek Harness プラグインです。`soilwater_check` ツールにより、バージョン管理された YAML ルールセットで測定地点・項目・数値形式・採取日・適用基準・超過判定の整合性・試料 ID 一意性・ヘッダー必須項目を検証し、行・列単位で特定可能な差異リストを出力します。

![dsh-soilwater-check ツールカード](docs/assets/dsh-soilwater-check-tool-card-2026-12-13.png)

> **規制・基準階層に関する注意**：本プラグインは基準値表を内蔵せず、台帳に記載された基準値が正しい用途区分（GB 36600 第 1/2 種用地や GB/T 14848 地下水区分等）に一致するかは判定しません。GB 36600—2018 は強制国家標準（2024-07-23 再審査継続有効）、HJ 25.1—2019・HJ 164—2020 は環境業界標準ですが、逐語条文を同梱していないため全ルールの `excerpt` にその旨を明記し、重要度を `warn` 上限としています。結果は台帳形式と算術整合性の事前点検用であり、汚染や浄化達成の判定ではありません。

## クイックスタート

1. プラグインをインストール：

```bash
dsh plugin --profile <name> add dsh-soilwater-check
```

2. 同梱サンプルを実行：

```bash
node samples/quickstart/run.mjs --json
```

3. `samples/quickstart/input/SW-001-unsafe.json` の期待出力：

```json
{"tool":"soilwater_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}
```

![クイックスタート出力](docs/assets/quickstart.png)

## 主な機能

- **測定地点・項目・ヘッダー必須チェック（`SW-001`、`SW-007`）**：各行の地点名・項目とヘッダーの `project`・`phase` を検証します。
- **数値・採取日検証（`SW-002`、`SW-003`）**：測定結果が数値として解析できるか検証し（`未检出` や `<0.01` 等の検出下限表記は確認のため明示通知）、採取日が未来でない `YYYY-MM-DD` / `YYYY-MM-DD HH:mm` 形式であることを確認します。
- **適用基準・超過整合性チェック（`SW-004`、`SW-005`）**：適用基準の記載有無と、台帳上の測定値・基準値・超過判定フラグの算術整合性を照合します（基準値と同値は非超過扱い）。
- **試料 ID 重複・プレースホルダ検出（`SW-006`、`SW-008`）**：`(sampleId, parameter)` の一意性を検証し、テンプレート残存プレースホルダを検出します。

## 動作の仕組み

![dsh-soilwater-check ワークフロー](docs/assets/dsh-soilwater-check-flow-v5-light.svg)

1. `file` パスまたはインライン `material` JSON 台帳と YAML ルールファイルを読み込みます。
2. 8 ルールを順次評価し、該当行・列名・基準参照・`excerpt` 欠落注記を記録します。
3. `issueCount`、`summary`、`skippedCount` と項目別結果を返却します。

## コマンド・ツール・UI

読み取り専用ツール 1 件のみを登録します：

| ツール | 用途 | 主なパラメータ |
| :--- | :--- | :--- |
| `soilwater_check` | YAML ルールで土壌・地下水モニタリング台帳を監査 | `file` または `material`（いずれか必須）、任意で `rulesFile`・`only` |

## 設定

`plugin.config` で `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（既定 `120000`）を設定できます。

詳細は [設定とルールリファレンス](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・読み取り専用**：`network: false`、`writes: []`、`external: []`。ネットワーク通信や元ファイル変更を行いません。
- **基準値表・法的判断なし**：全ルールは `warn` 上限であり、汚染等級や浄化合格判定を行いません。
- **既知の解析境界**：`SW-002` は `未检出`・`<0.01` を非数値として通知します。`SW-003` は `YYYY-MM-DD` と `YYYY-MM-DD HH:mm` のみ認識します。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`

## 拡張と高度な使い方

- **語彙・許容差のカスタマイズ**：`rules/soilwater-check.yaml` を複製して `SW-005` の `overValues`・`atMostValues`・`tolerance` や `SW-008` の `terms` を調整し、`rulesFile` で指定できます。
- **対象ルール限定実行**：`only: ["SW-005", "SW-006"]` で超過整合性と試料 ID 一意性のみを検査できます。

## FAQ

**`未检出` や `<0.01` が `SW-002` に該当するのはなぜですか？**
`SW-005` の数値比較前に、検出下限未満の扱い（下限の 1/2 や 0 換算など）を人間が明示確認できるようにするためです。

**GB 36600 のスクリーニング値を内蔵しないのはなぜですか？**
用途区分や地下水区分、地域基準により適用値が異なるため、単一の固定表による誤判定を避け、台帳内の自己整合性のみを検証しています。

## エコシステムと相互運用

`dsh-soilwater-check` は PerryLink の DeepSeek Harness 監査プラグイン群の一員です。全プラグイン一覧は [プラグインファミリーカタログ](docs/family.md) をご覧ください。

## 開発とライセンス

```bash
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。
