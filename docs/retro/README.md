# Rétro-documentation TrackMe

Ce dossier contient la documentation **rétro-enginée** du code existant et son
rapport de correspondance avec les artefacts Markdown Spec Kit (`.specify/` et
`specs/`).

## Objectif

- Décrire ce que le code fait réellement, avec des preuves `chemin:ligne`.
- Confronter ce comportement aux exigences, contrats, plans et tâches Spec Kit.
- Rendre visibles les écarts, les comportements non spécifiés et les points
  non vérifiables statiquement.
- Ne rien modifier dans le code ni dans les specs.

## Utilisation

Depuis la racine du dépôt, avec OpenCode :

```text
/retro-doc
```

Pour limiter la portée :

```text
/retro-doc src/services
```

Pour recalculer uniquement la matrice de matching :

```text
/spec-match
```

En ligne de commande, sans passer par l'agent :

```bash
node .opencode/skills/retro-documentation/scripts/scan-code.mjs
node .opencode/skills/retro-documentation/scripts/scan-specs.mjs
node .opencode/skills/retro-documentation/scripts/verify-match.mjs
```

## Livrables

| Fichier | Contenu |
|---|---|
| `00-index.md` | porte d'entrée, périmètre, chiffres clés |
| `01-inventory.md` | inventaire exhaustif, rôles, exclusions |
| `02-architecture.md` | architecture réelle, routing, auth, cache, PWA |
| `03-data-model.md` | tables/colonnes observées dans le code |
| `04-integrations.md` | Supabase, Firebase, PWA, stockage navigateur |
| `05-flows.md` | parcours utilisateur et effets de bord |
| `06-modules.md` | cartographie des modules et composants |
| `07-quality-tests.md` | tests, lint, build, trous de couverture |
| `08-risks-debt.md` | risques, dettes, TODO/FIXME |
| `09-spec-match.md` | matrice lisible specs ↔ code |
| `10-open-questions.md` | questions à trancher |
| `spec-match.json` | matrice machine validée par `verify-match.mjs` |
| `.scan/*.json` | cache régénérable des scans |

## Garanties

- **Lecture seule** hors de `docs/retro/`.
- **Dotfiles exclus** : `.git`, `.opencode`, `.agents`, `.continue`,
  `.firebase`, `.specify`, `specs`, `.env*`.
- **Exception contrôlée** : `.specify/**` et `specs/**` sont lus uniquement pour
  le matching, jamais documentés comme code.
- **Secrets** : `.env*`, `.git/**`, `.firebase/**` ne sont jamais lus ; aucune
  valeur sensible n'est reproduite.
- **Pas d'invention** : une règle non prouvée est `unverifiable`, pas
  `implemented`.
- **Traçabilité** : chaque affirmation factuelle cite un fichier et une ligne.

## Régénération

L'agent régénère les documents en place. Les blocs suivants sont réservés à vos
annotations et sont préservés :

```md
<!-- human:start -->
Vos notes...
<!-- human:end -->
```

Le cache `.scan/` est ignoré par Git et peut être supprimé sans conséquence.

## Démarrage rapide

1. Lancer `/retro-doc`.
2. Lire `00-index.md`, puis `09-spec-match.md`.
3. Traiter les divergences de sévérité `blocker`/`high`.
4. Compléter `10-open-questions.md` avec les réponses métier.
5. Relancer `/spec-match` après toute évolution du code ou des specs.
