# SpecKit Brief — fitness-tracking-pwa (paste into /speckit.specify)

## Problem
Application web responsive (PWA) de suivi de musculation pour un utilisateur unique. Gere une bibliotheque d'exercices, la creation/modification de programmes d'entrainement, le lancement de seances a partir de ces programmes, l'historique, et un tableau de bord (Accueil). Reutilise le projet Supabase existant (5 tables fitness, RLS active). Aucune capacite hors ligne.

## Users
- Un seul utilisateur authentifie (email/mot de passe Supabase). Pas d'inscription publique, pas de multi-utilisateur, pas de partage.

## Goals
- CRUD exercices avec suppression bloquee si utilise (seance ou programme).
- Programmes ordonnes, occurrences multiples du meme exercice, valeurs par occurrence, position, categorie (liste fixe: Echauffement, Core Work, Finisher, Cardio; vide = "Sans categorie").
- Archivage de programmes; un programme archive ne lance pas de seance.
- Lancement de seance clone les entrees du programme; seance independante ensuite.
- Programme "EMPTY" pour seance sans exercice initial.
- Historique consultable et editable (derniere seance).
- Accueil: tuiles de lancement rapide, KPIs, programmes recents.
- Suppression de seance (cascade).
- Mobile-first, responsive, PWA installable, francais.

## v1 scope
Bibliotheque exercices, programmes, seances, historique, accueil, authentification, PWA, theme clair/sombre.

## Key REQ/NFR IDs
FR-001..FR-040 (voir spec.md). NFR: performance mobile, RLS, migration sûre, tests automatises.

## Constraints
- Supabase existant reutilise; aucune migration non inspectee; user_id text vs auth.uid() uuid.
- Pas d'offline, pas de sync differee.
- Libelles en francais; dates DD/MM/YYYY.
- Stack: Vite + React 19 + DaisyUI 5 + Tailwind 4 + Supabase JS; Vitest.

## Out of scope
- Multi-utilisateur, partage, coach, programmes communautaires.
- Capacite hors ligne / sync differee.
- Firebase (page de diagnostic optionnelle uniquement).
- Graphiques avances au-dela des KPI simples.