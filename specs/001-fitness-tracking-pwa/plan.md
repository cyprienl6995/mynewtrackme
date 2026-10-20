# Implementation Plan: fitness-tracking-pwa

**Branch**: `001-fitness-tracking-pwa` | **Date**: 17/10/2026 | **Spec**: `specs/001-fitness-tracking-pwa/spec.md`

**Input**: Feature specification from `specs/001-fitness-tracking-pwa/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

Application web responsive (PWA) de suivi de musculation pour un utilisateur unique. Permet de gérer une bibliothèque d'exercices, créer et modifier des programmes d'entraînement, lancer des séances depuis ces programmes, et consulter l'historique. Réutilise le projet Supabase existant (schéma `public`, 5 tables fitness déjà peuplées, RLS activé) sans supprimer ni réinitialiser les données existantes. Interface mobile-first, française, installable sur écran d'accueil. Aucune capacité hors ligne ni synchronisation différée dans le périmètre initial.

## Technical Context

**Language/Version**: JavaScript (ES2022+, ESM) - projet Vite + React 19. TypeScript non impose (projet en JavaScript).

**Primary Dependencies**:
- `@supabase/supabase-js` ^2.118 : client Supabase (auth, requetes)
- `react` ^19.2, `react-dom` : framework UI
- `daisyui` ^5.7 + `tailwindcss` ^4.3 : composants UI et styles
- `lucide-react` ^1.59 : icones harmonisees
- `firebase` ^13 : SDK optionnel (page de diagnostic, config via env)
- Outil de build : Vite ^8 (`vite.config.js`), scripts `dev`/`build`/`preview`/`lint`/`test`.
- Tests : Vitest ^5 (`vitest run`).

**Testing**: Framework à définir. La constitution exige des tests automatisés sur règles métier, accès/authentification, intégration Supabase et parcours UI mobile critiques. Aucun framework spécifique n'est imposé dans le stack existant déclaré.

**Target Platform**: Navigateurs web (mobile + ordinateur), PWA installable

**Project Type**: Web application (PWA, frontend uniquement appelant Supabase directement)

**Performance Goals**: Aucune métrique chiffrée explicite dans la spec ou la constitution. Objectifs indicatifs à affiner : chargement initial < 3s sur 4G modéré, recherche < 500ms, sauvegarde < 1s, pas de défilement horizontal sur écran ≤ 375 px.

**Constraints**:
- Utilisateur unique, authentification email/mot de passe via Supabase existant
- Libellés en français
- Mobile-first, responsive, pas de défilement horizontal sur petit écran
- PWA installable, service worker ne doit pas servir de données privées au mauvais utilisateur
- Aucune table/colonne/RLS inventée ; inspection du schéma Supabase requise avant toute migration (FR-034)
- Aucune capacité hors ligne ni synchronisation différée
- Données protégées par RLS ; un utilisateur ne voit que ses propres données (FR-032, constitution I) — **RLS non encore vérifié en profondeur**
- Type de `user_id` : `text` dans les tables fitness (vs `uuid` dans `auth.users`) — lien à clarifier avant l'implémentation

**Scale/Scope**: Un seul utilisateur autorisé ; volume de données faible (11 programmes, 35 exercices, 55 occurrences, 162 sessions, 778 exercices de session déjà en base).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principe Constitution | Statut | Preuve / Justification |
|---|----------------------|--------|------------------------|
| I | Utilisateur unique, accès explicite, sécurité par défaut | PARTIEL | FR-032, auth email/mdp Supabase. **RLS non vérifié en profondeur** (politiques non inspectables via MCP). `user_id` est `text` dans les tables fitness, `uuid` dans `auth.users` — lien à clarifier. |
| II | Intégrité des données et invariants métier | PASS | FR-004/FR-005 (suppression bloquée si utilisé), FR-028 (séance indépendante du programme), FR-012 (catégorie vide pas stockée), clarifications Q1-Q2 (date de séance = created_at, pas de statut de clôture). |
| III | Fonctionnalités obligatoires | PASS | User Stories 1-5 couvrent bibliothèque, programmes, séances, historique, mobile. |
| IV | Expérience mobile-first, accessibilité, installabilité | PASS | FR-029 (responsive), FR-030 (PWA), User Story 5, libellés français, stack DaisyUI adapté. |
| V | Performance et résilience | PASS | FR-031 (états de chargement/sauvegarde), constitution V (recherche progressive, pas de requêtes redondantes). |
| VI | Qualité, tests et preuve de conformité | PARTIEL | SC-010 (tests automatisés), constitution VI. Framework de tests à définir. |
| VII | Maintenabilité, documentation, choix techniques | PASS | Plan technique produit, décisions documentées. Stack aligné sur l'existant (React, JavaScript, DaisyUI). |
| VIII | Migration sûre et respect de l'existant | PASS | FR-033 (pas de suppression/réinitialisation), FR-034 (inspection avant migration), aucune migration proposée. |

**Résultat du gate**: PASS avec réserves. Deux réserves nécessitent une résolution avant l'implémentation :
1. Inspection manuelle des politiques RLS réelles (non accessibles via MCP).
2. Clarification du lien entre `auth.users` (uuid) et `user_id` (text) des tables fitness.

## Project Structure

### Documentation (this feature)

```text
specs/001-fitness-tracking-pwa/
├── spec.md              # Spécification fonctionnelle (/speckit.specify)
├── plan.md              # Ce fichier (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   └── supabase-api.md  # Contrat d'intégration avec Supabase existant
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

Structure reelle du projet (implementee) :

```text
src/
  App.jsx
  components/   (ExerciseList, ExerciseSearch, ExerciseDetail, ProgramEntryRow, ProgramExerciseSelector, ProgramList, SessionEntryRow, SessionExerciseAdder)
  pages/        (Home, Exercises, Program, Session, Sessions, History, Login, FirebaseTest)
  services/     (supabaseClient, auth, exerciseService, programService, sessionService, firebaseConfig, supabaseQuery)
  lib/          (validation, categories, errorDisplay, theme, userIdHandling)
  styles/       (responsive.css)
public/
  manifest.json, sw.js
```

**Structure Decision**: À confirmer selon l'emplacement réel du code source frontend dans le dépôt. Aucun fichier de build n'a été trouvé à la racine lors de l'inspection.

## Complexity Tracking

> Aucune violation de constitution à justifier. Tous les gates passent avec deux réserves listées ci-dessus (RLS, lien uuid/text user_id).

---

## Phase 0: Outline & Research

### Unknowns to resolve (NEEDS CLARIFICATION from Technical Context)

1. **Lien auth.users (uuid) ↔ user_id (text)** — Comment l'application récupère-t-elle l'identifiant utilisateur pour filtrer les tables fitness ? Une table de correspondance ou une conversion est-elle nécessaire ?
2. **Politiques RLS réelles** — Le contenu exact des politiques RLS sur les 5 tables fitness n'a pas pu être inspecté via MCP. Vérification manuelle obligatoire.
3. **Framework de tests** — Aucun framework de tests n'est spécifié dans le stack existant déclaré. À choisir (ex. Vitest, Jest, Playwright).
4. **Outil de build** — Aucun fichier `package.json` / `vite.config.*` / `tsconfig.json` trouvé à la racine. Vite n'est pas remplacé s'il est déjà utilisé ; il n'est pas non plus imposé.

### Research tasks

| Task | Description |
|------|-------------|
| Research user_id mapping (auth.users uuid ↔ fitness tables text) | Déterminer comment lier l'authentification Supabase aux tables fitness qui utilisent `user_id` en text. |
| Research RLS policies inspection | Inspecter manuellement les politiques RLS sur les 5 tables fitness via l'interface Supabase ou SQL. |
| Research testing strategy for Supabase-integrated PWA | Déterminer le framework de tests et la couverture requise (règles métier, accès/auth, intégration Supabase, parcours UI mobile). |
| Research build tool for existing React/JavaScript/DaisyUI project | Confirmer l'outil de build actuel (Vite, Webpack, Parcel, ou autre) et l'aligner sur le plan. |

### Consolidated findings (research.md)

Voir `specs/001-fitness-tracking-pwa/research.md` généré précédemment. À mettre à jour après résolution des 4 unknowns ci-dessus.

---

## Phase 1: Design & Contracts

### Data Model

Voir `specs/001-fitness-tracking-pwa/data-model.md` généré ci-dessus (aligné sur le schéma Supabase réel).

### Interface Contracts

Voir `specs/001-fitness-tracking-pwa/contracts/supabase-api.md` généré ci-dessus (noms de tables/colonnes réels).

### Quickstart Validation Guide

Voir `specs/001-fitness-tracking-pwa/quickstart.md` généré précédemment (scénarios de validation SC-A à SC-E).

### Re-evaluation of Constitution Check post-design

Tous les gates de la constitution restent satisfaits avec les deux réserves identifiées (RLS non inspecté, lien uuid/text user_id non clarifié). Aucun nouveau conflit n'a été introduit. Le data model respecte FR-033 (pas de suppression de données existantes), FR-034 (inspection du schéma Supabase effectuée, aucune migration proposée), et les invariants de la constitution II (catégorie vide non stockée, séance indépendante du programme, suppression d'exercice bloquée si utilisé).

---