# dsh-soilwater-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local sin conexión de solo lectura
<!-- /automd:compat -->

## Descripción general

`dsh-soilwater-check` es un complemento local sin conexión y de solo lectura de DeepSeek Harness para auditar registros de monitoreo de suelo y agua subterránea. Mediante `soilwater_check`, valida puntos de monitoreo, parámetros, valores numéricos, fechas de muestreo, normas referenciadas, consistencia de excedencias, unicidad de IDs de muestra y metadatos de encabezado con un conjunto de reglas YAML versionado.

![Tarjeta de herramienta dsh-soilwater-check](docs/assets/dsh-soilwater-check-tool-card-2026-12-13.png)

> **Aviso normativo y de jerarquía de estándares**: Este complemento no incluye tablas de límites ni verifica si el límite del registro corresponde a la norma o categoría de uso de suelo adecuada (como GB 36600 Tipo I/II o GB/T 14848). GB 36600—2018 es una norma nacional obligatoria (reafirmada vigente el 2024-07-23), mientras que HJ 25.1—2019 y HJ 164—2020 son normas sectoriales ambientales; al no incluirse textos literales de cláusulas, el campo `excerpt` de cada regla declara la brecha y limita la severidad a `warn`. Los resultados son únicamente pre-verificaciones de formato y coherencia aritmética.

## Inicio rápido

1. Instala el complemento:

```bash
dsh plugin --profile <name> add dsh-soilwater-check
```

2. Ejecuta el ejemplo mínimo incluido:

```bash
node samples/quickstart/run.mjs --json
```

3. Salida esperada para `samples/quickstart/input/SW-001-unsafe.json`:

```json
{"tool":"soilwater_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}
```

![Salida de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Verificación de puntos, parámetros y encabezados (`SW-001`, `SW-007`)**: Comprueba nombre de punto, parámetro y metadatos `project` / `phase`.
- **Validación numérica y de fechas (`SW-002`, `SW-003`)**: Exige valores numéricos (señalando cadenas de límite de detección como `未检出` o `<0.01` para revisión) y fechas `YYYY-MM-DD` / `YYYY-MM-DD HH:mm` no futuras.
- **Norma y coherencia de excedencia (`SW-004`, `SW-005`)**: Confirma norma de ejecución y cruza el indicador de excedencia con el resultado y límite reportados.
- **Unicidad de muestras y marcadores (`SW-006`, `SW-008`)**: Valida unicidad `(sampleId, parameter)` y detecta marcadores de plantilla residuales.

## Cómo funciona

![Flujo de trabajo dsh-soilwater-check](docs/assets/dsh-soilwater-check-flow-v5-light.svg)

1. Acepta una ruta `file` o un JSON en línea `material` junto al archivo de reglas YAML.
2. Evalúa las 8 reglas fila por fila, registrando ubicación, campo, referencia y aviso `excerpt`.
3. Devuelve `issueCount`, `summary`, `skippedCount` y hallazgos detallados.

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura sin subcomandos CLI ni interfaz web:

| Herramienta | Propósito | Parámetros clave |
| :--- | :--- | :--- |
| `soilwater_check` | Audita un registro de monitoreo de suelo/agua subterránea con reglas YAML | `file` o `material` (uno requerido); opcionales `rulesFile`, `only` |

## Configuración

Personaliza rutas de reglas, filtros, notas y tiempo de espera en `plugin.config` mediante `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs` (predeterminado `120000`).

Consulta [Referencia de configuración y reglas](docs/configuration.md) para ver todas las opciones y las 8 reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`. Todo se ejecuta en memoria local sin llamadas de red ni escritura en disco.
- **Sin tablas de límites ni dictámenes legales**: Todas las reglas tienen tope `warn` y no certifican contaminación ni cumplimiento de remediación.
- **Límites de análisis conocidos**: `SW-002` marca notaciones no numéricas (`未检出`, `<0.01`); `SW-003` solo reconoce `YYYY-MM-DD` y `YYYY-MM-DD HH:mm`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`

## Extensiones y uso avanzado

- **Personaliza vocabularios y tolerancias**: Copia `rules/soilwater-check.yaml`, ajusta `overValues`, `atMostValues` o `tolerance` en `SW-005` o `terms` en `SW-008`, y pásalo en `rulesFile`.
- **Subconjuntos dirigidos**: Pasa `only: ["SW-005", "SW-006"]` para verificar solo excedencias y unicidad de muestras.

## FAQ

**¿Por qué `未检出` o `<0.01` activan `SW-002`?**
`SW-002` exige análisis numérico estricto para que los analistas confirmen explícitamente cómo se sustituyen los valores bajo el límite de detección antes de `SW-005`.

**¿Por qué no se incluyen los valores de referencia de GB 36600?**
Los límites aplicables dependen de la categoría de suelo, clase de agua subterránea y suplementos locales; por ello solo se verifica la coherencia interna del registro.

## Ecosistema e interoperabilidad

`dsh-soilwater-check` forma parte de la familia de complementos PerryLink DSH. Consulta el catálogo completo en [Catálogo de la familia](docs/family.md).

## Desarrollo y licencia

```bash
pnpm run check
```

Licenciado bajo [Apache-2.0](LICENSE).
