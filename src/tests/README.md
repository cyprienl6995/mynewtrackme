# Dossier `src/tests/` — Tests automatisés

Ce dossier contient les tests unitaires et d'intégration de l'application, exécutés avec Vitest.

## Rôle

- Vérifier les règles métier (validation, suppression, indicateurs).
- Garantir l'absence de régression sur les fonctions critiques.
- Couvrir les exigences de test de la spécification (SC-010) et de la constitution (VI).

## Fichiers du dossier

| Fichier | Framework | Cas | Périmètre | Statut |
|---|---|---|---|---|
| `unit/exerciseValidation.test.js` | Vitest | 9 | Validation exercice : nom requis, répétitions/séries/poids ≥ 0 | ✅ Présent et passant |
| `unit/validation.test.js` | Vitest | 13 | validateName, validateNonNegative | ✅ Présent et passant |
| `unit/categories.test.js` | Vitest | 16 | CATEGORIES, getCategoryDisplay, getCategoryBadgeClass, isValidCategory | ✅ Présent et passant |
| `unit/goalMetrics.test.js` | Vitest | 26 | Indicateurs "2027 goal" : calcul series × répétitions, regroupement, bornes 2027, exclusions, valeurs nulles | ✅ Présent et passant |
| **Total** | | **64+** | | ✅ |

## Couverture observée

Les tests couvrent la validation d'exercice et de programme, les catégories fixes, et les indicateurs "2027 goal". Aucune couverture des services Supabase, des composants, des flux utilisateurs, ni du matching spec n'est présente aujourd'hui.

## Trous de test identifiés (selon rétro-doc)

| Règle / Spec | Test attendu | Présent ? |
|---|---|---|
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

## Commandes

```bash
npm run test     # Lance tous les tests (vitest run)
```

## Environnement de test

- Framework : Vitest 5.
- Aucun environnement Supabase de test configuré actuellement.
- Pas de tests E2E ni de tests tactiles/mobile.

## Documentation associée

- [Rétro-doc — Qualité et tests](`../docs/retro/07-quality-tests.md`) — inventaire des tests, trous de couverture, points chauds.
- [Spécification — Success Criteria SC-010](`../../specs/001-fitness-tracking-pwa/spec.md`) — exigence de tests automatisés.
- [Plan — Constitution VI](`../../specs/001-fitness-tracking-pwa/plan.md`) — exigence de preuves de conformité par les tests.

## Règles de bon usage

- Écrire les tests **avant** l'implémentation (TDD), ils doivent échouer initialement.
- Un test par règle métier critique.
- Jamais de test contre les données de production Supabase ; utiliser un projet de test dédié.
- Les tests d'intégration Supabase (RLS, trigger) nécessitent un environnement de test isolé (non encore configuré).
