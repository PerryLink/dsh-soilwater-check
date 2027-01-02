# dsh-soilwater-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (Nur Lesen)
<!-- /automd:compat -->

## Überblick

`dsh-soilwater-check` ist ein lokales Offline-Plugin (Nur Lesen) für DeepSeek Harness zur Prüfung von Boden- und Grundwasser-Monitoring-Registern. Über `soilwater_check` prüft es Messpunkte, Parameter, Zahlenformate, Probenahmedaten, referenzierte Normen, Überschreitungskonsistenz, Proben-ID-Eindeutigkeit und Kopfdaten anhand eines versionierten YAML-Regelwerks.

![dsh-soilwater-check Tool-Karte](docs/assets/dsh-soilwater-check-tool-card-2026-12-13.png)

> **Hinweis zu Regulierung & Normenhierarchie**: Dieses Plugin enthält keine Grenzwerttabellen und prüft nicht, ob ein eingetragener Grenzwert der passenden Norm oder Nutzungskategorie (z. B. GB 36600 Typ I/II oder GB/T 14848) entspricht. GB 36600—2018 ist eine verbindliche nationale Norm (am 2024-07-23 als gültig bestätigt), HJ 25.1—2019 und HJ 164—2020 sind Umwelt-Branchennormen; da keine wörtlichen Normtexte mitgeliefert werden, weist jedes `excerpt` diese Lücke aus und deckelt den Schweregrad auf `warn`. Ergebnisse dienen ausschließlich der Format- und Rechenkonsistenz-Vorprüfung.

## Schnellstart

1. Plugin installieren:

```bash
dsh plugin --profile <name> add dsh-soilwater-check
```

2. Mitgeliefertes Minimalbeispiel ausführen:

```bash
node samples/quickstart/run.mjs --json
```

3. Erwartete Ausgabe für `samples/quickstart/input/SW-001-unsafe.json`:

```json
{"tool":"soilwater_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}
```

![Schnellstart-Ausgabe](docs/assets/quickstart.png)

## Kernfunktionen

- **Pflichtfelder für Punkte, Parameter & Kopfdaten (`SW-001`, `SW-007`)**: Prüft Punktname, Parameter sowie `project` und `phase`.
- **Zahlen- & Datumsprüfung (`SW-002`, `SW-003`)**: Prüft numerische Werte (markiert Nachweisgrenzen wie `未检出`, `<0.01` zur Prüfung) sowie nicht in der Zukunft liegende `YYYY-MM-DD` / `YYYY-MM-DD HH:mm`-Daten.
- **Norm- & Überschreitungskonsistenz (`SW-004`, `SW-005`)**: Prüft die Angabe der Ausführungsnorm und gleicht das Überschreitungs-Flag rechnerisch mit Messwert und Grenzwert ab.
- **Proben-ID-Eindeutigkeit & Platzhalter (`SW-006`, `SW-008`)**: Prüft `(sampleId, parameter)`-Eindeutigkeit und erkennt verbliebene Vorlagen-Platzhalter.

## Funktionsweise

![dsh-soilwater-check Ablauf](docs/assets/dsh-soilwater-check-flow-v5-light.svg)

1. Liest einen Dateipfad (`file`) oder Inline-JSON (`material`) samt YAML-Regeldatei.
2. Wertet alle 8 Regeln zeilenweise aus und protokolliert Zeile, Feld, Normbezug und `excerpt`-Hinweis.
3. Liefert `issueCount`, `summary`, `skippedCount` und strukturierte Einzelbefunde.

## Befehle, Werkzeuge & Oberfläche

Registriert 1 Nur-Lese-Werkzeug ohne CLI-Unterbefehle oder Web-UI:

| Werkzeug | Zweck | Kernparameter |
| :--- | :--- | :--- |
| `soilwater_check` | Prüft ein Boden-/Grundwasser-Monitoring-Register gegen YAML-Regeln | `file` oder `material` (eines erforderlich); optional `rulesFile`, `only` |

## Konfiguration

Über `plugin.config` konfigurierbar: `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` und `timeoutMs` (Standard `120000`).

Alle Optionen und alle 8 Regeln finden Sie in [Konfigurations- & Regelreferenz](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Offline & Nur Lesen**: `network: false`, `writes: []`, `external: []`. Läuft vollständig im lokalen Speicher ohne Netzwerk- oder Schreibzugriffe.
- **Keine Grenzwerttabellen oder Rechtsurteile**: Alle Regeln sind auf `warn` gedeckelt und bescheinigen weder Kontamination noch Sanierungserfolg.
- **Bekannte Parser-Grenzen**: `SW-002` meldet nicht-numerische Nachweisgrenzen (`未检出`, `<0.01`); `SW-003` erkennt nur `YYYY-MM-DD` und `YYYY-MM-DD HH:mm`.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`

## Erweiterungen & fortgeschrittene Nutzung

- **Vokabular & Toleranzen anpassen**: `rules/soilwater-check.yaml` kopieren, `overValues`, `atMostValues` oder `tolerance` (`SW-005`) bzw. `terms` (`SW-008`) anpassen und über `rulesFile` einbinden.
- **Gezielte Regelauswahl**: `only: ["SW-005", "SW-006"]` für reine Überschreitungs- und Eindeutigkeitsprüfungen übergeben.

## FAQ

**Warum lösen `未检出` oder `<0.01` die Regel `SW-002` aus?**
`SW-002` erzwingt striktes Zahlen-Parsing, damit vor dem numerischen Vergleich in `SW-005` die Ersetzungsregel unterhalb der Nachweisgrenze bewusst bestätigt wird.

**Warum enthält das Plugin keine GB-36600-Prüfwerte?**
Maßgebliche Grenzwerte hängen von Nutzungskategorien, Grundwasserklassen und lokalen Ergänzungen ab; das Plugin prüft daher nur die interne Konsistenz des Registers.

## Ökosystem & Interoperabilität

`dsh-soilwater-check` gehört zur PerryLink-DSH-Plugin-Familie. Den Gesamtkatalog finden Sie in [Plugin-Familienkatalog](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm run check
```

Lizenziert unter [Apache-2.0](LICENSE).
