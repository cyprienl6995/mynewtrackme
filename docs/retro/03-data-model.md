---
generated_by: retro-doc
generated_at: "2026-10-23T12:30:00Z"
source_commit: "9a004e0"
source_dirty: true
scope: "repository"
phase: "R"
---

# Modèle de données observé — TrackMe

## 1. Vue d'ensemble

Le code utilise 5 tables Supabase (noms observés dans les requêtes) : `exercices`, `programs`, `programmes_join_exercices`, `sessions`, `exercices_session`. Aucune migration dans le code. Types/contraintes proviennent des specs (`spec`), non vérifiables statiquement côté client.

## 2. Tables et colonnes observées

| Table | Colonnes lues/écrites | Preuves |
|---|---|---|
| `exercices` | id, name, description, muscle_group, repetitions, series, poids, user_id, created_at | `exerciseService.js:22-165` |
| `programs` | id, name, description, archive, user_id, created_at | `programService.js:29-123` |
| `programmes_join_exercices` | id, programme_id, exercice_id, series, poids, repetitions, position, category, user_id, created_at | `programService.js:134-215` |
| `sessions` | id, name, notes, programme_id, user_id, created_at | `sessionService.js:14-75` |
| `exercices_session` | id, session_id, exercice_id, series, poids, repetitions, position, category, user_id, created_at, notes | `sessionService.js:82-158` |

## 3. Relations

```mermaid
erDiagram
  programs ||--o{ programmes_join_exercices : "programme_id"
  programs ||--o{ sessions : "programme_id"
  sessions ||--o{ exercices_session : "session_id"
  exercices ||--o{ programmes_join_exercices : "exercice_id"
  exercices ||--o{ exercices_session : "exercice_id"
```

Déduites des filtres `.eq('programme_id', ...)`, `.eq('session_id', ...)`, `.eq('exercice_id', ...)`.

## 4. Opérations par table

| Table | Lecture | Création | Mise à jour | Suppression | Filtres/ordre |
|---|---|---|---|---|---|
| `exercices` | `select *` | insert (user_id,...) | update by id+user_id | delete by id+user_id | order created_at desc; ilike name |
| `programs` | select (archive filter) | insert | update by id | — | order created_at desc |
| `programmes_join_exercices` | select by programme_id | insert | update by id | delete by id | order position asc |
| `sessions` | select all / by id | insert (trigger clone) | update by id+user_id | delete by id+user_id | order created_at desc |
| `exercices_session` | select by session_id | insert | update by id | delete by id | order position asc |

## 5. user_id et RLS

- Le code envoie `user_id = session.user.id` (UUID en text) à l'insertion (`createExercise`, `createProgram`, `addProgramEntry`, `launchSession`, `addSessionEntry`).
- Les lectures reposent sur la RLS (pas de filtre explicite côté client pour `exercices`, `programs`, `sessions`).
- Les policies réelles (selon specs/data-model) : `(auth.uid())::text = user_id` pour exercices/programs/sessions/exercices_session; sous-requête sur programs pour programmes_join_exercices.
- `Observé` : envoi de user_id et dépendance à la RLS. `Supposé/non vérifiable` : policies exactes (pas de SQL dans le repo).

## 6. Trigger et effets de bord

- Insertion dans `sessions` déclenche un trigger DB (`trg_create_exercises_for_session`) qui clone les entrées du programme source dans `exercices_session` (position, category, series, poids, repetitions, user_id).
- Le code client ne clone pas lui-même; il relit les entrées après lancement (`fetchSessionEntries`).
- Programme `EMPTY` (programme_id NULL) → aucune entrée créée (selon spec).
- Non vérifiable statiquement (pas de SQL dans le repo).

## 7. Invariants codés

- Nom non vide après trim (`src/lib/validation.js:1-30`).
- Valeurs numériques ≥ 0 (`src/lib/validation.js:32-45`).
- Catégories fixes + « Sans catégorie » pour vide (`src/lib/categories.js`).
- Suppression d'exercice bloquée si référencé dans `exercices_session` ou `programmes_join_exercices` (`exerciseService.js:142-180`).
- Indépendance programme/séance (lignes distinctes).

## 8. Contraintes absentes ou non vérifiables

- Types SQL exacts, nullable, FK, ON DELETE CASCADE, policies RLS, trigger : non vérifiables côté client (pas de SQL/migration dans le repo).
- Hypothèse documentée dans specs : « aucune migration nécessaire ».

## 9. Preuves

| Affirmation | Preuve |
|---|---|
| 5 tables utilisées | `exerciseService.js:22`, `programService.js:29`, `sessionService.js:26` |
| user_id envoyé à l'insert | `exerciseService.js:95`, `programService.js:155`, `sessionService.js:28` |
| Clone via trigger | `sessionService.js:14-33` (insert session uniquement) |

## 10. Notes humaines

<!-- human:start -->
<!-- Zone réservée aux annotations humaines. Ne pas écraser lors d'une régénération. -->
<!-- human:end -->
