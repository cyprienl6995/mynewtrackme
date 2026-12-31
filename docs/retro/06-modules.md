---
generated_by: retro-doc
generated_at: "2026-10-23T12:30:00Z"
source_commit: "9a004e0"
source_dirty: true
scope: "repository"
phase: "R"
---

# Modules et composants — TrackMe

## 1. Carte des modules

```
src/
├── App.jsx, main.jsx
├── components/  (EntryRow, Exercise*, Layout, ProgramList, ProgramActionsBar,
│                ProgramEntriesTable, ProgramExerciseSelector, ProgramFormModal,
│                Session*, Skeletons, MonthlyIntensityChart)
├── contexts/    (AuthContext)
├── lib/         (categories, cacheStore, errorDisplay, goalMetrics, metrics,
│                modal, theme, useEscapeKey, userIdHandling, validation)
├── pages/       (Exercises, FirebaseTest, History, Home, Login, Program, Session, Sessions)
├── services/    (auth, exerciseService, firebaseConfig, programService, sessionService,
│                supabaseClient, supabaseQuery)
├── styles/      (responsive.css)
└── tests/unit/  (categories.test.js, exerciseValidation.test.js, goalMetrics.test.js,
                  validation.test.js)
public/          (manifest.json, sw.js, assets)
```

## 2. Table des modules (services)

| Chemin | Responsabilité | API publique | Effets de bord | Preuve |
|--------|---------------|--------------|----------------|--------|
| `src/services/supabaseClient.js` | Client Supabase singleton avec timeout | `supabase` | réseau | `supabaseClient.js` |
| `src/services/auth.js` | Auth + cache user id (30s) | signIn, signOut, getSession, onAuthStateChange, getCachedUserId, clearCachedUserId | réseau, cache | `auth.js` |
| `src/services/exerciseService.js` | CRUD exercices + pagination | fetch/search/create/update/delete + *Page variants | réseau, cache | `exerciseService.js` |
| `src/services/programService.js` | CRUD programmes + indicateurs + duplication | fetch/create/update/archive/entries/add/update/remove/compute*/fetchAll/createFromSession | réseau, cache | `programService.js` |
| `src/services/sessionService.js` | CRUD séances | launch/fetch/update/delete + entries + fetchAll | réseau, cache | `sessionService.js` |
| `src/services/firebaseConfig.js` | Config Firebase optionnelle | firebaseConfig, isFirebaseConfigured | — | `firebaseConfig.js` |

## 3. Table des modules (lib)

| Chemin | Responsabilité | API publique | Effets de bord | Preuve |
|--------|---------------|--------------|----------------|--------|
| `src/lib/cacheStore.js` | Cache mémoire centralisé (TTL, invalidation ciblée) | get, set, invalidate, invalidatePattern, clear | mémoire | `cacheStore.js` |
| `src/lib/categories.js` | Liste fixe des 4 catégories + affichage | CATEGORIES, getCategoryDisplay, getCategoryBadgeClass, isValidCategory | — | `categories.js` |
| `src/lib/goalMetrics.js` | Indicateurs "2027 goal" (tractions, séances) | computeTractionReps2027, countGoalSessions, GOAL_PROGRAM_IDS | — | `goalMetrics.js` |
| `src/lib/metrics.js` | Métriques d'entraînement partagées | entrySeries, entryReps, entryTonnage, computeIntensity, aggregateEntries | — | `metrics.js` |
| `src/lib/validation.js` | Validation exercice et programme | validateName, validateNonNegative, validateExercise, validateProgram, MUSCLE_GROUPS | — | `validation.js` |
| `src/lib/theme.js` | Gestion du thème clair/sombre | getCurrentTheme, setTheme, THEMES | localStorage | `theme.js` |

## 4. Composants UI

| Composant | Rôle | Props principales | Preuve |
|-----------|------|-------------------|--------|
| `EntryRow` | Ligne d'entrée d'exercice partagée (programme ou séance) | entry, exercise, context, onUpdate, onRemove, onMoveUp, onMoveDown | `EntryRow.jsx` |
| `Layout` | Shell, nav, dock, thème, install PWA | — | `Layout.jsx` |
| `ProgramList` | Liste des programmes, onglets Actifs/Archivés, navigation flèches | programs, viewMode, currentIndex, onViewModeChange, onGoPrevious, onGoNext | `ProgramList.jsx` |
| `ProgramActionsBar` | Barre d'actions d'un programme (lancer, modifier, archiver, créer) | isArchived, onLaunch, onEdit, onArchive, onUnarchive, onCreate | `ProgramActionsBar.jsx` |
| `ProgramEntriesTable` | Tableau des exercices d'un programme | entries, findExercise, onMoveUp, onMoveDown, onEdit | `ProgramEntriesTable.jsx` |
| `ProgramFormSection` | Regroupe les modales de programme (créer, modifier, ajouter exercice, archiver) | modals, forms, handlers, exercises, archiveConfirmMessage | `ProgramFormSection.jsx` |
| `ProgramEntryModals` | Regroupe les modales d'entrée (éditer, confirmer retrait) | modals, entry, handlers | `ProgramEntryModals.jsx` |
| `ProgramHeader` | En-tête hero de la page Programmes | title, subtitle | `ProgramHeader.jsx` |
| `ProgramKPI` | Grille des 5 indicateurs KPI | indicators | `ProgramKPI.jsx` |
| `ProgramExerciseSelector` | Sélecteur d'exercices pour ajouter à un programme | exercises, onSelect | `ProgramExerciseSelector.jsx` |
| `ProgramFormModal` | Modal création/édition programme | open, mode, form, onChange, onSubmit, onClose | `ProgramFormModal.jsx` |
| `SessionExerciseAdder` | Ajout d'exercice à une séance | exercises, onSelect, onClose | `SessionExerciseAdder.jsx` |
| `MonthlyIntensityChart` | Graphique intensité mensuelle (SVG) | data, averages | `MonthlyIntensityChart.jsx` |
| `Skeletons` | Squelettes de chargement par écran | — | `Skeletons.jsx` |

## 5. Duplications et couplages (post-optimisation)

- ✅ `EntryRow.jsx` remplace `ProgramEntryRow.jsx` et `SessionEntryRow.jsx` (déduplication ~370 lignes → ~200)
- ✅ `ProgramList.jsx` extrait des onglets de `Program.jsx`
- ✅ `cacheStore.js` centralise les caches mémoire (remplace les caches dispersés par service)
- ⚠️ `Program.jsx` reste monolithique (1071 lignes) — découpage à planifier
- ⚠️ `Exercises.jsx` reste monolithique (~837 lignes) — découpage à planifier
- ⚠️ `Home.jsx` contient une logique d'agrégation importante — extraction possible

## 6. Preuves

- Lint : 0 erreur (`npm run lint`)
- Tests : 72 tests unitaires passants (`npm run test`)
- Build : production OK (`npm run build`)

## 7. Notes humaines

<!-- human:start -->
<!-- Zone réservée aux annotations humaines. Ne pas écraser lors d'une régénération. -->
<!-- human:end -->