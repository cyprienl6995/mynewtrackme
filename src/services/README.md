# Dossier `src/services/` — Accès aux données et intégrations externes

Ce dossier contient toutes les fonctions d'appel à Supabase (et Firebase de manière optionnelle) ainsi que le client Supabase configuré. C'est la seule couche autorisée à communiquer avec le backend.

## Rôle

- Fournir une interface typée `{ data, error }` pour toutes les opérations CRUD.
- Gérer l'authentification Supabase (connexion, session, déconnexion).
- Appliquer le filtrage par `user_id` et s'appuyer sur les politiques RLS (Row Level Security) pour l'isolation des données.
- Mettre en cache en mémoire (TTL 30 s) les lectures fréquentes pour limiter les appels réseau.

## Fichiers du dossier

| Fichier | Rôle | Fonctions principales |
|---|---|---|
| `supabaseClient.js` | Client Supabase singleton configuré (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). `fetchWithTimeout` de 15 s pour éviter les blocages réseau. | `supabase` |
| `auth.js` | Helpers d'authentification et cache de l'identifiant utilisateur. | `signIn`, `signOut`, `getSession`, `onAuthStateChange`, `getCachedUserId`, `clearCachedUserId` |
| `exerciseService.js` | Accès à la table `exercices` (bibliothèque). | `fetchExercises`, `fetchExercisesPage`, `searchExercises`, `searchExercisesPage`, `createExercise`, `updateExercise`, `deleteExercise` |
| `programService.js` | Accès aux tables `programs` et `programmes_join_exercices`. | `fetchPrograms`, `fetchProgramsPage`, `createProgram`, `updateProgram`, `archiveProgram`, `fetchProgramEntries`, `addProgramEntry`, `updateProgramEntry`, `removeProgramEntry`, `computeProgramIndicators`, `computeSessionIndicators`, `fetchAllProgramEntries`, `createProgramFromSession` |
| `sessionService.js` | Accès aux tables `sessions` et `exercices_session`. | `launchSession`, `fetchSession`, `updateSession`, `fetchSessionEntries`, `updateSessionEntry`, `removeSessionEntry`, `addSessionEntry`, `fetchSessions`, `deleteSession`, `fetchAllSessionEntries` |
| `firebaseConfig.js` | Configuration Firebase optionnelle (page de diagnostic). | `firebaseConfig`, `isFirebaseConfigured` |
| `supabaseQuery.js` | Wrapper de requête Supabase (peu utilisé). | `supabaseQuery` |
| `cacheStore.js` (dans `src/lib/`) | Cache mémoire centralisé partagé par les services (TTL, invalidation ciblée). À intégrer progressivement pour remplacer les caches dispersés. | `get`, `set`, `invalidate`, `invalidatePattern`, `clear` |

## Modèle de données (5 tables Supabase)

| Table | Rôle | Clé de filtrage |
|---|---|---|
| `exercices` | Bibliothèque d'exercices | `user_id` |
| `programs` | Programmes d'entraînement | `user_id` + `archive` |
| `programmes_join_exercices` | Occurrences d'exercices dans un programme | `programme_id` + `user_id` |
| `sessions` | Séances d'entraînement | `user_id` + `programme_id` |
| `exercices_session` | Occurrences d'exercices dans une séance | `session_id` + `user_id` |

## Règles de sécurité (RLS)

Toutes les tables ont une politique `PERMISSIVE` pour le rôle `authenticated` sur toutes les commandes (`cmd = ALL`) :

- `auth.uid()::text = user_id` — isolation directe par utilisateur.
- Pour `programmes_join_exercices` : sous-requête sur `programs` vérifiant `programs.user_id = (auth.uid())::text`.

> Le `user_id` est de type `text` dans les tables fitness, alors que `session.user.id` de Supabase Auth est un `uuid`. Le cast `(auth.uid())::text` dans les politiques RLS fait le lien. Côté client, `getCachedUserId()` retourne `String(session.user.id)`.

## Règles métier appliquées par les services

| Règle | Service | Fichier |
|---|---|---|
| Suppression d'exercice bloquée si utilisé dans une séance ou un programme | `exerciseService.js` | `deleteExercise` (vérification dual-table) |
| Indicateurs de programme recalculés après mutation | `programService.js` | `computeProgramIndicators` (via `lib/metrics.js`) |
| Clonage des entrées de programme vers une séance (trigger DB) | `sessionService.js` | `launchSession` (insert session → trigger crée les `exercices_session`) |
| Indépendance séance ↔ programme (modifications du programme n'affectent pas la séance) | `sessionService.js` | `updateSession`, `removeSessionEntry` |

## Mise en cache

- Cache mémoire TTL 30 s dans `exerciseService`, `programService`, `sessionService` pour les listes et entrées.
- Invalidation automatique sur toute mutation (create/update/delete).
- `getCachedUserId` : cache de l'ID utilisateur TTL 30 s, invalidé au logout.

## Documentation associée

- [Documentation fonctionnelle — Gestion des logins](`../../DOCUMENTATION_FONCTIONNELLE/01-gestion-des-logins.md`).
- [Documentation fonctionnelle — Gestion des programmes](`../../DOCUMENTATION_FONCTIONNELLE/03-gestion-des-programmes.md`).
- [Documentation fonctionnelle — Gestion des exercices](`../../DOCUMENTATION_FONCTIONNELLE/04-gestion-des-exercices.md`).
- [Rétro-doc — Architecture](`../docs/retro/02-architecture.md`) (section "Couche d'accès aux données").
- [Rétro-doc — Modèle de données](`../docs/retro/03-data-model.md`).
- [Contrat Supabase](`../../specs/001-fitness-tracking-pwa/contracts/supabase-api.md`).
- [Modèle de données specs](`../../specs/001-fitness-tracking-pwa/data-model.md`).

## Règles de bon usage

- Tous les services retournent un objet `{ data, error }` ; jamais d'exception levée pour une erreur métier.
- Aucun service ne doit contenir de logique d'affichage (pas de JSX, pas d'alerte).
- Les filtres `user_id` sont envoyés côté client en défense en profondeur (sur `fetchProgramEntries`, `fetchSessionEntries`, `fetchAllProgramEntries`, `fetchAllSessionEntries` et toutes les fonctions de mutation), mais la RLS fait foi en base.
- Le cache de 30 s peut présenter des données périmées si une mutation oublie d'invalider ; vérifier après ajout d'un nouveau service. `cacheStore.js` (dans `src/lib/`) est disponible pour centraliser les caches.
