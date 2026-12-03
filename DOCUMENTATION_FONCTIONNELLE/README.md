# Documentation fonctionnelle — TrackMe

Ce dossier rassemble la documentation fonctionnelle et technique de l'application **TrackMe** (suivi d'entraînement).

## Sommaire

| Chapitre | Contenu |
|---|---|
| `01-gestion-des-logins.md` | Authentification : connexion, session, déconnexion |
| `02-indicateurs-vue-home.md` | Indicateurs KPI et graphiques de la page d'accueil |
| `03-gestion-des-programmes.md` | Programmes d'entraînement et entrées d'exercices |
| `04-gestion-des-exercices.md` | Bibliothèque d'exercices |

## Contexte technique

- **Stack** : React 19, Vite, React Router, Tailwind CSS + DaisyUI, Lucide React, Supabase (auth + base de données), Vitest, ESLint.
- **Langue de l'interface** : français.
- **Données** : chaque ressource appartient à l'utilisateur connecté via `user_id` ; le filtrage est appliqué par les politiques de sécurité ligne par ligne (RLS) de Supabase.

## État de la tâche « modal résponsive »

La demande initiale (« rends responsive le modal lorsqu'on clique sur un exercice dans la vue d'un programme ») est déjà implémentée et commise :

- Commit : `cb165e6 fix(program): responsive edit-entry modal (stacked fields + full-width actions on mobile)`
- Fichier concerné : `trackme/src/pages/Program.jsx` (modal « Modifier l'entrée », lignes ~834-1016).

Ce qui est déjà en place :
- `modal-box max-w-md` : largeur contenue, adaptée aux petits écrans.
- Champs du formulaire en `grid grid-cols-1 sm:grid-cols-2` : empilés sur mobile, deux colonnes à partir du seuil `sm`.
- Actions en bas en `flex flex-col-reverse gap-3 sm:flex-row sm:justify-between` : boutons en pleine largeur empilés sur mobile, rangés sur desktop.
- Inputs et selects en `w-full` pour occuper toute la largeur disponible sur mobile.

Aucune modification supplémentaire n'est requise sur ce point ; la suite de ce document porte sur les quatre chapitres demandés.
