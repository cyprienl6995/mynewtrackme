-- RPC de réordonnancement atomique des entrées (programmes et séances).
--
-- Contexte : côté client (src/pages/Program.jsx, src/pages/Session.jsx), un
-- réordonnancement effectuait deux UPDATE distincts. En cas d'échec partiel,
-- les positions pouvaient devenir incohérentes. Cette fonction applique la
-- totalité des positions en une seule instruction atomique.
--
-- Idempotent : CREATE OR REPLACE FUNCTION (peut être rejoué sans erreur).
-- SECURITY INVOKER : la RLS de l'utilisateur authentifié s'applique (cohérent
-- avec le trigger trg_create_exercises_for_session).
--
-- Application côté client (à faire une fois la migration déployée) :
--   supabase.rpc('reorder_program_entries', { p_ids: [...] })
--   supabase.rpc('reorder_session_entries', { p_ids: [...] })
-- où p_ids est la liste ordonnée des identifiants d'entrées.

-- Réordonne les entrées d'un programme : p_ids = liste ordonnée d'ids.
CREATE OR REPLACE FUNCTION public.reorder_program_entries(p_ids bigint[])
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  UPDATE public.programmes_join_exercices AS e
  SET position = v.ord
  FROM (
    SELECT id, ordinality AS ord
    FROM unnest(p_ids) WITH ORDINALITY AS t(id, ordinality)
  ) AS v
  WHERE e.id = v.id;
END;
$$;

-- Réordonne les entrées d'une séance : p_ids = liste ordonnée d'ids.
CREATE OR REPLACE FUNCTION public.reorder_session_entries(p_ids bigint[])
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  UPDATE public.exercices_session AS e
  SET position = v.ord
  FROM (
    SELECT id, ordinality AS ord
    FROM unnest(p_ids) WITH ORDINALITY AS t(id, ordinality)
  ) AS v
  WHERE e.id = v.id;
END;
$$;
