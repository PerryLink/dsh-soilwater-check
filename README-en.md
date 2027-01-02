# dsh-soilwater-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,135** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-soilwater-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-soilwater-check` is an offline, read-only DeepSeek Harness plugin for auditing soil and groundwater monitoring ledgers. Through the `soilwater_check` tool, it validates monitoring points, parameters, numeric values, sampling dates, referenced standards, exceedance consistency, sample ID uniqueness, and header metadata against a versioned YAML rule set.

![dsh-soilwater-check tool card](docs/assets/dsh-soilwater-check-tool-card-2026-12-13.png)

> **Regulatory & Standard-Hierarchy Notice**: This plugin ships no built-in threshold tables and does not verify whether a ledger's limit value matches the proper standard or land-use category (such as GB 36600 Type I/II or GB/T 14848 classes). GB 36600—2018 is a mandatory Chinese national standard (reaffirmed valid on 2024-07-23), while HJ 25.1—2019 and HJ 164—2020 are environmental industry standards; because verbatim clause texts were not bundled, every rule's `excerpt` explicitly declares the gap and caps severity at `warn`. Results are strictly for ledger format and arithmetic self-consistency pre-checks and never determine site contamination or remediation compliance.

## Quick Start

1. Install the plugin:

```bash
dsh plugin --profile <name> add dsh-soilwater-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/SW-001-unsafe.json`)*


2. Run the bundled minimal sample script from the repository root:

```bash
node samples/quickstart/run.mjs --json
```

3. Using `samples/quickstart/input/SW-001-unsafe.json`, the expected JSON output is:

```json
{"tool":"soilwater_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}
```

**First-run chat prompt:** *"Run `soilwater_check` on `samples/quickstart/input/SW-001-unsafe.json` to verify numeric monitoring results, sampling dates, and exceedance flags."*

![Quickstart output](docs/assets/quickstart.png)

## Core Capabilities

- **Required point, parameter & header checks (`SW-001`, `SW-007`)**: Verifies that every monitoring row specifies a point name and parameter, and that the header declares `project` and `phase`.
- **Numeric result & sampling date validation (`SW-002`, `SW-003`)**: Checks that results parse as numbers (intentionally flagging detection-limit strings like `未检出` or `<0.01` for human review) and that sampling dates match `YYYY-MM-DD` or `YYYY-MM-DD HH:mm` without pointing into the future.
- **Standard & exceedance consistency (`SW-004`, `SW-005`)**: Confirms an execution standard is recorded and cross-checks the self-reported exceedance flag against the numeric result and limit (values equal to the limit are treated as non-exceedance).
- **Sample ID uniqueness & placeholder detection (`SW-006`, `SW-008`)**: Enforces composite `(sampleId, parameter)` uniqueness and flags template placeholders left in parameter fields.

## How It Works

![dsh-soilwater-check workflow](docs/assets/dsh-soilwater-check-flow-v5-light.svg)

1. Accepts a ledger path via `file` or an inline JSON payload via `material`, along with the default or custom YAML rule file.
2. Evaluates all 8 rules row by row, recording row locations, field names, standard references, and `excerpt` gap notices.
3. Returns structured counts (`issueCount`, `summary`, `skippedCount`) and itemized findings.

## Commands, Tools & UI

This plugin registers one read-only tool in DeepSeek Harness and provides no CLI subcommands or web UI:

| Tool | Purpose | Key Parameters |
| :--- | :--- | :--- |
| `soilwater_check` | Audits a soil/groundwater monitoring ledger against YAML rules | `file` or `material` (one required); optional `rulesFile`, `only` |

## Configuration

Customize rule paths, rule filters, skip notes, and timeouts via `plugin.config` using `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs` (default `120000`).

See [Configuration & Rules Reference](docs/configuration.md) for the full option matrix and all 8 rule definitions.

## Security Boundaries, Permissions & Known Limitations

- **Offline & read-only**: `network: false`, `writes: []`, `external: []`. All parsing runs locally in memory without network calls or file writes.
- **No built-in limit tables or legal rulings**: All bundled rules cap at `warn` and never certify whether a site is contaminated or meets remediation targets.
- **Known parsing boundaries**: `SW-002` intentionally treats non-numeric detection-limit notations (`未检出`, `<0.01`) as unparseable; `SW-003` recognizes only `YYYY-MM-DD` and `YYYY-MM-DD HH:mm`.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package manager**: `pnpm@11.28.5`

## Extensions & Advanced Usage

- **Customize vocabularies and tolerances**: Copy `rules/soilwater-check.yaml`, adjust `overValues`, `atMostValues`, `tolerance` on `SW-005` or `terms` on `SW-008`, and point `rulesFile` to your custom file.
- **Targeted rule subsets**: Pass `only: ["SW-005", "SW-006"]` in batch workflows to focus solely on exceedance consistency and sample uniqueness.

## FAQ

**Why do detection-limit values like `未检出` or `<0.01` trigger `SW-002`?**
`SW-002` enforces strict numeric parsing so analysts explicitly confirm how below-detection values are substituted before running numeric exceedance comparisons in `SW-005`.

**Why does the plugin not ship GB 36600 screening values?**
Applicable limits depend on land-use categories, groundwater classes, and local supplements. Shipping a single static table would risk false compliance signals, so the plugin only audits internal consistency against the limits entered in the ledger.

## Ecosystem & Interoperability

`dsh-soilwater-check` is part of the PerryLink DeepSeek Harness plugin family and shares a unified YAML rule schema and structured finding format with sibling audit plugins. See the full 99-plugin catalog in [Plugin Family Catalog](docs/family.md).

## Development & License

Run the full local verification suite (typecheck, tests, citation checks, README checks, self-contained check, and lockfile check):

```bash
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
