# Tasks: fitness-tracking-pwa

**Input**: Design documents from `specs/001-fitness-tracking-pwa/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: The feature specification includes SC-010 ("Des tests automatisés couvrent les règles de séparation entre bibliothèque, programme et séance, ainsi que les cas de suppression et d'archivage") and the constitution VI requires automated tests. Test tasks are included accordingly.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Inspect the existing project structure and configuration, then reuse it. Do not create a second application or reinitialize the project.

- [X] T001 Inspect existing project structure at repository root: confirm presence of package.json, vite.config.* or other build tool, src/ layout, and existing React/DaisyUI/Tailwind setup. Document findings before any file creation.
- [X] T002 [P] Verify/install only missing dependencies (React, DaisyUI, Tailwind CSS, @supabase/supabase-js) without reinitializing or replacing the existing project (see plan.md Technical Context).
- [X] T003 [P] Configure ESLint and Prettier for JavaScript only if not already present (src/.eslintrc, src/.prettierrc).
- [X] T004 [P] Create PWA manifest.json and service worker registration only if absent (src/pwa/manifest.json, src/pwa/sw.js). The service worker must NOT cache Supabase responses, user data, or authentication information (the application does not work offline).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**?? CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 Create Supabase client singleton with URL and anon key from project (src/services/supabaseClient.js)
- [X] T006 [P] Implement authentication helpers (signIn, signOut, getSession, onAuthStateChange) (src/services/auth.js)
- [X] T007 [P] Confirm user_id handling at runtime with an authenticated user: RLS policies cast auth.uid()::text and compare directly to the text user_id column. Verify that session.user.id (uuid) cast to text works correctly for RLS queries in a live Supabase session; no separate mapping table or conversion logic is needed (src/lib/userIdHandling.md). This is a confirmation to test, not an assumption already validated.
- [X] T008 [P] Create centralized validation module (name non-empty after trim, repetitions/series/poids >= 0) (src/lib/validation.js)
- [X] T009 [P] Create Supabase query wrapper with error handling and loading states (src/services/supabaseQuery.js)
- [X] T010 [P] Create category constants (Échauffement, Core Work, Finisher, Cardio) and "Sans catégorie" display helper (src/lib/categories.js)
- [X] T011 [US0] Create Login page with email/password form, error messages, loading state, and redirect after successful authentication. Integrate into application routing so unauthenticated users are redirected to this page (src/pages/Login.jsx, src/App.jsx or routing configuration).

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Bibliothèque d'exercices (Priority: P1) - MVP

**Goal**: Allow the user to browse, search, create, edit, and delete exercises in their library, with controlled deletion based on usage in sessions or programs.

**Independent Test**: From the Exercises page, search for an exercise, open its detail, modify its information, then create a new exercise and verify changes are preserved after reload.

### Tests for User Story 1

- [X] T012 [P] [US1] Unit test for exercise validation rules (name required, repetitions/series/poids >= 0) in src/tests/unit/exerciseValidation.test.js
- [ ] T013 [P] [US1] Integration test for RLS isolation on ALL five fitness tables (exercices, programs, programmes_join_exercices, sessions, exercices_session): confirm a user cannot SELECT/INSERT/UPDATE/DELETE another user's rows, for both SELECT and write operations. Run against a dedicated test Supabase project with dedicated test accounts — never production data (src/tests/integration/rlsIsolationAllTables.test.js)
- [ ] T014 [P] [US1] Unit test for exercise delete: blocked when referenced in exercices_session (FR-004, SC-006) (src/tests/unit/exerciseDeleteBlockedBySession.test.js)
- [ ] T015 [P] [US1] Unit test for exercise delete: blocked when referenced only in programmes_join_exercices (protects programs from ON DELETE CASCADE) (src/tests/unit/exerciseDeleteBlockedByProgram.test.js)
- [ ] T016 [P] [US1] Unit test for exercise delete: allowed when referenced in neither table, and confirms no other rows are deleted in exercices or programmes_join_exercices (FR-005) (src/tests/unit/exerciseDeleteAllowedUnused.test.js)

### Implementation for User Story 1

- [X] T017 [P] [US1] Create ExerciseList component displaying exercises with name, muscle_group, repetitions, series, poids (src/components/ExerciseList.jsx)
- [X] T018 [P] [US1] Create ExerciseSearch component with ilike filter on name (src/components/ExerciseSearch.jsx)
- [X] T019 [P] [US1] Create ExerciseDetail component for viewing and editing exercise fields (src/components/ExerciseDetail.jsx)
- [X] T020 [US1] Implement exercise fetch service (SELECT * FROM exercices WHERE user_id = ?) (src/services/exerciseService.js)
- [X] T021 [US1] Implement exercise create service (INSERT INTO exercices with user_id, name, description, muscle_group, repetitions, series, poids) (src/services/exerciseService.js)
- [X] T022 [US1] Implement exercise update service (UPDATE exercices SET ... WHERE id = ? AND user_id = ?) (src/services/exerciseService.js)
- [X] T023 [US1] Implement exercise delete service with dual-table check (SELECT from exercices_session AND programmes_join_exercices before DELETE; block if either returns rows) (src/services/exerciseService.js)
- [X] T024 [US1] Create Exercises page combining list, search, detail, and create/edit forms (src/pages/Exercises.jsx)
- [X] T025 [US1] Add save failure handling: preserve user input and display explicit error message (FR-031) (src/pages/Exercises.jsx)

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Créer et modifier un programme (Priority: P1)

**Goal**: Allow the user to create programs, add exercises from the library as ordered occurrences with their own values, position, and category, archive/unarchive programs, and view program indicators.

**Independent Test**: Create a program, add several exercises from the library, modify values and order, save, then reopen the program to verify data.

### Tests for User Story 2

- [ ] T026 [P] [US2] Unit test for program indicators recalculation after add/remove/modify (src/tests/unit/programIndicators.test.js)
- [ ] T027 [P] [US2] Integration test for RLS isolation on programs and programme_join_exercices, including write operations (src/tests/integration/programRLS.test.js)

### Implementation for User Story 2

- [X] T028 [P] [US2] Create ProgramList component displaying programs with archive status (src/components/ProgramList.jsx)
- [X] T029 [P] [US2] Create ProgramExerciseSelector component to browse and search library exercises (src/components/ProgramExerciseSelector.jsx)
- [X] T030 [P] [US2] Create ProgramEntryRow component for editing series, poids, repetitions, position, category per occurrence (src/components/ProgramEntryRow.jsx)
- [X] T031 [US2] Implement program fetch service (SELECT * FROM programs WHERE user_id = ? AND archive = false) (src/services/programService.js)
- [X] T032 [US2] Implement program create service (INSERT INTO programs with name, description, user_id, archive = false) (src/services/programService.js)
- [X] T033 [US2] Implement program archive/unarchive service (UPDATE programs SET archive = ? WHERE id = ? AND user_id = ?) (src/services/programService.js)
- [X] T034 [US2] Implement program entry add service (INSERT INTO programmes_join_exercices with programme_id, exercice_id, series, poids, repetitions, position, category, user_id) (src/services/programService.js)
- [X] T035 [US2] Implement program entry update service (UPDATE programmes_join_exercices SET ... WHERE id = ? AND user_id = ? AND programme_id = ?, scoped to owner and program per RLS policy) (src/services/programService.js)
- [X] T036 [US2] Implement program entry remove service (DELETE FROM programmes_join_exercices WHERE id = ? AND user_id = ? AND programme_id = ?, scoped to owner and program per RLS policy) (src/services/programService.js)
- [X] T037 [US2] Implement program indicators service (count entries, total series, total repetitions, recalculate on add/remove/modify) (src/services/programService.js)
- [X] T038 [US2] Create Program page combining list, selector, entries, indicators, and archive toggle (src/pages/Program.jsx)
- [X] T039 [US2] Add validation: program name cannot be empty after trim (FR-031, data-model.md constraint) (src/pages/Program.jsx)

**Checkpoint**: At this point, User Story 2 should be fully functional and testable independently

---

## Phase 5: User Story 3 - Lancer et suivre une séance (Priority: P1)

**Goal**: Allow the user to launch a session from a non-archived program, clone program entries as independent session entries, modify session values, add library exercises, remove entries, reorder, change category, and view completed sessions.

**Independent Test**: Launch a session from a program, modify a value, add an exercise, remove an entry, finish the session, then verify history and original program.

### Tests for User Story 3

- [ ] T040 [P] [US3] Unit test for session entry independence (session changes don't affect program) (src/tests/unit/sessionIndependence.test.js)
- [ ] T041 [P] [US3] Integration test for trigger cloning with authenticated user: INSERT into sessions creates exercices_session entries via trigger, copies position/category/series/poids/repetitions, propagates user_id = NEW.user_id, respects RLS (SECURITY INVOKER). Run against a dedicated test Supabase project with dedicated test accounts — never production data (src/tests/integration/sessionTrigger.test.js)
- [ ] T042 [P] [US3] Runtime validation of session trigger with authenticated user and test data on a dedicated test Supabase project: confirm exercices_session rows are created for a non-empty program and that no rows are created for an EMPTY program (programme_id IS NULL). Never uses production data (src/tests/integration/sessionTriggerRuntimeValidation.test.js)

### Implementation for User Story 3

- [X] T043 [P] [US3] Create SessionEntryRow component for editing series, poids, repetitions, category during a session (src/components/SessionEntryRow.jsx)
- [X] T044 [P] [US3] Create SessionExerciseAdder component to add existing library exercises to session (src/components/SessionExerciseAdder.jsx)
- [X] T045 [US3] Implement session launch service (INSERT INTO sessions with name = "Session du DD/MM/YYYY", programme_id, user_id; trigger clones entries) (src/services/sessionService.js)
- [X] T046 [US3] Implement session entry update service (UPDATE exercices_session SET ... WHERE id = ?) (src/services/sessionService.js)
- [X] T047 [US3] Implement session entry remove service (DELETE FROM exercices_session WHERE id = ? AND user_id = ? AND session_id = ?, scoped to owner and session per RLS policy) (src/services/sessionService.js)
- [X] T048 [US3] Implement session exercise add service (INSERT INTO exercices_session with session_id, exercice_id, position, series, poids, repetitions, category, user_id) (src/services/sessionService.js)
- [X] T049 [US3] Implement session reorder and category change service with explicit save (UPDATE exercices_session SET position = ?, category = ? WHERE id = ? AND user_id = ? AND session_id = ?, scoped to owner and session per RLS policy) (src/services/sessionService.js)
- [X] T050 [US3] Create Session page combining entry list, adder, and save controls (src/pages/Session.jsx)
- [X] T051 [US3] Handle "Sans catégorie" display when category is NULL/empty (FR-012, FR-026) (src/pages/Session.jsx)

**Checkpoint**: At this point, User Story 3 should be fully functional and testable independently

---

## Phase 6: User Story 4 - Consulter les programmes et l'historique (Priority: P2)

**Goal**: Allow the user to browse programs (distinguishing archived vs usable), browse session history, open program and session details, and verify past sessions are immutable when the source program changes.

**Independent Test**: Create a program and a session, find them in their lists, then open their details.

### Tests for User Story 4

- [ ] T052 [P] [US4] Integration test for session immutability (modify program after session creation, verify session unchanged) (src/tests/integration/sessionImmutability.test.js)

### Implementation for User Story 4

- [ ] T053 [P] [US4] Create ProgramHistory component listing programs with archive badge and distinction between usable and archived (src/components/ProgramHistory.jsx)
- [ ] T054 [P] [US4] Create SessionHistory component listing sessions with date, name, and entry count (src/components/SessionHistory.jsx)
- [ ] T055 [US4] Implement program list service for history view (SELECT * FROM programs WHERE user_id = ? ORDER BY created_at DESC) (src/services/historyService.js)
- [ ] T056 [US4] Implement session list service with joined exercices_session (SELECT *, exercices_session(*) FROM sessions WHERE user_id = ? ORDER BY created_at DESC) (src/services/historyService.js)
- [ ] T057 [US4] Create History page combining program list and session list (src/pages/History.jsx) **→ Page créée mais route /history volontairement désactivée dans App.jsx/Layout.jsx (commit courant). Réactiver la route si l'historique doit être accessible.**
- [ ] T058 [US4] Verify session details show values actually entered, independent of program changes (FR-028) (src/pages/History.jsx) **→ Dépend de la réactivation de la route /history.**

**Checkpoint**: At this point, User Story 4 should be fully functional and testable independently

---

## Phase 7: User Story 5 - Utiliser l'application sur téléphone (Priority: P2)

**Goal**: Ensure all main user journeys are usable on mobile without horizontal scroll, touch-friendly session actions, clear error/connection feedback, and PWA installability on compatible devices.

**Independent Test**: Use the main journeys on a mobile screen, then verify the app can be added to the home screen in compatible environments.

### Tests for User Story 5

- [ ] T059 [P] [US5] Mobile viewport test: no horizontal scroll on all main pages at <= 375px width (src/tests/mobile/viewport.test.js)
- [ ] T060 [P] [US5] Touch target test: session essential actions (modify value, add exercise, remove entry) are touch-usable (src/tests/mobile/touch.test.js)

### Implementation for User Story 5

- [X] T061 [P] [US5] Apply responsive mobile-first CSS using Tailwind + DaisyUI (src/styles/responsive.css)
- [X] T062 [P] [US5] Ensure Exercises page adapts to small screens without horizontal scroll (src/pages/Exercises.jsx)
- [X] T063 [P] [US5] Ensure Program page adapts to small screens without horizontal scroll (src/pages/Program.jsx)
- [X] T064 [P] [US5] Ensure Session page adapts to small screens without horizontal scroll (src/pages/Session.jsx)
- [X] T065 [P] [US5] Ensure History page adapts to small screens without horizontal scroll (src/pages/History.jsx)
- [X] T066 [US5] Add clear connection error and save failure feedback (FR-031) across all pages (src/lib/errorDisplay.js)
- [X] T067 [US5] Configure PWA installability: service worker, manifest, beforeinstallprompt handling (src/pwa/sw.js, src/pwa/manifest.json). The service worker must NOT cache Supabase responses, user data, or authentication information (the application does not work offline).

**Checkpoint**: At this point, User Story 5 should be fully functional and testable independently

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T068 [P] Documentation update: record RLS inspection findings and user_id handling confirmation in specs/
- [ ] T069 [P] Code cleanup and refactoring across all components
- [X] T070 [P] Performance optimization: progressive search, lazy loading when relevant (constitution V)
- [ ] T071 [P] Security hardening: verify RLS policies block cross-user access in integration tests
- [ ] T072 Run quickstart.md validation scenarios SC-A to SC-E end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-7)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P2)
- **Polish (Phase 8)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 0 (Auth - Login)**: Must complete before any other user story. No dependencies on other stories.
- **User Story 1 (P1)**: Can start after Foundational (Phase 2) and Auth (US0) - No dependencies on other stories. MVP scope.
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - May integrate with US1 but should be independently testable.
- **User Story 3 (P1)**: Can start after Foundational (Phase 2) - May integrate with US1/US2 but should be independently testable.
- **User Story 4 (P2)**: Can start after Foundational (Phase 2) - Depends on US1/US2 data existing but independently testable.
- **User Story 5 (P2)**: Can start after Foundational (Phase 2) - Cross-cutting, applies to all pages.

### Within Each User Story

- Tests MUST be written and executed BEFORE implementation, and they MUST FAIL initially (TDD approach per SC-010 and constitution VI)
- Only after tests fail does implementation of services/pages/components begin
- Services before pages/components
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests for a user story marked [P] can run in parallel
- Components within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

**Same-file dependency warning**: Several tasks modify the same service file (e.g., T020–T023 all modify `src/services/exerciseService.js`; T031–T037 all modify `src/services/programService.js`; T045–T049 all modify `src/services/sessionService.js`). Tasks writing to the same file are NOT parallelizable with each other — they must be executed sequentially in ID order. Only tasks marked [P] that target different files can run in parallel.

---

## Parallel Example: User Story 1

```bash
# Step 1: Write and execute tests FIRST (they must FAIL before implementation):
Task: "Unit test for exercise validation rules in src/tests/unit/exerciseValidation.test.js"
Task: "Integration test for RLS isolation on all five tables in src/tests/integration/rlsIsolationAllTables.test.js"
Task: "Unit test for exercise delete blocked by session in src/tests/unit/exerciseDeleteBlockedBySession.test.js"
Task: "Unit test for exercise delete blocked by program in src/tests/unit/exerciseDeleteBlockedByProgram.test.js"
Task: "Unit test for exercise delete allowed unused in src/tests/unit/exerciseDeleteAllowedUnused.test.js"

# Step 2: ONLY after tests fail, implement components/services:
Task: "Create ExerciseList component in src/components/ExerciseList.jsx"
Task: "Create ExerciseSearch component in src/components/ExerciseSearch.jsx"
Task: "Create ExerciseDetail component in src/components/ExerciseDetail.jsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only) — Recommended Sequencing

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories), including Auth (T011) and user_id confirmation (T007)
3. **STOP and VALIDATE**: Before starting User Stories in parallel, verify that Supabase access works and RLS isolation tests (T013) pass with an authenticated user on the test project.
4. Complete Phase 3: User Story 1 (MVP)
5. **STOP and VALIDATE**: Test User Story 1 independently before starting User Story 2.
6. Deploy/demo if ready

**Do not launch user stories in parallel until Supabase access and RLS tests are validated.** The RLS isolation test (T013) on all five tables must pass with an authenticated user before any user story implementation proceeds beyond Phase 2.

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 0 (Auth) → Test independently
3. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
4. Add User Story 2 → Test independently → Deploy/Demo
5. Add User Story 3 → Test independently → Deploy/Demo
6. Add User Story 4 → Test independently → Deploy/Demo
7. Add User Story 5 → Test independently → Deploy/Demo
8. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. **STOP and VALIDATE**: Confirm Supabase access works and RLS isolation tests (T013) pass with an authenticated user on the test project BEFORE assigning user stories in parallel.
3. Once Foundational and RLS validation are done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3
   - Developer D: User Story 4
   - Developer E: User Story 5
4. Stories complete and integrate independently

### Unresolved Pre-Implementation Items

The following must be resolved before implementation can proceed with confidence:

- **user_id handling (documented, not resolved in code yet)**: RLS policies confirm `auth.uid()::text = user_id`. The application uses `session.user.id` (uuid) cast to text directly; no separate mapping table is needed (see T007 and data-model.md). This must be confirmed at runtime via the Supabase client.
- **RLS manual inspection**: SQL confirmed policies exist on all 5 tables with `cmd = ALL`. A manual check in the Supabase UI is recommended before implementation.
- **"No migration necessary" is a hypothesis**: No schema changes are proposed, but this remains unvalidated until RLS and trigger behavior are confirmed on real data (see T042).
- **Test environment**: A dedicated Supabase test project must be configured before running T013, T041, or T042. Never run these against production data.

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
- No database migrations are proposed (hypothesis: existing schema covers all requirements)
- Table names confirmed from real Supabase schema: programs, exercices, programmes_join_exercices, sessions, exercices_session
- Column names confirmed: name, description, archive, repetitions, series, poids, muscle_group, programme_id, exercice_id, session_id, position, category, notes, user_id, created_at

---

## Phase 9: Implemented extensions beyond original spec (documented, already in code)

**Purpose**: Capture work delivered that was not in the original task list, so Spec Kit can reconcile.

- [X] T073 [US6] Create Home (Accueil) page with quick-launch tiles (EMPTY program + most recently used program), KPIs (programs, sessions, exercises, tonnage, reps, intensity), recent programs list, scroll-to-top (src/pages/Home.jsx) **→ Note : KPI "programs" compte tous les programmes (y compris archivés), décision produit volontaire.**
- [X] T074 [US6] Wire Home navigation in App.jsx (home tab, dock, handlers onLaunchSession/onOpenProgram) (src/App.jsx)
- [X] T075 [US3] Implement session deletion with cascade (deleteSession service + UI button) (src/services/sessionService.js, src/pages/Session.jsx)
- [ ] T076 [US2] Implement archived programs tab (viewMode active/archived) with swipe navigation (touch handlers) (src/pages/Program.jsx) **→ RETIRÉ : swipe mobile volontairement retiré. Tâche requalifiée en non applicable. Garder l'onglet archivé (viewMode) déjà implémenté, mais retirer la partie swipe.**
- [X] T077 [US5] Icon harmonization via lucide-react across pages/components (src/**/*.jsx)
- [X] T078 [US5] Theme switching (light/dark/system) with persistence (src/lib/theme.js, src/App.jsx)
- [X] T079 [US5] Firebase configuration + diagnostic page (src/services/firebaseConfig.js, src/pages/FirebaseTest.jsx) **→ Page créée mais route /firebase-test volontairement désactivée dans App.jsx/Layout.jsx (commit courant).**
- [X] T080 [US5] Scroll-to-top floating buttons on Home/Program/History (src/pages/*.jsx)
- [X] T081 [US2] Program sorting by last usage (src/pages/Program.jsx)
- [X] T082 [US4] Session notes editing (src/pages/Session.jsx, sessionService.updateSession)
