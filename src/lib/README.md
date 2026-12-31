# Dossier `src/lib/` — Utilitaires métier et bibliothèques internes

Ce dossier contient les fonctions pures et utilitaires partagées par plusieurs couches de l'application (validation, calculs d'indicateurs, catégories, thème, gestion des erreurs, identifiant utilisateur).

## Rôle

Centraliser la logique métier sans dépendance React ni accès direct à Supabase, afin qu'elle soit réutilisable et testable.

## Fichiers du dossier

| Fichier | Rôle | Exports principaux |
|---|---|---|
| `validation.js` | Règles de validation des formulaires (nom requis, nombres ≥ 0) et liste des groupes musculaires. | `validateName`, `validateNonNegative`, `validateExercise`, `validateProgram`, `MUSCLE_GROUPS` |
| `metrics.js` | Formules de calcul des indicateurs d'entraînement (tonnage, répétitions, séries, intensité). Source unique de vérité. | `entrySeries`, `entryReps`, `entryTonnage`, `computeIntensity`, `aggregateEntries` |
| `categories.js` | Liste fixe des catégories d'entrée (Échauffement, Core Work, Finisher, Cardio) et helpers d'affichage. | `CATEGORIES`, `getCategoryDisplay`, `getCategoryBadgeClass`, `isValidCategory` |
| `goalMetrics.js` | Indicateurs "2027 goal" : calcul des répétitions de tractions (series × répétitions) et comptage des séances pour les programmes 315, 316, 317, avec filtrage sur l'année 2027. | `computeTractionReps2027`, `countGoalSessions`, `GOAL_PROGRAM_IDS`, `TRACTION_EXERCISE_NAMES` |
| `cacheStore.js` | Cache mémoire centralisé (TTL par entrée, invalidation ciblée ou par préfixe). Remplace les caches dispersés par service. | `get`, `set`, `invalidate`, `invalidatePattern`, `clear` |
| `theme.js` | Gestion du thème DaisyUI (clair / sombre / système) avec persistance `localStorage`. | `THEMES`, `getSystemTheme`, `applyTheme`, `initTheme`, `setTheme`, `resetToSystem`, `getCurrentTheme` |
| `errorDisplay.js` | Helpers d'affichage des erreurs (message utilisateur, détection d'erreur réseau). | `getErrorMessage`, `isNetworkError`, `connectionMessage` |

## Formules clés (`metrics.js`)

| Indicateur | Formule |
|---|---|
| Séries d'une entrée | `entry.series` (défaut 0) |
| Répétitions d'une entrée | `series × repetitions` |
| Tonnage d'une entrée | `poids × series × repetitions` |
| Intensité | `tonnage / repetitions` (0 si `repetitions = 0`) |
| Agrégation | Somme de count, series, reps, tonnage, intensity |

## Catégories fixes (`categories.js`)

| Catégorie | Badge DaisyUI | Affichage si vide |
|---|---|---|
| Échauffement | `badge-warning` | « Sans catégorie » |
| Core Work | `badge-primary` | |
| Finisher | `badge-error` | |
| Cardio | `badge-success` | |

> Aucune table `categories` n'est stockée en base. La valeur « Sans catégorie » est purement d'affichage ; en base, la colonne reste `NULL` ou vide.

## Thème (`theme.js`)

- Deux thèmes DaisyUI : `corporate` (clair) et `halloween` (sombre).
- Détection du thème système au premier chargement.
- Persistance du choix utilisateur dans `localStorage` sous la clé `trackme-theme`.
- La balise `<meta name="theme-color">` est mise à jour dynamiquement.

## Documentation associée

- [Documentation fonctionnelle — Gestion des logins](`../../../DOCUMENTATION_FONCTIONNELLE/01-gestion-des-logins.md`).
- [Documentation fonctionnelle — Gestion des indicateurs dans la vue home](`../../../DOCUMENTATION_FONCTIONNELLE/02-indicateurs-vue-home.md`).
- [Documentation fonctionnelle — Gestion des programmes](`../../../DOCUMENTATION_FONCTIONNELLE/03-gestion-des-programmes.md`).
- [Documentation fonctionnelle — Gestion des exercices](`../../../DOCUMENTATION_FONCTIONNELLE/04-gestion-des-exercices.md`).
- [Rétro-doc — Architecture](`../../docs/retro/02-architecture.md`) (sections "Thème et préférences", "Gestion des erreurs et feedback").

## Règles de bon usage

- Aucun fichier de ce dossier ne doit importer React ni appeler Supabase directement.
- Les fonctions de validation retournent un objet `{ valid, errors, data }` ou `{ valid, error, value }`.

