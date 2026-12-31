---
generated_by: retro-doc
generated_at: "2026-10-23T12:30:00Z"
source_commit: "9a004e0"
source_dirty: true
scope: "repository"
phase: "R"
---

# Inventaire — TrackMe

## 1. Méthode

- Script : `node .opencode/skills/retro-documentation/scripts/scan-code.mjs` (exécuté le 2026-10-23).
- Commit : `9a004e0`, branche `main`, working tree modifié (`dirty: true`).
- Exclusions : dotfiles/dossiers cachés, `node_modules`, `dist`, `build`, `coverage`, lockfiles (`package-lock.json`, `skills-lock.json`), secrets, assets inventoriés en métadonnées.

## 2. Synthèse

| Kind | Fichiers | Langage dominant |
|---|---|---|
| source | 35 | JavaScript (React) |
| config | 5 | JSON/JS |
| documentation | 7 | Markdown |
| asset | 5 | SVG/PNG |
| style | 3 | CSS |
| test | 1 | JavaScript |

Total : 56 fichiers, 6611 lignes, 281 107 octets.

Par langage : JavaScript 16, JavaScript (React) 21, JSON 3, HTML 1, SVG 4, CSS 3, Markdown 7, Unknown 1.

## 3. Points d'entrée

- `index.html` → `/src/main.jsx` (racine HTML, manifest PWA, thème initial).
- `src/main.jsx` → rendu React (`createRoot`), import `App.jsx`, CSS global.
- `src/App.jsx` → `AuthProvider` + `BrowserRouter` + routes lazy.
- Scripts `package.json` : `dev` (vite), `build` (vite build), `lint` (eslint .), `preview`, `test` (vitest run).

## 4. Répertoires et modules

| Chemin | Rôle | Fichiers | Lignes (approx.) | Exports principaux |
|---|---|---|---|---|
| `src/services/` | Accès données Supabase + config Firebase | 9 | ~900 | fetch*/create*/update*/delete*, supabase, firebaseConfig |
| `src/pages/` | Pages (routes) | 9 | ~3500 | composants page par défaut |
| `src/components/` | Composants réutilisables | 9 | ~700 | composants nommés |
| `src/lib/` | Utilitaires métier | 5 | ~300 | validate*, CATEGORIES, theme*, getUserIdText |
| `src/contexts/` | Contexte auth | 1 | ~40 | AuthProvider, useAuth |
| `src/styles/` | CSS responsive | 1 | ~100 | — |
| `src/tests/unit/` | Tests unitaires | 1 | ~60 | — |
| `public/` | Assets + PWA | 4 | — | manifest.json, sw.js |

## 5. Configuration

| Fichier | Rôle | Éléments notables |
|---|---|---|
| `package.json` | Dépendances et scripts | React 19, Vite 8, Supabase JS, Tailwind 4, DaisyUI 5, lucide-react, Vitest 5 |
| `vite.config.js` | Build Vite | plugins react, tailwindcss, babel (react-compiler) |
| `eslint.config.js` | Lint | recommended + react-hooks + react-refresh |
| `firebase.json` | Hosting Firebase | SPA rewrite, cache headers sw.js/index.html |
| `index.html` | Shell HTML | manifest, theme-color, module script |

## 6. Tests

| Fichier | Framework | Cas | Périmètre |
|---|---|---|---|
| `src/tests/unit/exerciseValidation.test.js` | Vitest | 9 | validation exercice (nom, répétitions/séries/poids ≥ 0) |

Aucun test d'intégration, RLS, trigger ou mobile.

## 7. PWA et assets

- `public/manifest.json` : nom « TrackMe - Suivi de Musculation », display standalone, orientation portrait, icône `icons.svg`.
- `public/sw.js` : cache statique uniquement (`trackme-static-v3`), network-first pour le reste, jamais de cache Supabase/auth.
- Assets : `favicon.svg`, `icons.svg`, `hero.png`, `react.svg`, `vite.svg`.

## 8. Fichiers exclus

- Dotfiles/dossiers cachés : 9 (dont `.git`, `.opencode`, `.agents`, `.continue`, `.firebase`, `.specify`).
- Dossiers générés : 2 (`dist`, `node_modules`).
- Matching inputs : 1 (`.specify`/`specs` lus pour le matching, non documentés comme code).
- Sorties : 1 (`docs/retro`).
- Lockfiles : 2 (`package-lock.json`, `skills-lock.json`).
- Secrets : 0 fichier secret détecté (`.env` présent mais non lu).

## 9. Annexe — inventaire complet

| Chemin | Kind | Langage | Lignes | Rôle | Exports |
|---|---|---|---|---|---|
| `AUDIT.md` | documentation | Markdown | 112 | context-doc | — |
| `eslint.config.js` | config | JavaScript | 21 | config | — |
| `firebase.json` | config | JSON | 36 | config | — |
| `index.html` | source | HTML | 12 | entrypoint | — |
| `package.json` | config | JSON | 28 | config | — |
| `public/favicon.svg` | asset | SVG | — | asset | — |
| `public/icons.svg` | asset | SVG | — | asset | — |
| `public/manifest.json` | config | JSON | 16 | pwa-manifest | — |
| `public/sw.js` | source | JavaScript | 78 | pwa-worker | — |
| `README.md` | documentation | Markdown | 95 | context-doc | — |
| `src/App.css` | style | CSS | 1 | style | — |
| `src/App.jsx` | source | JavaScript (React) | 45 | module | App |
| `src/assets/hero.png` | asset | Unknown | — | asset | — |
| `src/assets/react.svg` | asset | SVG | — | asset | — |
| `src/assets/vite.svg` | asset | SVG | — | asset | — |
| `src/components/ExerciseDetail.jsx` | source | JavaScript (React) | 120 | module | ExerciseDetail |
| `src/components/ExerciseList.jsx` | source | JavaScript (React) | 60 | module | ExerciseList |
| `src/components/ExerciseSearch.jsx` | source | JavaScript (React) | 40 | module | ExerciseSearch |
| `src/components/Layout.jsx` | source | JavaScript (React) | 140 | module | Layout |
| `src/components/MonthlyIntensityChart.jsx` | source | JavaScript (React) | 272 | module | MonthlyIntensityChart |
| `src/components/EntryRow.jsx` | source | JavaScript (React) | 200 | module | EntryRow |
| `src/components/ProgramExerciseSelector.jsx` | source | JavaScript (React) | 80 | module | ProgramExerciseSelector |
| `src/components/ProgramHeader.jsx` | source | JavaScript (React) | 40 | module | ProgramHeader |
| `src/components/ProgramKPI.jsx` | source | JavaScript (React) | 120 | module | ProgramKPI |
| `src/components/ProgramList.jsx` | source | JavaScript (React) | 50 | module | ProgramList |
| `src/components/SessionExerciseAdder.jsx` | source | JavaScript (React) | 60 | module | SessionExerciseAdder |
| `src/components/SessionExerciseAdder.jsx` | source | JavaScript (React) | 60 | module | SessionExerciseAdder |
| `src/contexts/AuthContext.jsx` | source | JavaScript (React) | 40 | module | AuthProvider, useAuth |
| `src/index.css` | style | CSS | 40 | style | — |
| `src/lib/categories.js` | source | JavaScript | 60 | module | CATEGORIES, getCategoryDisplay, getCategoryBadgeClass, isValidCategory |
| `src/lib/cacheStore.js` | source | JavaScript | 70 | module | get, set, invalidate, invalidatePattern, clear |
| `src/lib/errorDisplay.js` | source | JavaScript | 30 | module | getErrorMessage, isNetworkError, connectionMessage |
| `src/components/ProgramFormSection.jsx` | source | JavaScript (React) | 160 | module | ProgramFormSection |
| `src/components/ProgramEntryModals.jsx` | source | JavaScript (React) | 220 | module | ProgramEntryModals |
| `src/lib/goalMetrics.js` | source | JavaScript | 110 | module | computeTractionReps2027, countGoalSessions, GOAL_PROGRAM_IDS |
| `src/lib/theme.js` | source | JavaScript | 70 | module | THEMES, getSystemTheme, applyTheme, initTheme, setTheme, resetToSystem, getCurrentTheme |
| `src/lib/validation.js` | source | JavaScript | 120 | module | validateName, validateNonNegative, validateExercise, validateProgram, MUSCLE_GROUPS |
| `src/main.jsx` | source | JavaScript (React) | 15 | entrypoint | — |
| `src/pages/Exercises.jsx` | source | JavaScript (React) | 837 | module | Exercises |
| `src/pages/FirebaseTest.jsx` | source | JavaScript (React) | 80 | module | FirebaseTest |
| `src/pages/History.jsx` | source | JavaScript (React) | 90 | module | History |
| `src/pages/Home.jsx` | source | JavaScript (React) | 340 | module | Home |
| `src/pages/Login.jsx` | source | JavaScript (React) | 100 | module | Login |
| `src/pages/Program.jsx` | source | JavaScript (React) | 1000 | module | Program |
| `src/pages/Session.jsx` | source | JavaScript (React) | 448 | module | Session |
| `src/pages/Sessions.jsx` | source | JavaScript (React) | 140 | module | Sessions |
| `src/services/auth.js` | source | JavaScript | 90 | module | signIn, signOut, getSession, onAuthStateChange, getCachedUserId, clearCachedUserId |
| `src/services/exerciseService.js` | source | JavaScript | 200 | module | fetchExercises, searchExercises, createExercise, updateExercise, deleteExercise |
| `src/services/firebaseConfig.js` | source | JavaScript | 25 | module | firebaseConfig, isFirebaseConfigured |
| `src/services/programService.js` | source | JavaScript | 380 | module | fetchPrograms, createProgram, updateProgram, archiveProgram, fetchProgramEntries, addProgramEntry, updateProgramEntry, removeProgramEntry, computeProgramIndicators, computeSessionIndicators, fetchAllProgramEntries, createProgramFromSession |
| `src/services/sessionService.js` | source | JavaScript | 300 | module | launchSession, fetchSession, updateSession, fetchSessionEntries, updateSessionEntry, removeSessionEntry, addSessionEntry, fetchSessions, deleteSession, fetchAllSessionEntries, fetchSessionEntriesBySessionIds |
| `src/services/supabaseClient.js` | source | JavaScript | 18 | module | supabase |
| `src/services/supabaseQuery.js` | source | JavaScript | 25 | module | supabaseQuery |
| `src/styles/responsive.css` | style | CSS | 100 | style | — |
| `src/tests/unit/categories.test.js` | test | JavaScript | 70 | test | — |
| `src/tests/unit/exerciseValidation.test.js` | test | JavaScript | 60 | test | — |
| `src/tests/unit/goalMetrics.test.js` | test | JavaScript | 150 | test | — |
| `src/tests/unit/validation.test.js` | test | JavaScript | 80 | test | — |
| `vite.config.js` | config | JavaScript | 15 | config | — |

## 10. Notes humaines

<!-- human:start -->
<!-- Zone réservée aux annotations humaines. Ne pas écraser lors d'une régénération. -->
<!-- human:end -->
