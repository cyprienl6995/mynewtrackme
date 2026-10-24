---
generated_by: retro-doc
generated_at: "2026-10-23T12:30:00Z"
source_commit: "9a004e0"
source_dirty: true
scope: "repository"
phase: "R"
---

# Qualité et tests — TrackMe

## 1. Outils et commandes

- Build : `npm run build` (Vite 8) → OK, bundle principal ~486 kB après code-splitting.
- Lint : `npm run lint` (ESLint 10 + react-hooks + react-refresh) → OK (0 erreur).
- Test : `npm run test` (Vitest 5) → 1 fichier, 9 tests passants.
- Preview : `npm run preview`.

## 2. Inventaire des tests

| Fichier | Framework | Cas | Assertions | Périmètre |
|---|---|---|---|---|
| `src/tests/unit/exerciseValidation.test.js` | Vitest | 9 | nom requis, répétitions/séries/poids ≥ 0 | validation exercice |

## 3. Couverture fonctionnelle observée

Les tests prouvent uniquement les règles de validation d'exercice. Aucune couverture des services Supabase, des composants, des flux, ni du matching spec.

## 4. Trous de test

| Règle/Spec | Test attendu | Présent ? | Preuve |
|---|---|---|---|
| RLS isolation (T013) | test d'intégration | non | — |
| Suppression exercice (T014-T016) | tests unitaires | non | — |
| Indicateurs programme (T026) | test unitaire | non | — |
| Indépendance session (T040) | test unitaire | non | — |
| Trigger clone (T041-T042) | test intégration | non | — |
| Immutabilité session (T052) | test intégration | non | — |
| Viewport mobile (T059) | test | non | — |
| Touch (T060) | test | non | — |

## 5. Qualité statique

- ESLint config : `eslint.config.js` (recommended + react-hooks + react-refresh).
- `globalIgnores` : dist, node_modules, build, coverage.
- Dettes visibles : fichiers très gros (Program.jsx 1175 lignes), duplication KPI, cache mémoire à invalidation manuelle.

## 6. Points chauds

- `src/pages/Program.jsx` (1175 lignes, 44 kB).
- `src/pages/Exercises.jsx` (837 lignes).
- `src/pages/Home.jsx` (316 lignes) avec logique d'agrégation importante.
- `src/components/MonthlyIntensityChart.jsx` (272 lignes, SVG).

## 7. Reproductibilité

- Prérequis : Node, `npm install`.
- Commandes exactes : `npm run lint`, `npm run test`, `npm run build`.
- Limites : pas de tests E2E, pas d'environnement Supabase de test, dépendance au projet Supabase réel.

## 8. Preuves

| Affirmation | Preuve |
|---|---|
| 9 tests passants | `npm run test` (vitest run) |
| Lint OK | `npm run lint` |
| Build OK | `npm run build` |

## 9. Notes humaines

<!-- human:start -->
<!-- Zone réservée aux annotations humaines. Ne pas écraser lors d'une régénération. -->
<!-- human:end -->
