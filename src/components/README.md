# Dossier `src/components/` — Composants réutilisables

Ce dossier contient les composants React purs et semi-purs utilisés par les pages de l'application. Ils ne contiennent pas de logique de routage ni d'accès direct à Supabase (cette dernière est déléguée aux services).

## Rôle

- Afficher l'interface utilisateur (cartes, tableaux, modales, barres d'actions, graphiques).
- Recevoir des données via `props` et émettre des événements via des callbacks (`onChange`, `onSubmit`, `onEdit`, etc.).
- Gérer l'état local d'un formulaire ou d'une interaction (ex. saisie dans une modale).

## Fichiers du dossier

| Fichier | Rôle | Utilisé par |
|---|---|---|
| `ExerciseList.jsx` | Liste simple d'exercices (nom, groupe musculaire, séries, répétitions, poids, actions modifier/supprimer). | Pages Exercises |
| `ExerciseSearch.jsx` | Champ de recherche d'exercices (debounce). | Pages Exercises |
| `ExerciseDetail.jsx` | Fiche détaillée d'un exercice avec mode édition en ligne. | Pages Exercises |
| `ExerciseDeleteModal.jsx` | Modale de confirmation de suppression d'un exercice. | Pages Exercises |
| `ExerciseFormModal.jsx` | Modale de création/édition d'exercice (nom, description, groupe musculaire, séries, répétitions, poids). | Pages Exercises |
| `ProgramEntryRow.jsx` | Édition en ligne d'une entrée de programme (séries, répétitions, poids, position, catégorie). | Pages Program |
| `ProgramExerciseSelector.jsx` | Sélecteur d'exercices de la bibliothèque pour ajout à un programme. | Pages Program |
| `ProgramList.jsx` | Liste de programmes avec statut d'archivage. | Pages Program / History |
| `ProgramActionsBar.jsx` | Barre d'actions d'un programme (lancer séance, modifier, archiver/désarchiver, nouveau programme). Responsive (mobile/desktop). | Pages Program |
| `ProgramEntriesTable.jsx` | Tableau des entrées d'un programme (ordre, catégorie, séries, répétitions, poids). Clic sur un exercice ouvre l'édition. | Pages Program |
| `SessionEntryRow.jsx` | Ligne d'entrée d'une séance en cours (modification des valeurs, catégorie). | Pages Session |
| `SessionExerciseAdder.jsx` | Sélecteur pour ajouter un exercice de la bibliothèque à une séance en cours. | Pages Session |
| `Skeletons.vue` → `Skeletons.jsx` | Écrans de chargement (ProgramSkeleton, EntryRowsSkeleton, ExerciseGridSkeleton, HomeSkeleton, LoginSkeleton, AppSkeleton). | Toutes les pages |
| `MonthlyIntensityChart.jsx` | Graphique SVG de l'intensité mensuelle (kg par répétition) avec moyennes. | Pages Home |
| `ErrorBoundary.jsx` | Frontière d'erreur React : capture les erreurs de rendu et affiche une interface de secours. | App.jsx |
| `Layout.jsx` | Disposition commune : navbar desktop, dock mobile, gestion du thème, bouton d'installation PWA, déconnexion. | App.jsx (via Outlet) |

## Points d'entrée

- **Navbar / Dock** : `Layout.jsx` — navigation entre Accueil, Exercices, Programmes, Séances ; bascule thème ; déconnexion ; installation PWA.
- **Modales** : `ExerciseFormModal`, `ExerciseDeleteModal`, `ProgramFormModal` (dans pages), toutes gérées par `isBackdropClick` et la touche Échap (`useEscapeKey`).
- **Graphique** : `MonthlyIntensityChart` — affiché sur la page Home.

## Documentation associée

- [Rétro-doc — Modules et composants](`../../docs/retro/06-modules.md`) — cartographie détaillée des modules et composants avec preuves fichier:ligne.
- [Rétro-doc — Parcours utilisateur](`../../docs/retro/05-flows.md`) — flux d'utilisation par composant.
- [Documentation fonctionnelle — Gestion des exercices](`../../../DOCUMENTATION_FONCTIONNELLE/04-gestion-des-exercices.md`).
- [Documentation fonctionnelle — Gestion des programmes](`../../../DOCUMENTATION_FONCTIONNELLE/03-gestion-des-programmes.md`).

## Règles de bon usage

- Aucun composant ne doit appeler directement Supabase. L'accès aux données passe par `src/services/`.
- Les modales se ferment sur clic en dehors (`isBackdropClick`) et à la touche Échap.
- Les composants recevant des données doivent gérer l'état vide (pas de données, erreur, chargement).
