# dsh-soilwater-check (Marketplace Details)

## Summary

Offline, read-only DeepSeek Harness plugin for auditing soil and groundwater monitoring ledgers. Evaluates 8 versioned YAML rules (`SW-001`–`SW-008`) covering monitoring points, parameters, numeric formats, sampling dates, referenced standards, exceedance consistency, sample ID uniqueness, and header metadata.

## Try This First

> Run `soilwater_check` on `samples/quickstart/input/SW-001-unsafe.json` to verify numeric monitoring results, sampling dates, and exceedance flags.

## Core Tool & Capabilities

| Tool | Risk Level | Description |
|---|---|---|
| `soilwater_check` | R0 (Offline read-only) | Reads a JSON monitoring ledger (`file` or `material`), evaluates `SW-001`–`SW-008`, and returns structured counts and itemized findings |

- **Required points, parameters & headers (`SW-001`, `SW-007`)**: Checks point names, parameters, and header `project`/`phase` fields.
- **Numeric & date validation (`SW-002`, `SW-003`)**: Enforces numeric parsing (flagging `未检出`, `<0.01` for analyst confirmation) and valid non-future `YYYY-MM-DD` / `YYYY-MM-DD HH:mm` dates.
- **Standard & exceedance consistency (`SW-004`, `SW-005`)**: Checks execution standard presence and arithmetic consistency between reported results, limits, and exceedance flags.
- **Uniqueness & placeholder guards (`SW-006`, `SW-008`)**: Enforces `(sampleId, parameter)` uniqueness and catches leftover template placeholders.

## Regulatory & Security Boundaries

- **No built-in threshold tables**: Does not validate limits against GB 36600 land-use categories or GB/T 14848 classes; all rules cap at `warn` for format/arithmetic pre-checks only and never certify contamination or remediation compliance.
- **Offline & read-only**: `network: false`, `writes: []`, `external: []`; never modifies source files.

## Compatibility

- DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- Node.js `^24.22.3 || >=26.13.1`
- License: Apache-2.0
