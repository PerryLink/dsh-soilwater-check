# dsh-soilwater-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura
<!-- /automd:compat -->

## Visão geral

`dsh-soilwater-check` é um plugin local offline e somente leitura do DeepSeek Harness para auditar registros de monitoramento de solo e água subterrânea. Por meio de `soilwater_check`, valida pontos de monitoramento, parâmetros, formatos numéricos, datas de amostragem, normas de referência, consistência de excedência, unicidade de IDs de amostra e metadados de cabeçalho com um conjunto versionado de regras YAML.

![Cartão da ferramenta dsh-soilwater-check](docs/assets/dsh-soilwater-check-tool-card-2026-12-13.png)

> **Aviso regulatório e de hierarquia de normas**: Este plugin não inclui tabelas de limites nem verifica se o limite informado no registro corresponde à norma ou categoria de uso do solo correta (como GB 36600 Tipo I/II ou GB/T 14848). GB 36600—2018 é uma norma nacional obrigatória (reafirmada em 2024-07-23), enquanto HJ 25.1—2019 e HJ 164—2020 são normas ambientais setoriais; como textos literais de cláusulas não acompanham o pacote, cada `excerpt` declara essa lacuna e limita a severidade a `warn`. Os resultados são apenas pré-verificações de formato e consistência aritmética.

## Início rápido

1. Instale o plugin:

```bash
dsh plugin --profile <name> add dsh-soilwater-check
```

2. Execute o exemplo mínimo incluído:

```bash
node samples/quickstart/run.mjs --json
```

3. Saída esperada para `samples/quickstart/input/SW-001-unsafe.json`:

```json
{"tool":"soilwater_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}
```

![Saída de início rápido](docs/assets/quickstart.png)

## Capacidades principais

- **Verificação de pontos, parâmetros e cabeçalho (`SW-001`, `SW-007`)**: Confirma nome do ponto, parâmetro e campos `project` / `phase`.
- **Validação numérica e de datas (`SW-002`, `SW-003`)**: Verifica resultados numéricos (sinalizando `未检出`, `<0.01` para revisão humana) e datas `YYYY-MM-DD` / `YYYY-MM-DD HH:mm` não futuras.
- **Norma e consistência de excedência (`SW-004`, `SW-005`)**: Confirma norma de execução e cruza o sinalizador de excedência com resultado e limite informados.
- **Unicidade de amostras e placeholders (`SW-006`, `SW-008`)**: Valida unicidade `(sampleId, parameter)` e detecta placeholders residuais.

## Como funciona

![Fluxo de trabalho dsh-soilwater-check](docs/assets/dsh-soilwater-check-flow-v5-light.svg)

1. Recebe caminho `file` ou JSON em linha `material` junto ao arquivo de regras YAML.
2. Avalia todas as 8 regras linha a linha, registrando posição, campo, referência e aviso `excerpt`.
3. Retorna `issueCount`, `summary`, `skippedCount` e achados detalhados.

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura, sem subcomandos CLI ou interface web:

| Ferramenta | Finalidade | Parâmetros principais |
| :--- | :--- | :--- |
| `soilwater_check` | Audita registro de monitoramento de solo/água subterrânea com regras YAML | `file` ou `material` (um obrigatório); opcionais `rulesFile`, `only` |

## Configuração

Personalize caminhos de regras, filtros, notas e timeout em `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs` (padrão `120000`).

Consulte [Referência de configuração e regras](docs/configuration.md) para detalhes completos das 8 regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`. Sem chamadas de rede ou gravação em disco.
- **Sem tabelas de limites nem parecer legal**: Todas as regras têm teto `warn` e não certificam contaminação ou conformidade de remediação.
- **Limites conhecidos de análise**: `SW-002` sinaliza notações não numéricas (`未检出`, `<0.01`); `SW-003` reconhece apenas `YYYY-MM-DD` e `YYYY-MM-DD HH:mm`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`

## Extensões e uso avançado

- **Personalizar vocabulários e tolerâncias**: Copie `rules/soilwater-check.yaml`, ajuste `overValues`, `atMostValues` ou `tolerance` em `SW-005` ou `terms` em `SW-008`, e aponte em `rulesFile`.
- **Subconjuntos direcionados**: Passe `only: ["SW-005", "SW-006"]` para verificar apenas excedências e unicidade de amostras.

## FAQ

**Por que `未检出` ou `<0.01` acionam `SW-002`?**
`SW-002` aplica análise numérica estrita para que os analistas confirmem explicitamente a regra de substituição abaixo do limite de detecção antes de `SW-005`.

**Por que o plugin não inclui valores de triagem da GB 36600?**
Os limites aplicáveis variam por categoria de uso do solo, classe de água subterrânea e suplementos locais; o plugin audita apenas a consistência interna do registro.

## Ecossistema e interoperabilidade

`dsh-soilwater-check` integra a família de plugins PerryLink DSH. Veja o catálogo completo em [Catálogo da família](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).
