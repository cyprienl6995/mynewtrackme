# 4. Gestion des exercices

## 4.1 Objectif fonctionnel

Gérer la bibliothèque d'exercices réutilisables dans les programmes et les séances : création, consultation, édition et suppression (sous conditions).

## 4.2 Parcours utilisateur (`/exercises`)

1. **Grille d'exercices** : responsive (1 / 2 / 3 / 4 colonnes selon la taille d'écran).
2. **Carte exercice** : nom, groupe musculaire (badge), séries, répétitions, poids, date de création, description.
3. **Recherche** : filtrage par nom (débounce 300 ms, recherche insensible à la casse).
4. **Chargement supplémentaire** : bouton « Charger plus » (pagination).
5. **Actions par exercice** : « Modifier » (modal), « Supprimer » (confirmation).
6. **Création** : modal « Nouvel exercice » (nom requis, description, groupe musculaire, répétitions, séries, poids avec boutons +/−).
7. **Modification** : pré-remplissage du formulaire, mise à jour après validation.

## 4.3 Explication technique

### Composants

- **`src/pages/Exercises.jsx`** : page principale. États : exercices, chargement, pagination (`page`, `hasMore`), terme de recherche, modales (création, édition, suppression), fermeture à la touche Échap.
- **`src/components/ExerciseFormModal.jsx`** : formulaire unique création/édition (nom, description, groupe musculaire, séries/répétitions/poids).
- **`src/components/ExerciseDeleteModal.jsx`** : confirmation de suppression.
- **`src/components/ExerciseDetail.jsx`** : affichage détaillé et édition d'un exercice (carte).
- **`src/components/ExerciseList.jsx`** : liste simple (utilisée ailleurs).

### Services (`src/services/exerciseService.js`)

| Fonction | Opération |
|---|---|
| `fetchExercises()` | Tous les exercices (cache 30 s) |
| `fetchExercisesPage({page, pageSize})` | Paginé (24 par page) |
| `searchExercises(searchTerm)` | Recherche `ilike` sur le nom |
| `searchExercisesPage(searchTerm, {page, pageSize})` | Recherche paginée |
| `createExercise({...})` | Insertion dans `exercices` |
| `updateExercise({id, ...})` | Mise à jour filtrée par `id` ET `user_id` |
| `deleteExercise({id})` | Suppression avec vérifications d'usage |

### Règles métier de suppression

Un exercice ne peut pas être supprimé s'il est référencé :

1. dans au moins une séance (`exercices_session`) → « Cet exercice a déjà été utilisé dans une séance. Vous pouvez modifier son contenu, mais pas le supprimer. »
2. dans au moins un programme (`programmes_join_exercices`) → « Cet exercice est utilisé dans un ou plusieurs programmes. Supprimez d'abord ses occurrences dans les programmes… »

Si aucun référencement, la suppression est autorisée.

### Protection des données

- Table `exercices` : `id, created_at, name, description, muscle_group, repetitions, series, poids, user_id`.
- RLS : `(auth.uid())::text = user_id`.
- Échappement des caractères jokers (`%`, `_`, `\`) dans les recherches `LIKE` via `escapeLikePattern` pour éviter les faux positifs.

### Validation (`src/lib/validation.js`)

- `validateExercise({name, description, muscle_group, repetitions, series, poids})` : nom requis et non vide ; répétitions, séries et poids doivent être des nombres positifs ou zéro (vide autorisé → null).
- `MUSCLE_GROUPS` : Abdos, Avant-bras, Bras, Dos, Épaules, Jambes, Pectoraux.

### Catégories d'entrée (programmes/séances)

Gérées dans `src/lib/categories.js` : liste fixe (`Échauffement`, `Core Work`, `Finisher`, `Cardio`) avec libellé d'affichage (`getCategoryDisplay`) et classe de badge colorée (`getCategoryBadgeClass`). Aucune table dédiée en base.

## 4.4 Fichiers clés

| Fichier | Rôle |
|---|---|
| `src/pages/Exercises.jsx` | Page bibliothèque d'exercices |
| `src/services/exerciseService.js` | Accès données exercices |
| `src/components/ExerciseFormModal.jsx` | Modal créer/éditer exercice |
| `src/components/ExerciseDeleteModal.jsx` | Modal confirmation suppression |
| `src/components/ExerciseDetail.jsx` | Détail et édition d'un exercice |
| `src/lib/validation.js` | Règles de validation + groupes musculaires |
| `src/lib/categories.js` | Catégories fixes des entrées |
