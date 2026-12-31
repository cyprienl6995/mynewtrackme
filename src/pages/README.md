# Dossier `src/pages/` — Pages de l'application (routes)

Ce dossier contient les composants de page, chacun associé à une route de l'application (React Router 7). Les pages sont chargées de manière paresseuse (lazy loading) via `App.jsx`.

## Rôle

- Orchestrer l'affichage d'une vue complète.
- Appeler les services pour récupérer ou modifier les données.
- Gérer l'état de la page (chargement, erreur, succès, modales ouvertes).
- Déléguer l'affichage aux composants de `src/components/`.

## Fichiers du dossier

| Fichier | Route | Accès | Rôle principal |
|---|---|---|---|
| `Login.jsx` | `/login` | Public | Formulaire de connexion email/mot de passe, restauration de session, redirection post-connexion. |
| `Home.jsx` | `/` | Protégé | Tableau de bord : tuiles de lancement rapide, 6 KPI, programmes récents, graphique d'intensité mensuelle, section "2027 goal" (programmes 315/316/317, indicateurs tractions et séances, objectifs textuels). |
| `Exercises.jsx` | `/exercises` | Protégé | Bibliothèque d'exercices : liste paginée, recherche, création, édition, suppression (avec vérifications d'usage). |
| `Program.jsx` | `/programs` | Protégé | Liste et détail des programmes : création, édition, archivage, entrées d'exercices, modal d'édition d'entrée (résponsive), indicateurs. |
| `Session.jsx` | `/session/:id` | Protégé | Suivi d'une séance en cours : modification des valeurs, ajout/suppression d'entrées, réordonnancement, catégorie, suppression de séance. |
| `Sessions.jsx` | `/sessions` | Protégé | Liste des séances (historique simple) : 10 séances au premier chargement puis 25 par chargement suivant, affichage du nom du programme rattaché et du tonnage total par séance. |
| `History.jsx` | `/history` | Protégé | Page d'historique (programmes + séances) — **route volontairement désactivée** dans `App.jsx` (page créée mais inaccessible via UI). |
| `FirebaseTest.jsx` | `/firebase-test` | Protégé | Page de diagnostic Firebase optionnelle — **route volontairement désactivée** dans `App.jsx`. |
| `App.jsx` | — | — | Point d'entrée React : `AuthProvider`, `BrowserRouter`, routes protégées, garde d'accès `ProtectedRoutes`. |

## Routing et garde d'accès

Déclaré dans `src/App.jsx` :

| Route | Composant | Lazy | Accès |
|---|---|---|---|
| `/login` | `Login` | oui | Public (redirige vers `/` si déjà authentifié) |
| `/` | `Home` | oui | Protégé |
| `/exercises` | `Exercises` | oui | Protégé |
| `/programs` | `Program` | oui | Protégé |
| `/session/:id` | `Session` | oui | Protégé |
| `/sessions` | `Sessions` | oui | Protégé |
| `/history` | `History` | oui | **Commenté** (décision produit) |
| `/firebase-test` | `FirebaseTest` | oui | **Commenté** (décision produit) |
| `*` | `Navigate` | — | Redirection vers `/` ou `/login` |

Le garde `ProtectedRoutes` vérifie `isAuthenticated` et `loading` depuis `AuthContext`. Pendant le chargement, un squelette (`AppSkeleton`) est affiché.

## Parcours utilisateur par page

| Page | Parcours principal |
|---|---|
| **Login** | Saisie email/mdp → `signIn` → session Supabase → redirection `/`. En cas d'erreur, message explicite et saisie conservée. |
| **Home** | Chargement parallèle des 4 services → affichage KPI, tuiles de lancement, programmes récents, graphique mensuel, section "2027 goal" avec indicateurs et objectifs textuels. |
| **Exercises** | Liste paginée (24/page) + recherche debounce 300ms → modale création/édition → suppression avec vérification dual-table (`exercices_session` + `programmes_join_exercices`). |
| **Program** | Sélection d'un programme → onglets actifs/archivés → indicateurs → tableau des entrées → modal d'édition d'entrée (résponsive) → ajout via sélecteur → archivage. |
| **Session** | Lancement depuis un programme → clonage des entrées par trigger DB → modification des valeurs → ajout/suppression/réordonnancement → fin de séance. |
| **Sessions** | Liste des séances réalisées : chargement paginé (10 puis 25), affichage du programme rattaché et du tonnage total par séance. |

## Documentation associée

- [Documentation fonctionnelle — Gestion des logins](`../../DOCUMENTATION_FONCTIONNELLE/01-gestion-des-logins.md`).
- [Documentation fonctionnelle — Gestion des indicateurs dans la vue home](`../../DOCUMENTATION_FONCTIONNELLE/02-indicateurs-vue-home.md`).
- [Documentation fonctionnelle — Gestion des programmes](`../../DOCUMENTATION_FONCTIONNELLE/03-gestion-des-programmes.md`).
- [Documentation fonctionnelle — Gestion des exercices](`../../DOCUMENTATION_FONCTIONNELLE/04-gestion-des-exercices.md`).
- [Rétro-doc — Parcours utilisateur](`../docs/retro/05-flows.md`).
- [Spécification — User Stories](`../../specs/001-fitness-tracking-pwa/spec.md`).

## Règles de bon usage

- Une page ne contient pas d'accès direct à Supabase ; elle appelle `src/services/`.
- Les états de chargement et d'erreur doivent être gérés (affichage de squelettes ou d'alertes).
- Les modales se ferment sur clic en dehors et à la touche Échap.
- Les pages non utilisées (`History`, `FirebaseTest`) existent mais leurs routes sont commentées dans `App.jsx`.
