# 2. Gestion des indicateurs dans la vue home

## 2.1 Objectif fonctionnel

La page d'accueil (`/`) donne une vue d'ensemble de l'activité d'entraînement : lancement rapide des programmes, indicateurs clés (KPI), programmes récents et évolution de l'intensité mensuelle.

## 2.2 Parcours utilisateur

1. **Chargement** : un squelette s'affiche pendant le chargement des données.
2. **Section « Lancement rapide »** : tuiles cliquables pour lancer une séance sur un programme (animation au clic).
3. **Section « Indicateurs »** : six cartes KPI — Programmes, Séances, Exercices, Tonnage (kg), Répétitions, Intensité (kg/rep).
4. **Section « Programmes récents »** : liste des 5 derniers programmes non archivés avec nombre de séances et tonnage cumulé ; bouton « Voir tout » vers l'historique.
5. **Section « Intensité mensuelle »** : graphique de l'intensité par mois (kg par répétition) comparée à la moyenne.
6. **Retour en haut** : bouton flottant apparaît après 300 px de défilement.

## 2.3 Explication technique

### Chargement des données

`src/pages/Home.jsx` exécute en parallèle (`Promise.all`) :

- `fetchPrograms(true)` — programmes de l'utilisateur
- `fetchSessions()` — séances
- `fetchExercises()` — bibliothèque d'exercices
- `fetchAllSessionEntries()` — toutes les entrées de séance

Les erreurs secondaires (séances, exercices, entrées) sont collectées et affichées sans bloquer l'affichage principal.

### Calcul des indicateurs

Toute la logique de calcul réside dans **`src/lib/metrics.js`** (source unique de vérité, partagée avec les programmes et les séances) :

| Fonction | Formule |
|---|---|
| `entrySeries(entry)` | `entry.series` (défaut 0) |
| `entryReps(entry)` | `series × repetitions` |
| `entryTonnage(entry)` | `poids × series × repetitions` |
| `computeIntensity(tonnage, reps)` | `tonnage / reps` (0 si `reps = 0`) |
| `aggregateEntries(entries)` | somme des `count`, `series`, `reps`, `tonnage`, `intensity` |

Indicateurs affichés sur l'accueil :

| KPI | Source |
|---|---|
| Programmes | nombre de programmes de l'utilisateur |
| Séances | nombre de séances |
| Exercices | nombre d'exercices de la bibliothèque |
| Tonnage (kg) | somme des charges des entrées de séance |
| Répétitions | somme des répétitions |
| Intensité (kg/rep) | tonnage total / répétitions totales (2 décimales) |

### Intensité mensuelle

Groupement des entrées de séance par mois (clé `YYYY-MM`) à partir de `session.created_at`. Pour chaque mois : `intensité = tonnage / répétitions`, libellé `MM/AA`, tri chronologique.

### Moyennes par séance

- Tonnage par séance = tonnage total / nombre de séances
- Répétitions par séance = répétitions totales / nombre de séances
- Intensité par séance = moyenne des intensités par séance (uniquement les séances avec `reps > 0`)

### Formatage

- `fmt(n)` → `toLocaleString('fr-FR')`
- `fmtDec(n)` → 2 décimales, séparateur français

### Responsive

- Grille des KPI : `grid-cols-2 sm:grid-cols-3 lg:grid-cols-6`
- Tuiles de lancement rapide : `grid-cols-1 sm:grid-cols-2`

## 2.4 Fichiers clés

| Fichier | Rôle |
|---|---|
| `src/pages/Home.jsx` | Page d'accueil, agrégation et affichage |
| `src/lib/metrics.js` | Formules de tonnage, répétitions, intensité |
| `src/services/sessionService.js` | Récupération des séances et entrées |
| `src/services/exerciseService.js` | Bibliothèque d'exercices |
| `src/services/programService.js` | Programmes |
| `src/components/MonthlyIntensityChart.jsx` | Graphique d'intensité mensuelle |
