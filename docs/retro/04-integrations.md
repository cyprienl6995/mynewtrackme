---
generated_by: retro-doc
generated_at: "2026-10-23T12:30:00Z"
source_commit: "9a004e0"
source_dirty: true
scope: "repository"
phase: "R"
---

# Intégrations — TrackMe

## 1. Supabase

- URL et anon key via `import.meta.env.VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (`src/services/supabaseClient.js:1-18`).
- Client singleton avec `persistSession: true`, `autoRefreshToken: true`.
- Auth email/mot de passe (`src/services/auth.js:8-25`).

## 2. Table des opérations

| Service | Table | Opération | Filtres/ordre | Preuve |
|---|---|---|---|---|
| exerciseService | exercices | SELECT | order created_at desc | `exerciseService.js:22` |
| exerciseService | exercices | SELECT | ilike name | `exerciseService.js:45` |
| exerciseService | exercices | INSERT | user_id,... | `exerciseService.js:68` |
| exerciseService | exercices | UPDATE | eq id + user_id | `exerciseService.js:99` |
| exerciseService | exercices | DELETE | eq id + user_id (après check) | `exerciseService.js:142-180` |
| exerciseService | exercices_session | SELECT (check) | eq exercice_id, limit 1 | `exerciseService.js:131` |
| exerciseService | programmes_join_exercices | SELECT (check) | eq exercice_id, limit 1 | `exerciseService.js:148` |
| programService | programs | SELECT | archive filter, order created_at desc | `programService.js:29` |
| programService | programs | INSERT | user_id, name, description, archive=false | `programService.js:64` |
| programService | programs | UPDATE | eq id | `programService.js:91` |
| programService | programmes_join_exercices | SELECT | eq programme_id, order position | `programService.js:134` |
| programService | programmes_join_exercices | INSERT (batch) | programme_id, exercice_id, ... | `programService.js:151` |
| programService | programmes_join_exercices | UPDATE | eq id | `programService.js:190` |
| programService | programmes_join_exercices | DELETE | eq id | `programService.js:215` |
| programService | programmes_join_exercices | SELECT (all, cache) | — | `programService.js:285` |
| sessionService | sessions | INSERT | user_id, programme_id, name | `sessionService.js:14` |
| sessionService | sessions | SELECT (all) | order created_at desc | `sessionService.js:165` |
| sessionService | sessions | SELECT (by id) | eq id, single | `sessionService.js:43` |
| sessionService | sessions | UPDATE | eq id + user_id | `sessionService.js:55` |
| sessionService | sessions | DELETE | eq id + user_id | `sessionService.js:199` |
| sessionService | exercices_session | SELECT | eq session_id, order position | `sessionService.js:82` |
| sessionService | exercices_session | INSERT | session_id, exercice_id, ... | `sessionService.js:127` |
| sessionService | exercices_session | UPDATE | eq id | `sessionService.js:95` |
| sessionService | exercices_session | DELETE | eq id | `sessionService.js:115` |
| sessionService | exercices_session | SELECT (all, cache) | — | `sessionService.js:220` |

## 3. Firebase

- Présence : `src/services/firebaseConfig.js` lit `VITE_FIREBASE_*`. `isFirebaseConfigured()` vérifie apiKey+projectId.
- Rôle : page de diagnostic `src/pages/FirebaseTest.jsx` (route commentée dans le commit courant).
- SDK Firebase listé en dépendance (`package.json`) mais non initialisé dans le code lu (config seulement).

## 4. PWA

- Manifest : `public/manifest.json` (nom, display standalone, orientation portrait, icône icons.svg).
- Service worker : `public/sw.js` (cache statique `trackme-static-v3`, network-first navigation, jamais de cache Supabase/auth).
- Installation : `beforeinstallprompt` dans `src/components/Layout.jsx`.

## 5. Stockage navigateur

| Clé | Valeur | Durée | Nettoyage |
|---|---|---|---|
| `trackme-theme` | `corporate`/`halloween` | persistant | `resetToSystem` supprime |

Caches mémoire (non persistants) : exercices, programs, sessions, entrées (TTL 30 s).

## 6. Réseau, erreurs et résilience

- Pas de timeout/retry explicite côté client.
- Pas de mode hors ligne (service worker ne cache pas Supabase).
- Messages d'erreur via `src/lib/errorDisplay.js` (réseau vs sauvegarde).
- Erreurs secondaires masquées en tableaux vides dans Home/Program.

## 7. Preuves

| Affirmation | Preuve |
|---|---|
| Client Supabase singleton | `src/services/supabaseClient.js:1-18` |
| Auth email/mdp | `src/services/auth.js:8-25` |
| Cache TTL 30s | `src/services/exerciseService.js:10-15` |
| SW ne cache pas Supabase | `public/sw.js:30-35` |

## 8. Notes humaines

<!-- human:start -->
<!-- Zone réservée aux annotations humaines. Ne pas écraser lors d'une régénération. -->
<!-- human:end -->
