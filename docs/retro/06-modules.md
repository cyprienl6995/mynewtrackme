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
├── components/  (Exercise*, Layout, Program*, Session*, MonthlyIntensityChart)
├── contexts/    (AuthContext)
├── lib/         (categories, errorDisplay, theme, userIdHandling, validation)
├── pages/       (Exercises, FirebaseTest, History, Home, Login, Program, Session, Sessions)
├── services/    (auth, exerciseService, firebaseConfig, programService, sessionService, supabaseClient, supabaseQuery)
├── styles/      (responsive.css)
└── tests/unit/  (exerciseValidation.test.js)
public/          (manifest.json, sw.js, assets)
```

## 2. Table des modules (services)

| Chemin | Responsabilité | API publique | Effets de bord | Preuve |
|---|---|---|---|---|
| `src/services/supabaseClient.js` | Client Supabase | `supabase` | réseau | `supabaseClient.js:1-18` |
| `src/services/auth.js` | Auth + cache user id | signIn, signOut, getSession, onAuthStateChange, getCachedUserId, clearCachedUserId | réseau, cache | `auth.js:1-80` |
| `src/services/exerciseService.js` | CRUD exercices | fetch/search/create/update/delete | réseau, cache | `exerciseService.js:1-180` |
| `src/services/programService.js` | CRUD programmes + indicateurs + duplication | fetch/create/update/archive/fetchEntries/add/update/remove/compute*/fetchAll/createFromSession | réseau, cache | `programService.js:1-347` |
| `src/services/sessionService.js` | CRUD séances | launch/fetch/update/delete + entries + fetchAll | réseau, cache | `sessionService.js:1-230` |
| `src/services/firebaseConfig.js` | Config Firebase | firebaseConfig, isFirebaseConfigured | — | `firebaseConfig.js:1-20` |

## 3. Détail par domaine

- **lib** : `categories.js` (CATEGORIES, getCategoryDisplay, isValidCategory, getCategoryBadgeClass); `validation.js` (validateName, validateNonNegative, validateExercise, validateProgram, MUSCLE_GROUPS); `theme.js`; `errorDisplay.js`; `userIdHandling.js`.
- **contexts** : `AuthContext.jsx` (AuthProvider, useAuth).
- **pages** : 9 pages, Program.jsx le plus gros (1175 lignes).
- **components** : 9 composants réutilisables + MonthlyIntensityChart.

## 4. Composants UI

| Composant | Rôle | Props principales | Preuve |
|---|---|---|---|
| Layout | Shell, nav, dock, thème, install | — | `Layout.jsx:1-140` |
| ExerciseList/Search/Detail | Bibliothèque | exercises, onSelect, ... | `Exercise*.jsx` |
| ProgramList/ExerciseSelector/EntryRow | Programmes | programs, entries, ... | `Program*.jsx` |
| SessionEntryRow/ExerciseAdder | Séances | entry, exercise, ... | `Session*.jsx` |
| MonthlyIntensityChart | Graphique tonnage/intensité | data, averages | `MonthlyIntensityChart.jsx:1-272` |

## 5. Duplications et couplages

- Calculs KPI (tonnage, reps, intensité) dupliqués dans Home, Program, Session, MonthlyIntensityChart.
- `Program.jsx` (1175 lignes) et `Exercises.jsx` (837 lignes) : composants très gros.
- Fort couplage Home ↔ 4 services.

## 6. Preuves

Voir tableaux ci-dessus.

## 7. Notes humaines

<!-- human:start -->
<!-- Zone réservée aux annotations humaines. Ne pas écraser lors d'une régénération. -->
<!-- human:end -->
