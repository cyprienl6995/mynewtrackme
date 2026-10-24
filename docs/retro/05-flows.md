---
generated_by: retro-doc
generated_at: "2026-10-23T12:30:00Z"
source_commit: "9a004e0"
source_dirty: true
scope: "repository"
phase: "R"
---

# Parcours utilisateur — TrackMe

## 1. Authentification

- Déclencheur : ouverture de l'app sans session → redirection `/login` (`src/App.jsx`).
- Étapes : formulaire email/mdp (`src/pages/Login.jsx`) → `signIn` → session Supabase → redirection `/`.
- Logout : `clearCachedUserId` + `signOut` + redirection `/login` (`src/contexts/AuthContext.jsx`, `src/components/Layout.jsx`).
- Preuve : `src/pages/Login.jsx:1-100`, `src/services/auth.js:8-25`.

## 2. Bibliothèque d'exercices

- Liste + recherche (debounce 300 ms) : `src/pages/Exercises.jsx`.
- Création/édition via modals + `validateExercise`.
- Suppression : vérification dual-table, confirmation, message explicite si référencé.
- Preuve : `src/pages/Exercises.jsx:1-100`, `src/services/exerciseService.js:142-180`.

## 3. Programmes

- Création (modal), édition (modal), archivage, désarchivage.
- Ajout d'exercice via sélecteur; édition d'entrée (séries, répétitions, poids, position, catégorie) via modal.
- Réordonnancement par flèches (deux updates) ; catégories fixes.
- Indicateurs recalculés après chaque mutation.
- Preuve : `src/pages/Program.jsx`, `src/services/programService.js`.

## 4. Lancement de séance

- Depuis un programme non archivé : `launchSession` insère une session; le trigger DB clone les entrées.
- Programme EMPTY : séance sans exercice initial.
- Redirection vers `/session/:id`.
- Preuve : `src/pages/Program.jsx` (handleLaunchSession), `src/services/sessionService.js:14-33`.

## 5. Séance

- Édition de valeurs, ajout d'exercice, suppression, réordonnancement, catégorie.
- Notes et nom modifiables (dernière séance).
- Suppression de la séance (cascade).
- « Transformer en programme » : duplication séance → programme.
- Preuve : `src/pages/Session.jsx`, `src/services/sessionService.js`.

## 6. Historique

- Liste des séances (`src/pages/Sessions.jsx`).
- Page History (programmes + séances) — route commentée dans le commit courant.
- Preuve : `src/pages/History.jsx`, `src/pages/Sessions.jsx`.

## 7. Thème

- Clair/sombre/système, persistance `localStorage`, toggle dans Layout.
- Preuve : `src/lib/theme.js`, `src/components/Layout.jsx`.

## 8. PWA

- Installation via `beforeinstallprompt`, service worker cache statique, pas de hors ligne.
- Preuve : `public/sw.js`, `public/manifest.json`, `src/components/Layout.jsx`.

## Cas limites observés

- Deux entrées peuvent temporairement avoir la même position pendant un réordonnancement.
- Catégorie vide stockée null/empty et affichée « Sans catégorie ».
- Erreur de sauvegarde : message explicite, saisie conservée (Exercises).

## Preuves

Voir les références `chemin:ligne` ci-dessus et `docs/retro/04-integrations.md`.

## Notes humaines

<!-- human:start -->
<!-- Zone réservée aux annotations humaines. Ne pas écraser lors d'une régénération. -->
<!-- human:end -->
