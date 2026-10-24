---
generated_by: retro-doc
generated_at: "2026-10-23T12:30:00Z"
source_commit: "9a004e0"
source_dirty: true
scope: "repository"
phase: "R"
---

# Architecture — TrackMe

## 1. Vue d'ensemble

Application monopage (SPA) React, construite avec Vite, déployée sur Firebase Hosting (`firebase.json`: `public: dist`, SPA rewrite). Frontend uniquement; backend = projet Supabase existant (URL dans `VITE_SUPABASE_URL`). Firebase = diagnostic optionnel. Pas de mode hors ligne.

Preuves : `package.json:1-40`, `firebase.json:1-30`, `vite.config.js:1-15`.

## 2. Topologie d'exécution

```mermaid
flowchart LR
  Browser --> SW[Service Worker]
  Browser --> React[React 19]
  React --> Router[React Router 7]
  Router --> Layout[Layout]
  Layout --> Pages
  Pages --> Services[src/services/*]
  Services --> Supabase[(Supabase)]
  Services --> Firebase[Firebase (optionnel)]
  React --> AuthContext
  AuthContext --> Supabase
```

## 3. Séquence de démarrage

`index.html:13` (script module `src/main.jsx`) → `src/main.jsx` → import CSS → `createRoot` → `App` → `AuthProvider` (`src/contexts/AuthContext.jsx:1-40`) → `getSession()` → `onAuthStateChange` → `BrowserRouter` → `AppRoutes`.

## 4. Routing et garde d'accès

| Route | Composant | Accès | Lazy |
|---|---|---|---|
| `/login` | Login | public (redirige si auth) | oui |
| `/` | Home | protégé | oui |
| `/exercises` | Exercises | protégé | oui |
| `/programs` | Program | protégé | oui |
| `/sessions` | Sessions | protégé | oui |
| `/session/:id` | Session | protégé | oui |
| `/history` | History | protégé | **commenté dans le commit courant** |
| `/firebase-test` | FirebaseTest | protégé | **commenté dans le commit courant** |
| `*` | Navigate | — | — |

Garde : `ProtectedRoutes` (`src/App.jsx`) vérifie `isAuthenticated` et `loading`.

## 5. Authentification et session

- `src/services/auth.js` : `signIn`, `signOut`, `getSession`, `onAuthStateChange`, `getCachedUserId` (cache 30 s), `clearCachedUserId`.
- `AuthContext` (`src/contexts/AuthContext.jsx`) : `isAuthenticated`, `loading`, `login`, `logout`.
- Identifiant utilisateur : `session.user.id` (UUID) casté en `text` (`src/lib/userIdHandling.js`), compatible RLS `(auth.uid())::text = user_id`.
- Expiration : gérée par le client Supabase (autoRefreshToken). Cache invalidé au logout.

## 6. Couche d'accès aux données

- Client singleton `src/services/supabaseClient.js` (persistSession, autoRefreshToken).
- Pattern `{ data, error }` pour tous les services.
- Wrapper `supabaseQuery` (`src/services/supabaseQuery.js`) peu utilisé.
- Services par domaine : `exerciseService`, `programService`, `sessionService`.

## 7. État, cache et invalidation

- Cache mémoire (TTL 30 s) dans `exerciseService`, `programService`, `sessionService` pour les lectures listes/entrées.
- Invalidation sur mutations (create/update/delete).
- `getCachedUserId` cache l'identifiant 30 s.
- `localStorage` : clé `trackme-theme` (thème).
- Risque : données périmées si invalidation incomplète (ex. `createProgramFromSession` invalide les caches programme et entrées).

## 8. Gestion des erreurs et feedback

- Erreurs remontées via `result.error.message` et affichées en `alert alert-error`.
- Erreurs secondaires (sessions, exercices dans Home/Program) masquées en tableaux vides.
- États de chargement : spinners `loading-spinner`.
- `src/lib/errorDisplay.js` : `getErrorMessage`, `isNetworkError`, `connectionMessage`.

## 9. Thème et préférences

- `src/lib/theme.js` : thèmes DaisyUI `corporate` (clair) / `halloween` (sombre), détection système, persistance `localStorage` (`trackme-theme`), meta theme-color.

## 10. PWA et service worker

- `public/manifest.json` + `public/sw.js`.
- Cache statique `trackme-static-v3` (favicon, icons). Network-first pour le reste. Jamais de cache Supabase/auth.
- Installation : `beforeinstallprompt` géré dans `Layout.jsx`.

## 11. Build, lint et tests

- Scripts : `npm run dev`, `build`, `lint`, `preview`, `test`.
- Build Vite avec code-splitting (pages lazy).
- ESLint : recommended + react-hooks + react-refresh.
- Vitest : 1 fichier, 9 tests.

## 12. Frontières et couplages

- Fort couplage : `Home.jsx` agrège 4-5 services; `Program.jsx` est le plus gros fichier (1175 lignes).
- Duplication : calculs KPI (tonnage/reps/intensité) répétés dans Home, Program, Session, MonthlyIntensityChart.
- Import dynamique inefficace résolu (exerciseService importé statiquement).

## 13. Preuves

| Affirmation | Preuve |
|---|---|
| SPA React+Vite | `package.json:1-40`, `vite.config.js:1-15` |
| Routing lazy | `src/App.jsx:8-12` |
| Auth provider | `src/contexts/AuthContext.jsx:1-40` |
| Cache TTL 30s | `src/services/exerciseService.js:10-15` |
| PWA SW | `public/sw.js:1-80` |

## 14. Notes humaines

<!-- human:start -->
<!-- Zone réservée aux annotations humaines. Ne pas écraser lors d'une régénération. -->
<!-- human:end -->
