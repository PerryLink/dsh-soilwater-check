# dsh-soilwater-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-soilwater-check` est un plugin local hors ligne en lecture seule pour DeepSeek Harness dédié à l'audit des registres de suivi des sols et des eaux souterraines. Via `soilwater_check`, il vérifie points de mesure, paramètres, formats numériques, dates de prélèvement, normes citées, cohérence des dépassements, unicité des identifiants d'échantillons et métadonnées d'en-tête selon un jeu de règles YAML versionné.

![Carte outil dsh-soilwater-check](docs/assets/dsh-soilwater-check-tool-card-2026-12-13.png)

> **Avis réglementaire et hiérarchie normative** : Ce plugin n'embarque aucun tableau de seuils et ne vérifie pas si une limite saisie correspond à la norme ou à la catégorie d'usage des sols appropriée (ex. GB 36600 Type I/II ou GB/T 14848). GB 36600—2018 est une norme nationale obligatoire (confirmée valide le 2024-07-23), HJ 25.1—2019 et HJ 164—2020 sont des normes sectorielles ; les textes verbatim n'étant pas embarqués, chaque `excerpt` déclare cet écart et plafonne la sévérité à `warn`. Les résultats servent uniquement au pré-contrôle de format et de cohérence arithmétique.

## Démarrage rapide

1. Installer le plugin :

```bash
dsh plugin --profile <name> add dsh-soilwater-check
```

2. Exécuter l'échantillon minimal fourni :

```bash
node samples/quickstart/run.mjs --json
```

3. Sortie attendue pour `samples/quickstart/input/SW-001-unsafe.json` :

```json
{"tool":"soilwater_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}
```

![Sortie de démarrage rapide](docs/assets/quickstart.png)

## Capacités principales

- **Points, paramètres et en-têtes requis (`SW-001`, `SW-007`)** : Vérifie le nom du point, le paramètre ainsi que `project` et `phase`.
- **Validation numérique et de dates (`SW-002`, `SW-003`)** : Contrôle le format numérique (signalant `未检出`, `<0.01` pour revue) et des dates `YYYY-MM-DD` / `YYYY-MM-DD HH:mm` non futures.
- **Norme et cohérence de dépassement (`SW-004`, `SW-005`)** : Vérifie la norme d'exécution et croise l'indicateur de dépassement avec la valeur et la limite saisies.
- **Unicité des échantillons et marqueurs (`SW-006`, `SW-008`)** : Vérifie l'unicité `(sampleId, parameter)` et repère les marqueurs de modèle restants.

## Fonctionnement

![Flux dsh-soilwater-check](docs/assets/dsh-soilwater-check-flow-v5-light.svg)

1. Lit un fichier `file` ou un JSON en ligne `material` avec le fichier de règles YAML.
2. Évalue les 8 règles ligne par ligne en consignant emplacement, champ, référence et mention `excerpt`.
3. Renvoie `issueCount`, `summary`, `skippedCount` et les constats détaillés.

## Commandes, outils et interface

Enregistre 1 outil en lecture seule, sans sous-commande CLI ni interface web :

| Outil | Rôle | Paramètres clés |
| :--- | :--- | :--- |
| `soilwater_check` | Audite un registre de suivi sols/eaux souterraines selon des règles YAML | `file` ou `material` (un requis) ; optionnels `rulesFile`, `only` |

## Configuration

Personnalisez via `plugin.config` : `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` et `timeoutMs` (par défaut `120000`).

Voir [Référence de configuration et règles](docs/configuration.md) pour la matrice complète des 8 règles.

## Limites de sécurité, permissions et restrictions connues

- **Hors ligne et lecture seule** : `network: false`, `writes: []`, `external: []`. Exécution en mémoire locale sans réseau ni écriture disque.
- **Aucun seuil intégré ni avis juridique** : Toutes les règles sont plafonnées à `warn` et ne certifient ni pollution ni dépollution.
- **Limites d'analyse connues** : `SW-002` signale les mentions non numériques (`未检出`, `<0.01`) ; `SW-003` reconnaît uniquement `YYYY-MM-DD` et `YYYY-MM-DD HH:mm`.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`

## Extensions et usage avancé

- **Personnaliser vocabulaires et tolérances** : Copiez `rules/soilwater-check.yaml`, ajustez `overValues`, `atMostValues` ou `tolerance` (`SW-005`) ou `terms` (`SW-008`), puis renseignez `rulesFile`.
- **Sous-ensembles ciblés** : Passez `only: ["SW-005", "SW-006"]` pour ne vérifier que la cohérence de dépassement et l'unicité des échantillons.

## FAQ

**Pourquoi `未检出` ou `<0.01` déclenchent-ils `SW-002` ?**
`SW-002` impose une analyse strictement numérique afin que l'analyste confirme explicitement la règle de substitution sous limite de détection avant `SW-005`.

**Pourquoi ne pas intégrer les valeurs de criblage GB 36600 ?**
Les seuils dépendent de l'usage des sols, des classes d'eaux souterraines et des compléments locaux ; le plugin audite donc uniquement la cohérence interne du registre.

## Écosystème et interopérabilité

`dsh-soilwater-check` appartient à la famille de plugins PerryLink DSH. Consultez [Catalogue de la famille](docs/family.md).

## Développement et licence

```bash
pnpm run check
```

Distribué sous licence [Apache-2.0](LICENSE).
