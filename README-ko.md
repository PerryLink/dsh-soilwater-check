# dsh-soilwater-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 완전 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-soilwater-check`는 토양 및 지하수 모니터링 대장을 감사하는 오프라인 읽기 전용 DeepSeek Harness 플러그인입니다. `soilwater_check` 도구로 버전 관리된 YAML 규칙 세트에 따라 지점, 항목, 수치 형식, 시료 채취일, 적용 기준, 초과 판정 일관성, 시료 번호 유일성 및 헤더 필수 필드를 검증합니다.

![dsh-soilwater-check 도구 카드](docs/assets/dsh-soilwater-check-tool-card-2026-12-13.png)

> **규제 및 표준 계층 안내**: 본 플러그인은 기준치 표를 내장하지 않으며 대장에 기재된 한계값이 올바른 용도 구분(예: GB 36600 제1/2종 용지, GB/T 14848 지하수 등급)인지 검증하지 않습니다. GB 36600—2018은 강제 국가표준(2024-07-23 재심사 유효), HJ 25.1—2019 및 HJ 164—2020은 생태환경 업계표준이며, 원문 조항을 포함하지 않아 모든 규칙의 `excerpt`에 이를 명시하고 심각도를 `warn`으로 상한 제한합니다. 결과는 대장 형식 및 산술 정합성 사전 점검용이며 오염 또는 정화 완료 판정이 아닙니다.

## 빠른 시작

1. 플러그인 설치:

```bash
dsh plugin --profile <name> add dsh-soilwater-check
```

2. 내장 샘플 스크립트 실행:

```bash
node samples/quickstart/run.mjs --json
```

3. `samples/quickstart/input/SW-001-unsafe.json` 예상 출력:

```json
{"tool":"soilwater_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}
```

![빠른 시작 결과](docs/assets/quickstart.png)

## 핵심 기능

- **지점·항목·헤더 필수 점검(`SW-001`, `SW-007`)**: 모든 행의 지점명과 항목, 헤더의 `project`·`phase`를 확인합니다.
- **수치 및 채취일 검증(`SW-002`, `SW-003`)**: 결과가 숫자로 파싱되는지 검증(`未检出`, `<0.01` 등 검출한계 표기는 검토용으로 표시)하고 미래가 아닌 `YYYY-MM-DD` / `YYYY-MM-DD HH:mm` 날짜를 확인합니다.
- **적용 기준 및 초과 정합성(`SW-004`, `SW-005`)**: 적용 기준 기재 여부와 대장 수치·한계값·초과 플래그의 산술 일관성을 교차 확인합니다.
- **시료 번호 중복 및 플레이스홀더 탐지(`SW-006`, `SW-008`)**: `(sampleId, parameter)` 유일성을 검사하고 템플릿 잔여 플레이스홀더를 차단합니다.

## 동작 방식

![dsh-soilwater-check 워크플로](docs/assets/dsh-soilwater-check-flow-v5-light.svg)

1. `file` 경로 또는 인라인 `material` JSON 대장과 YAML 규칙 파일을 읽습니다.
2. 8개 규칙을 순차 평가해 행 번호, 컬럼명, 기준 출처, `excerpt` 안내를 기록합니다.
3. `issueCount`, `summary`, `skippedCount`와 상세 항목을 반환합니다.

## 명령어, 도구 및 UI

읽기 전용 도구 1개만 등록합니다:

| 도구 | 용도 | 핵심 파라미터 |
| :--- | :--- | :--- |
| `soilwater_check` | YAML 규칙으로 토양·지하수 모니터링 대장 감사 | `file` 또는 `material`(택1 필수), 선택 `rulesFile`, `only` |

## 구성

`plugin.config`에서 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`(기본값 `120000`)를 설정할 수 있습니다.

전체 옵션과 8개 규칙 상세는 [구성 및 규칙 참조](docs/configuration.md)를 확인하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **오프라인 읽기 전용**: `network: false`, `writes: []`, `external: []`. 네트워크 호출이나 파일 수정이 없습니다.
- **기준치 표 및 법적 판정 없음**: 모든 규칙은 `warn` 상한이며 오염 등급이나 정화 적합 판정을 내리지 않습니다.
- **파싱 경계**: `SW-002`는 `未检出`, `<0.01`을 비수치로 보고하며, `SW-003`은 `YYYY-MM-DD`와 `YYYY-MM-DD HH:mm`만 인식합니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`

## 확장 및 고급 사용법

- **어휘 및 허용 오차 맞춤화**: `rules/soilwater-check.yaml`을 복사해 `SW-005`의 `overValues`, `atMostValues`, `tolerance` 또는 `SW-008`의 `terms`를 수정한 뒤 `rulesFile`로 지정하세요.
- **선택 규칙 실행**: `only: ["SW-005", "SW-006"]`로 초과 정합성과 시료 번호 유일성만 점검할 수 있습니다.

## FAQ

**`未检出`이나 `<0.01`이 `SW-002`를 트리거하는 이유는 무엇인가요?**
`SW-005` 수치 비교 전에 검출한계 미만 값의 환산 기준을 분석가가 명시적으로 확인하도록 유도하기 위함입니다.

**GB 36600 선별 기준치를 내장하지 않는 이유는 무엇인가요?**
부지 용도 구분, 지하수 등급, 지역 추가 기준에 따라 기준치가 달라지므로 단일 고정표에 의한 오판을 피하고 대장 내부 일관성만 검증합니다.

## 생태계 및 상호운용성

`dsh-soilwater-check`는 PerryLink DeepSeek Harness 감사 플러그인 패밀리의 일부입니다. 전체 목록은 [플러그인 패밀리 카탈로그](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
