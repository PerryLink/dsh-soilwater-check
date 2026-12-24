# dsh-soilwater-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Português](README-pt.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,135** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-soilwater-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-soilwater-check` es un plugin local sin conexión y de solo lectura para DeepSeek Harness orientado a auditar registros de monitoreo de suelo y agua subterránea. A través de la herramienta `soilwater_check`, valida puntos de monitoreo, parámetros, valores numéricos, fechas de muestreo, normas referenciadas, coherencia de excedencias, unicidad de IDs de muestra y metadatos de cabecera frente a un conjunto de reglas YAML versionado.

![dsh-soilwater-check tool card](docs/assets/dsh-soilwater-check-tool-card-2026-12-13.png)

> **Aviso normativo y de jerarquía de estándares**: Este plugin no incluye tablas de límites integradas y no verifica si el valor límite de un registro coincide con la norma o categoría de uso de suelo adecuada (como GB 36600 Tipo I/II o clases GB/T 14848). GB 36600—2018 es una norma nacional china obligatoria (reafirmada vigente el 2024-07-23), mientras que HJ 25.1—2019 y HJ 164—2020 son normas ambientales sectoriales; al no incluir los textos literales de las cláusulas, el campo `excerpt` de cada regla declara explícitamente la brecha y limita la severidad a `warn`.

## Inicio rápido

1. Instala el plugin:

```bash
dsh plugin --profile <name> add dsh-soilwater-check
```

2. Ejecuta la muestra mínima integrada desde la raíz del repositorio:

```bash
node samples/quickstart/run.mjs --json
```

3. Con `samples/quickstart/input/SW-001-unsafe.json`, la salida JSON esperada es:

```json
{"tool":"soilwater_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}
```

![Quickstart output](docs/assets/quickstart.png)

## Capacidades principales

- **Comprobación de punto, parámetro y cabecera (`SW-001`, `SW-007`)**: Verifica que cada fila declare nombre de punto y parámetro, y que la cabecera declare `project` y `phase`.
- **Validación de resultados numéricos y fecha de muestreo (`SW-002`, `SW-003`)**: Comprueba que los resultados se analicen como números (marcando intencionalmente cadenas de límite de detección como `未检出` o `<0.01` para revisión humana) y que las fechas cumplan `YYYY-MM-DD` o `YYYY-MM-DD HH:mm` sin ser futuras.
- **Coherencia de norma y excedencia (`SW-004`, `SW-005`)**: Confirma que se registre una norma de ejecución y cruza el indicador de excedencia con el resultado y el límite.
- **Unicidad de muestra y detección de marcadores (`SW-006`, `SW-008`)**: Exige unicidad compuesta `(sampleId, parameter)` y detecta marcadores de plantilla en los campos de parámetros.

## Cómo funciona

![dsh-soilwater-check workflow](docs/assets/dsh-soilwater-check-flow-v5-light.svg)

1. Acepta una ruta mediante `file` o un payload JSON en línea mediante `material`, junto con el archivo YAML de reglas.
2. Evalúa las 8 reglas fila por fila, registrando ubicaciones, campos, referencias y avisos de brecha en `excerpt`.
3. Devuelve recuentos estructurados (`issueCount`, `summary`, `skippedCount`) y hallazgos detallados.

## Comandos, herramientas e interfaz

Este plugin registra una herramienta de solo lectura en DeepSeek Harness y no proporciona subcomandos CLI ni interfaz web:

| Herramienta | Propósito | Parámetros clave |
| :--- | :--- | :--- |
| `soilwater_check` | Audita un registro de monitoreo de suelo/agua subterránea según reglas YAML | `file` o `material` (uno obligatorio); opcionales `rulesFile`, `only` |

## Configuración

Personaliza rutas de reglas, filtros, notas de omisión y tiempos límite mediante `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs` (predeterminado `120000`).

Consulta [Configuration & Rules Reference](docs/configuration.md) para ver la matriz completa de opciones y las 8 definiciones de reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`. Todo el análisis se ejecuta localmente en memoria sin llamadas de red ni escrituras.
- **Sin tablas de límites ni dictámenes legales**: Todas las reglas integradas se limitan a `warn`.
- **Límites de análisis conocidos**: `SW-002` trata intencionalmente las notaciones de límite de detección (`未检出`, `<0.01`) como no analizables; `SW-003` reconoce solo `YYYY-MM-DD` y `YYYY-MM-DD HH:mm`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`

## Extensiones y uso avanzado

- **Personalizar vocabularios y tolerancias**: Copia `rules/soilwater-check.yaml`, ajusta `overValues`, `atMostValues`, `tolerance` en `SW-005` o `terms` en `SW-008`, y apunta `rulesFile` a tu archivo.
- **Subconjuntos de reglas dirigidos**: Pasa `only: ["SW-005", "SW-006"]` para enfocarte en consistencia de excedencias y unicidad de muestras.

## Preguntas frecuentes

**¿Por qué los valores de límite de detección como `未检出` o `<0.01` activan `SW-002`?**  
`SW-002` exige análisis numérico estricto para que los analistas confirmen explícitamente cómo se sustituyen los valores bajo detección antes de comparar excedencias en `SW-005`.

**¿Por qué el plugin no incluye valores de referencia de GB 36600?**  
Los límites aplicables dependen de las categorías de uso de suelo, clases de agua subterránea y suplementos locales; incluir una tabla estática podría generar falsos positivos de cumplimiento.

## Ecosistema e interoperabilidad

`dsh-soilwater-check` forma parte de la familia de plugins PerryLink DeepSeek Harness. Consulta el catálogo completo de 99 plugins en [Plugin Family Catalog](docs/family.md).

## Desarrollo y licencia

Ejecuta la suite local de verificación completa:

```bash
pnpm run check
```

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
