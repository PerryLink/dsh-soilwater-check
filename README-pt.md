# dsh-soilwater-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,135** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-soilwater-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-soilwater-check` é um plugin offline e somente leitura para DeepSeek Harness voltado à auditoria de registros de monitoramento de solo e águas subterrâneas. Por meio da ferramenta `soilwater_check`, valida pontos de monitoramento, parâmetros, valores numéricos, datas de amostragem, normas referenciadas, consistência de excedências, unicidade de IDs de amostra e metadados de cabeçalho frente a um conjunto YAML versionado de regras.

![dsh-soilwater-check tool card](docs/assets/dsh-soilwater-check-tool-card-2026-12-13.png)

> **Aviso normativo e de hierarquia de padrões**: Este plugin não inclui tabelas de limites embutidas e não verifica se o limite informado corresponde à norma ou categoria de uso do solo adequada (como GB 36600 Tipo I/II ou classes GB/T 14848). A GB 36600—2018 é uma norma nacional chinesa obrigatória (reafirmada em 2024-07-23), enquanto HJ 25.1—2019 e HJ 164—2020 são normas setoriais; como os textos literais não estão embutidos, o campo `excerpt` de cada regra declara explicitamente a lacuna e limita a severidade a `warn`.

## Início rápido

1. Instale o plugin:

```bash
dsh plugin --profile <name> add dsh-soilwater-check
```

2. Execute a amostra mínima a partir da raiz do repositório:

```bash
node samples/quickstart/run.mjs --json
```

3. Com `samples/quickstart/input/SW-001-unsafe.json`, a saída JSON esperada é:

```json
{"tool":"soilwater_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}
```

![Quickstart output](docs/assets/quickstart.png)

## Recursos principais

- **Verificações de ponto, parâmetro e cabeçalho (`SW-001`, `SW-007`)**: Confere se cada linha especifica ponto e parâmetro, e se o cabeçalho declara `project` e `phase`.
- **Validação numérica e de data de amostragem (`SW-002`, `SW-003`)**: Verifica se os resultados são numéricos (sinalizando intencionalmente notações como `未检出` ou `<0.01` para revisão humana) e se as datas seguem `YYYY-MM-DD` ou `YYYY-MM-DD HH:mm` sem apontar para o futuro.
- **Consistência de norma e excedência (`SW-004`, `SW-005`)**: Confirma a norma de execução e cruza o indicador de excedência com o valor numérico e o limite.
- **Unicidade de amostra e detecção de marcadores (`SW-006`, `SW-008`)**: Garante unicidade composta `(sampleId, parameter)` e sinaliza marcadores de modelo em parâmetros.

## Como funciona

![dsh-soilwater-check workflow](docs/assets/dsh-soilwater-check-flow-v5-light.svg)

1. Aceita um caminho via `file` ou payload JSON embutido via `material`, junto ao arquivo YAML de regras.
2. Avalia as 8 regras linha por linha, registrando localizações, campos, referências e avisos em `excerpt`.
3. Retorna contagens estruturadas (`issueCount`, `summary`, `skippedCount`) e achados detalhados.

## Comandos, ferramentas e interface

Este plugin registra uma ferramenta somente leitura no DeepSeek Harness e não fornece subcomandos CLI ou interface web:

| Ferramenta | Finalidade | Parâmetros principais |
| :--- | :--- | :--- |
| `soilwater_check` | Audita um registro de monitoramento de solo/água subterrânea conforme regras YAML | `file` ou `material` (um obrigatório); opcionais `rulesFile`, `only` |

## Configuração

Personalize caminhos de regras, filtros, notas de omissão e tempos limite em `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs` (padrão `120000`).

Consulte [Configuration & Rules Reference](docs/configuration.md) para a matriz completa de opções e as 8 definições de regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`. Todo o processamento ocorre localmente em memória sem chamadas de rede ou gravações.
- **Sem tabelas de limites ou decisões legais**: Todas as regras integradas são limitadas a `warn`.
- **Limites conhecidos de análise**: `SW-002` trata intencionalmente notações de limite de detecção (`未检出`, `<0.01`) como não analisáveis; `SW-003` reconhece apenas `YYYY-MM-DD` e `YYYY-MM-DD HH:mm`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`

## Extensões e uso avançado

- **Personalizar vocabulários e tolerâncias**: Copie `rules/soilwater-check.yaml`, ajuste `overValues`, `atMostValues`, `tolerance` em `SW-005` ou `terms` em `SW-008`, e aponte em `rulesFile`.
- **Subconjuntos de regras**: Passe `only: ["SW-005", "SW-006"]` para focar em consistência de excedências e unicidade de amostra.

## Perguntas frequentes

**Por que valores de limite de detecção como `未检出` ou `<0.01` acionam `SW-002`?**  
`SW-002` exige análise numérica estrita para que os analistas confirmem como os valores abaixo da detecção são substituídos antes da comparação em `SW-005`.

**Por que o plugin não inclui valores de triagem da GB 36600?**  
Os limites aplicáveis variam conforme o uso do solo, classes de água subterrânea e normas locais; uma tabela estática poderia induzir falsos sinais de conformidade.

## Ecossistema e interoperabilidade

`dsh-soilwater-check` faz parte da família de plugins PerryLink DeepSeek Harness. Veja o catálogo completo de 99 plugins em [Plugin Family Catalog](docs/family.md).

## Desenvolvimento e licença

Execute a suíte local completa de verificação:

```bash
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
