---
generated_by: retro-doc
generated_at: "2026-10-23T12:30:00Z"
source_commit: "9a004e0"
source_dirty: true
scope: "repository"
phase: "R+M"
---
# Index rétro-documentation — TrackMe

## 1. Résumé exécutif

Application web PWA de suivi de musculation (mono-utilisateur, authentifié Supabase), construite avec React 19 + Vite 8 + Tailwind 4 + DaisyUI 5. Backend : projet Supabase existant (5 tables fitness, RLS). Firebase optionnel (diagnostic). L'application ne fonctionne pas hors ligne. L'implémentation couvre largement les specs (38 exigences `implemented`, 6 `partial`, 1 `missing`, 13 `unverifiable`, 1 `not-applicable`). 

## 2. Périmètre et exclusions

- Documenté : tout le dépôt hors dotfiles, dossiers générés (`dist`, `node_modules`, `build`, `coverage`), lockfiles, secrets, assets non applicatifs.
- Exclus : `.git`, `.opencode`, `.agents`, `.continue`, `.firebase`, `.specify`, `specs` (ces deux derniers lus pour le matching uniquement), `docs/retro/.scan`.
- `AUDIT.md`, `README.md`, `app-design/**` traités comme contexte, jamais comme preuve d'implémentation.

## 3. Sources de vérité

1. Code (comportement observé) > tests > specs pour le comportement.
2. Specs pour l'intention.
3. Documents existants pour le contexte.

## 4. Carte des documents

| Document                 | Contenu                      | Phase | Statut    |
| ------------------------ | ---------------------------- | ----- | --------- |
| `00-index.md`          | Porte d'entrée              | R+M   | généré |
| `01-inventory.md`      | Inventaire                   | R     | généré |
| `02-architecture.md`   | Architecture réelle         | R     | généré |
| `03-data-model.md`     | Modèle de données observé | R     | généré |
| `04-integrations.md`   | Intégrations et opérations | R     | généré |
| `05-flows.md`          | Parcours utilisateur         | R     | généré |
| `06-modules.md`        | Modules et composants        | R     | généré |
| `07-quality-tests.md`  | Qualité et tests            | R     | généré |
| `08-risks-debt.md`     | Risques et dette             | R     | généré |
| `09-spec-match.md`     | Matrice de traçabilité     | M     | généré |
| `10-open-questions.md` | Questions ouvertes           | R+M   | généré |
| `spec-match.json`      | Matrice machine              | M     | généré |

## 5. Chiffres clés

- Fichiers scannés : 56 (source 35, config 5, documentation 7, asset 5, style 3, test 1).
- Lignes : 6611.
- Exigences : 52 (40 FR + 12 SC), 7 user stories, 82 tâches (20 ouvertes).
- Statuts matching : implemented 38, partial 6, missing 1, unverifiable 13, not-applicable 1.
- Divergences : 3. Comportements non spécifiés : 6.

## 6. Comment rafraîchir

- `/retro-doc` (workflow complet) ou relancer :
  - `node .opencode/skills/retro-documentation/scripts/scan-code.mjs`
  - `node .opencode/skills/retro-documentation/scripts/scan-specs.mjs`
  - `node .opencode/skills/retro-documentation/scripts/verify-match.mjs`

## 7. Notes humaines

<!-- human:start -->

<!-- Zone réservée aux annotations humaines. Ne pas écraser lors d'une régénération. -->

<!-- human:end -->
