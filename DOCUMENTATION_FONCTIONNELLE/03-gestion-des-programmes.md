# 3. Gestion des programmes

## 3.1 Objectif fonctionnel

Créer, organiser, modifier et archiver des programmes d'entraînement. Un programme est une liste ordonnée d'exercices (entrées) avec, pour chacun : séries, répétitions, poids, position et catégorie.

## 3.2 Parcours utilisateur

### Liste des programmes (`/programs`)

1. **Onglets** : « Programmes actifs » / « Programmes archivés ».
2. **Navigation** : flèches précédent / suivant avec compteur `x / y`.
3. **Actions** : « Lancer une séance », « Modifier », « Archiver » / « Désarchiver », « Nouveau programme ».
4. **Création** : modal « Nouveau programme » (nom requis, description optionnelle).
5. **Modification** : modal « Modifier le programme ».

### Détail d'un programme

1. **Indicateurs** : entrées, séries, répétitions, charge (kg), intensité (kg/rep).
2. **Liste des exercices** : tableau avec ordre, catégorie, séries, répétitions, poids.
3. **Par exercice** :
   - flèches « Monter » / « Descendre » (réordonnancement optimiste avec rollback en cas d'erreur),
   - icône crayon → ouvre le modal « Modifier l'entrée » (séries, répétitions, poids, position, catégorie avec boutons +/−),
   - suppression via confirmation dans la modale d'édition.
4. **Ajouter** : sélecteur d'exercice de la bibliothèque qui ajoute une entrée au programme (mise à jour optimiste).
5. **Archivage** : confirmation, puis le programme passe dans l'onglet archivé.

## 3.3 Explication technique

### Composants

- **`src/pages/Program.jsx`** : page principale. États : programmes, entrées, exercices de bibliothèque, indicateurs, modales (création, édition, ajout exercice, édition d'entrée, archivage, retrait), fermeture des modales à la touche Échap (`useEscapeKey`).
- **`src/components/ProgramFormModal.jsx`** : formulaire unique pour créer ou éditer un programme (dédoublonné depuis le commit `refactor(program): extract ProgramFormModal`).
- **`src/components/ProgramActionsBar.jsx`** : barre d'actions responsive (grille 2 colonnes sur mobile avec action principale en pleine largeur, rangée centrée sur desktop).
- **`src/components/ProgramEntriesTable.jsx`** : tableau des entrées ; le clic sur un exercice ouvre l'édition.
- **`src/components/ProgramEntryRow.jsx`** : édition en ligne alternative d'une entrée.
- **`src/components/ProgramExerciseSelector.jsx`** : sélection d'exercice à ajouter.

### Services (`src/services/programService.js`)

| Fonction | Opération |
|---|---|
| `fetchPrograms(includeArchived)` | Liste des programmes (cache 30 s, filtre archive) |
| `fetchProgramsPage({page, pageSize})` | Liste paginée (historique) |
| `createProgram({name, description})` | Insertion dans `programs` |
| `updateProgram({id, name, description, archive})` | Mise à jour (vérifie qu'une ligne est touchée) |
| `archiveProgram({id, archive})` | Alias d'updateProgram avec archive |
| `fetchProgramEntries(programmeId)` | Entrées d'un programme, triées par position (cache 30 s par programme) |
| `addProgramEntry(...)` | Ajout d'une entrée (`programmes_join_exercices`) |
| `updateProgramEntry(...)` | Mise à jour d'une entrée |
| `removeProgramEntry({id})` | Suppression d'une entrée |
| `computeProgramIndicators(entries)` | Indicateurs d'un programme via `lib/metrics.js` |
| `createProgramFromSession(...)` | Duplication d'une séance en programme |

### Base de données

- Table `programs` : `id, created_at, name, description, archive, user_id`.
- Table `programmes_join_exercices` : `id, programme_id, exercice_id, user_id, series, poids, repetitions, position, category`.
- RLS : `(auth.uid())::text = user_id` — un utilisateur ne voit et ne modifie que ses propres programmes et entrées.

### Optimisme UI et robustesse

- Ajouts, suppressions et réordonnancements sont appliqués immédiatement dans l'interface, puis confirmés par l'API ; en cas d'erreur, l'état précédent est restauré (rollback) et un message d'erreur s'affiche.
- Les modales se ferment sur clic en dehors (`isBackdropClick`) et à la touche Échap.
- Validation côté client via `src/lib/validation.js` (`validateProgram` : nom requis et non vide).

### Modal « Modifier l'entrée » — état responsive (déjà implémenté)

Le modal s'affiche quand on clique sur un exercice dans la vue d'un programme. Il est déjà responsive :

- `modal-box max-w-md` : largeur contenue, adaptée aux petits écrans.
- Champs en `grid grid-cols-1 sm:grid-cols-2` : empilés sur mobile, deux colonnes sur desktop.
- Actions en `flex flex-col-reverse gap-3 sm:flex-row sm:justify-between` : boutons en pleine largeur empilés sur mobile, rangés sur desktop.
- Inputs et selects en `w-full`.

Commit associé : `cb165e6 fix(program): responsive edit-entry modal (stacked fields + full-width actions on mobile)`.

## 3.4 Fichiers clés

| Fichier | Rôle |
|---|---|
| `src/pages/Program.jsx` | Page programme, logiques d'entrée et indicateurs |
| `src/services/programService.js` | Accès données programmes et entrées |
| `src/components/ProgramFormModal.jsx` | Modal créer/éditer programme |
| `src/components/ProgramActionsBar.jsx` | Barre d'actions responsive |
| `src/components/ProgramEntriesTable.jsx` | Tableau des entrées (clic = édition) |
| `src/components/ProgramEntryRow.jsx` | Édition en ligne d'une entrée |
| `src/components/ProgramExerciseSelector.jsx` | Sélecteur d'exercice |
| `src/lib/validation.js` | Règles de validation |
| `src/lib/metrics.js` | Formules d'indicateurs |
