-- Index de performance TrackMe
-- À exécuter dans le SQL Editor du projet Supabase (ou via `supabase db push`).
-- Les index sont idempotents : la migration peut être rejouée sans erreur.

-- Recherche texte des exercices (ilike '%terme%') : un index B-tree classique
-- n'est pas utilisé pour les motifs commençant par %. L'index trigram l'est.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- exercices : listes et recherches filtrées par propriétaire (RLS user_id)
CREATE INDEX IF NOT EXISTS idx_exercices_user_created
  ON public.exercices (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_exercices_name_trgm
  ON public.exercices USING gin (name gin_trgm_ops);

-- programs : liste active/archivée triée par date
CREATE INDEX IF NOT EXISTS idx_programs_user_archive_created
  ON public.programs (user_id, archive, created_at DESC);

-- programmes_join_exercices : entrées d'un programme triées par position,
-- et vérification de suppression d'un exercice
CREATE INDEX IF NOT EXISTS idx_program_entries_program_position
  ON public.programmes_join_exercices (programme_id, position);

CREATE INDEX IF NOT EXISTS idx_program_entries_exercice
  ON public.programmes_join_exercices (exercice_id);

-- sessions : historique trié par date, et jointure vers le programme
CREATE INDEX IF NOT EXISTS idx_sessions_user_created
  ON public.sessions (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_sessions_program
  ON public.sessions (programme_id);

-- exercices_session : entrées d'une séance triées par position,
-- et vérification de suppression d'un exercice
CREATE INDEX IF NOT EXISTS idx_session_entries_session_position
  ON public.exercices_session (session_id, position);

CREATE INDEX IF NOT EXISTS idx_session_entries_exercice
  ON public.exercices_session (exercice_id);

-- Agrégats du tableau de bord (toutes les entrées de séance de l'utilisateur)
CREATE INDEX IF NOT EXISTS idx_session_entries_user
  ON public.exercices_session (user_id);

-- Analyse des index après exécution :
-- SELECT schemaname, tablename, indexname, indexdef
-- FROM pg_indexes
-- WHERE schemaname = 'public'
--   AND tablename IN ('exercices', 'programs', 'programmes_join_exercices', 'sessions', 'exercices_session')
-- ORDER BY tablename, indexname;
