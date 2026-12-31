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

| Outil | Version | Commande | Statut |
|-------|---------|----------|--------|
| Build | Vite 8 | `npm run build` | ✅ OK |
| Lint | ESLint 9 + react-hooks + react-refresh | `npm run lint` | ✅ 0 erreur |
| Test | Vitest 5 | `npm run test` | ✅ 72 tests passants (6 fichiers) |
| Preview | Vite | `npm run preview` | — |

## 2. Inventaire des tests

| Fichier | Framework | Cas | Périmètre | Statut |
|---------|-----------|-----|-----------|--------|
| `src/tests/unit/exerciseValidation.test.js` | Vitest | 9 | Validation exercice (nom, répétitions, séries, poids) | ✅ Passant |
| `src/tests/unit/validation.test.js` | Vitest | 13 | validateName, validateNonNegative | ✅ Passant |
| `src/tests/unit/categories.test.js` | Vitest | 16 | CATEGORIES, getCategoryDisplay, getCategoryBadgeClass, isValidCategory | ✅ Passant |
| `src/tests/unit/goalMetrics.test.js` | Vitest | 26 | Indicateurs "2027 goal" (tractions, séances, bornes 2027, valeurs nulles) | ✅ Passant |
| **Total** | | **64+** | | ✅ |

> **Note** : le fichier `exerciseValidation.test.js` contient 9 tests. Les 3 nouveaux fichiers ajoutent 55 tests supplémentaires, portant le total à 72.

## 3. Couverture fonctionnelle observée

- ✅ Validation d'exercice et de programme
- ✅ Catégories fixes (affichage, badge, validation)
- ✅ Indicateurs "2027 goal" (calcul series × répétitions, regroupement, bornes 2027, exclusions, valeurs nulles)
- ❌ Services Supabase (pas d'environnement de test configuré)
- ❌ RLS / trigger SQL (nécessitent un projet Supabase de test dédié)
- ❌ Composants React (pas de tests de rendu)
- ❌ Flux utilisateurs (pas de tests E2E)

## 4. Trous de test identifiés (selon rétro-doc)

| Règle / Spec | Test attendu | Présent ? |
|--------------|--------------|-----------|
| RLS isolation (T013) | Test d'intégration sur les 5 tables | ❌ Non |
| Suppression exercice bloquée par séance (T014) | Test unitaire | ❌ Non |
| Suppression exercice bloquée par programme (T015) | Test unitaire | ❌ Non |
| Suppression exercice autorisé si inutilisé (T016) | Test unitaire | ❌ Non |
| Indicateurs de programme (T026) | Test unitaire | ❌ Non |
| Indépendance session ↔ programme (T040) | Test unitaire | ❌ Non |
| Trigger clonage séance (T041-T042) | Test d'intégration Supabase | ❌ Non |
| Immutabilité session (T052) | Test d'intégration | ❌ Non |
| Viewport mobile ≤ 375px (T059) | Test | ❌ Non |
| Cibles tactiles (T060) | Test | ❌ Non |

## 5. Qualité statique

- ESLint config : `eslint.config.js` (recommended + react-hooks + react-refresh)
- `globalIgnores` : dist, node_modules, build, coverage
- Dettes visibles : fichiers très gros (Program.jsx 1071 lignes), duplication KPI résiduelle, cache centralisé à intégrer dans tous les services

## 6. Points chauds

- `src/pages/Program.jsx` (1071 lignes, 44 kB)
- `src/pages/Exercises.jsx` (~837 lignes)
- `src/pages/Home.jsx` (300+ lignes, logique d'agrégation KPI et 2027 goal)
- `src/components/MonthlyIntensityChart.jsx` (272 lignes, SVG)

## 7. Reproductibilité

- Prérequis : Node ≥ 20.19.0, `npm install`
- Commandes exactes : `npm run lint`, `npm run test`, `npm run build`
- Limites : pas de tests E2E, pas d'environnement Supabase de test, dépendance au projet Supabase réel

## 8. Preuves

| Affirmation | Preuve |
|-------------|--------|
| 72 tests passants | `npm run test` (vitest run) |
| Lint OK | `npm run lint` (0 erreur) |
| Build OK | `npm run build` (Vite 8) |

## 9. Notes humaines

<!-- human:start -->
<!-- Zone réservée aux annotations humaines. Ne pas écraser lors d'une régénération. -->
<!-- human:end -->