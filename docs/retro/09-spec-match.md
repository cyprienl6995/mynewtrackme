---
generated_by: retro-doc
generated_at: "2026-10-23T12:30:00Z"
source_commit: "9a004e0"
source_dirty: true
scope: "repository"
phase: "M"
---

# Matching Spec Kit — TrackMe

## 1. Méthode et périmètre

- Sources : `specs/001-fitness-tracking-pwa/*` (spec, data-model, contracts, plan, tasks, checklists), `.specify/memory/constitution.md`.
- Templates (`.specify/templates/*`) traités comme `not-applicable`.
- Code : 56 fichiers scannés, 40 source/config/test/style couverts.
- Vérification : `verify-match.mjs` → OK (0 erreur, 0 avertissement).

## 2. Sources analysées

| Document | Type | Exigences | Rôle |
|---|---|---|---|
| specs/.../spec.md | spec | 40 FR + 12 SC + 7 US | intention fonctionnelle |
| specs/.../data-model.md | data-model | tables, RLS, trigger | intention données |
| specs/.../contracts/supabase-api.md | contract | opérations, filtres | intention intégration |
| specs/.../plan.md | plan | stack, structure | intention technique |
| specs/.../tasks.md | tasks | 82 tâches (20 ouvertes) | plan de livraison |
| .specify/memory/constitution.md | constitution | 8 principes | principes |

## 3. Synthèse

| Statut | Nombre |
|---|---|
| implemented | 39 |
| partial | 5 |
| missing | 0 |
| divergent | 0 |
| unverifiable | 12 |
| not-applicable | 3 |

Confiance : high 28, medium 24, low 7. Exigences : 52, user stories : 7, tâches ouvertes réconciliées : 23/23.

## 4. Matrice des exigences

Voir `spec-match.json` → `items` (59 entrées : 7 US + 40 FR + 12 SC). Chaque entrée contient `claim`, `spec`, `code`, `tests`, `status`, `confidence`, `notes`.

Points notables :
- FR-038 (swipe) : `missing`.
- FR-020, FR-032 : `unverifiable` (trigger, RLS).
- FR-013, FR-027, FR-035, FR-040 : `partial`.
- FR-034 : `not-applicable`.
- SC-001..SC-009, SC-011, SC-012 : `unverifiable` (mesurables, pas de benchmark).
- SC-010 : `partial` (tests insuffisants).

## 5. Matrice des entités et du data model

Les 5 tables (`exercices`, `programs`, `programmes_join_exercices`, `sessions`, `exercices_session`) sont utilisées dans le code avec les colonnes attendues. Types/contraintes/RLS/trigger : `unverifiable` (pas de SQL dans le repo) — conforme à `references/spec-matching.md` §8.2.

## 6. Matrice des contrats

Opérations, filtres, erreurs documentés dans `docs/retro/04-integrations.md` tableau des opérations. Écarts : filtre `user_id` absent côté client (défense en profondeur) — documenté, RLS fait foi.

## 7. Réconciliation des tâches

23 tâches ouvertes réconciliées dans `spec-match.json` → `openTasks`. T076 (swipe) requalifiée `[ ]` (swipe retiré volontairement). T057, T058 (historique) ouvertes suite à la désactivation volontaire de la route. T013-T016, T026, T040-T042, T052-T058, T059-T060, T068-T069, T071-T072 ouvertes et absentes.

## 8. Contrôle constitutionnel

| Principe (constitution) | Statut | Preuve |
|---|---|---|
| Utilisateur unique, RLS, pas d'inscription publique | respecté | `auth.js`, `supabaseClient.js` |
| Intégrité des données (suppression bloquée, occurrences indépendantes, clone) | partiel | `exerciseService.js:142`, trigger non vérifiable |
| Fonctionnalités obligatoires (bibliothèque, programmes, séances, accueil) | respecté | pages correspondantes |
| Mobile-first, accessibilité, installabilité | partiel | responsive.css, manifest; tests mobile absents; swipe retiré (exception) |
| Performance et résilience (recherche progressive, erreurs conservées) | partiel | debounce 300 ms; erreurs secondaires masquées |
| Qualité et tests | partiel | 1 fichier / 9 tests; environnement test absent (exception) |
| Maintenabilité | partiel | fichiers très gros |
| Migration sûre | respecté | aucune migration dans le code |
| Exceptions acceptées | documentées | constitution.md § "Exceptions acceptées" |

## 9. Divergences

Voir `spec-match.json` → `divergences` (3 entrées) : DIV-002 (FirebaseTest inaccessible, medium), DIV-005 (sauvegarde explicite, low), DIV-006 (cache SW HTML, low). Les écarts DIV-001, DIV-003, DIV-004 ont été retirés suite à des décisions produit volontaires (historique désactivé, KPI programs incluant les archivés, swipe retiré).

## 10. Comportements non spécifiés

Voir `spec-match.json` → `unspecified` (6 entrées) : MonthlyIntensityChart, KPI Intensité, Transformer en programme, cache mémoire, scroll-to-top, page Firebase diagnostic.

## 11. Non vérifiables

13 exigences `unverifiable` (FR-020, FR-032 + 11 SC). Vérification nécessite : inspection SQL des policies/trigger/types, benchmarks de performance, tests E2E/tactiles, environnement Supabase de test.

## 12. Recommandations

Voir `spec-match.json` → `recommendations` (5 entrées) : REC-001 à REC-005.

## 13. Référence

Matrice machine : `docs/retro/spec-match.json`.

## 14. Notes humaines

<!-- human:start -->
<!-- Zone réservée aux annotations humaines. Ne pas écraser lors d'une régénération. -->
<!-- human:end -->
