import { supabase } from './supabaseClient.js'
import { getCachedUserId } from './auth.js'
import { set, get, invalidate } from '../lib/cacheStore.js'

/**
 * Récupère l'identifiant utilisateur (text) depuis la session Supabase authentifiée.
 * Les politiques RLS comparent (auth.uid())::text = user_id, donc session.user.id (uuid)
 * casté en text est la valeur correcte à utiliser.
 */

/**
 * Récupère la liste des exercices de l'utilisateur connecté.
 * Le filtrage par user_id est appliqué, mais c'est la politique RLS
 * ((auth.uid())::text = user_id) qui fait foi au niveau de la base de données.
 */
// Colonnes réellement utilisées par l'interface (évite SELECT *)
const EXERCISE_COLUMNS = 'id, created_at, name, description, muscle_group, repetitions, series, poids'
const EXERCISES_PAGE_SIZE = 24

// Echappe les caracteres speciaux du motif LIKE (% et _) saisis par l'utilisateur,
// afin qu'ils soient traites comme des caracteres litteraux et non comme des jokers.
function escapeLikePattern(term) {
  return String(term ?? '').replace(/[\\%_]/g, '\\$&')
}

// Clé de cache centralisé (cacheStore) — TTL 30s
const CACHE_EXERCISES_ALL = 'exercises:all'
const CACHE_TTL = 30000

export function invalidateExercisesCache() {
  invalidate(CACHE_EXERCISES_ALL)
}

export async function fetchExercises() {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  const cached = get(CACHE_EXERCISES_ALL)
  if (cached !== null) {
    return { data: cached, error: null }
  }

  const { data, error } = await supabase
    .from('exercices')
    .select(EXERCISE_COLUMNS)
    .order('created_at', { ascending: false })

  if (error) {
    return { data: null, error }
  }

  const result = data || []
  set(CACHE_EXERCISES_ALL, result, CACHE_TTL)
  return { data: result, error: null }
}

/**
 * Liste paginée des exercices (écran Bibliothèque).
 * On demande une ligne de plus que la page pour savoir s'il en reste.
 */
export async function fetchExercisesPage({ page = 0, pageSize = EXERCISES_PAGE_SIZE } = {}) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, hasMore: false, error: { message: 'Utilisateur non authentifié.' } }
  }

  const from = page * pageSize
  const to = from + pageSize // inclusif : pageSize + 1 lignes

  const { data, error } = await supabase
    .from('exercices')
    .select(EXERCISE_COLUMNS)
    .order('created_at', { ascending: false })
    .range(from, to)

  if (error) {
    return { data: null, hasMore: false, error }
  }

  const rows = data || []
  return { data: rows.slice(0, pageSize), hasMore: rows.length > pageSize, error: null }
}

/**
 * Recherche des exercices par nom (ilike).
 * Le filtrage par user_id est appliqué, mais c'est la politique RLS
 * ((auth.uid())::text = user_id) qui fait foi au niveau de la base de données.
 */
export async function searchExercises(searchTerm) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  const { data, error } = await supabase
    .from('exercices')
    .select(EXERCISE_COLUMNS)
    .ilike('name', `%${escapeLikePattern(searchTerm)}%`)
    .order('created_at', { ascending: false })

  if (error) {
    return { data: null, error }
  }

  return { data: data || [], error: null }
}

/**
 * Recherche paginée des exercices (écran Bibliothèque).
 */
export async function searchExercisesPage(searchTerm, { page = 0, pageSize = EXERCISES_PAGE_SIZE } = {}) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, hasMore: false, error: { message: 'Utilisateur non authentifié.' } }
  }

  const from = page * pageSize
  const to = from + pageSize // inclusif : pageSize + 1 lignes

  const { data, error } = await supabase
    .from('exercices')
    .select(EXERCISE_COLUMNS)
    .ilike('name', `%${escapeLikePattern(searchTerm)}%`)
    .order('created_at', { ascending: false })
    .range(from, to)

  if (error) {
    return { data: null, hasMore: false, error }
  }

  const rows = data || []
  return { data: rows.slice(0, pageSize), hasMore: rows.length > pageSize, error: null }
}

/**
 * Crée un nouvel exercice.
 * Le user_id provient de la session authentifiée (RLS fait foi).
 */
export async function createExercise({ name, description, muscle_group, repetitions, series, poids }) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  const { data, error } = await supabase
    .from('exercices')
    .insert({
      user_id: userId,
      name,
      description: description || null,
      muscle_group: muscle_group || null,
      repetitions,
      series,
      poids,
    })
    .select(EXERCISE_COLUMNS)

  if (error) {
    return { data: null, error }
  }

  invalidateExercisesCache()
  return { data: data?.[0] ?? null, error: null }
}

/**
 * Met à jour un exercice existant.
 * Le filtrage par id ET user_id est appliqué, mais c'est la politique RLS
 * ((auth.uid())::text = user_id) qui fait foi au niveau de la base de données.
 */
export async function updateExercise({ id, name, description, muscle_group, repetitions, series, poids }) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  const { data, error } = await supabase
    .from('exercices')
    .update({
      name,
      description: description || null,
      muscle_group: muscle_group || null,
      repetitions,
      series,
      poids,
    })
    .eq('id', id)
    .eq('user_id', userId)
    .select(EXERCISE_COLUMNS)

  if (error) {
    return { data: null, error }
  }

  invalidateExercisesCache()
  return { data: data?.[0] ?? null, error: null }
}

/**
 * Supprime un exercice après vérification qu'il n'est utilisé nulle part.
 * Vérifie à la fois exercices_session ET programmes_join_exercices.
 */
export async function deleteExercise({ id }) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  // Vérifier si l'exercice est utilisé dans au moins une séance
  const { data: sessionRefs, error: sessionCheckError } = await supabase
    .from('exercices_session')
    .select('id')
    .eq('exercice_id', id)
    .limit(1)

  if (sessionCheckError) {
    return {
      data: null,
      error: {
        message: 'Vérification impossible (séances). Réessayez plus tard.',
        checkError: true,
      },
    }
  }

  if (sessionRefs && sessionRefs.length > 0) {
    return {
      data: null,
      error: {
        message: 'Cet exercice a déjà été utilisé dans une séance. Vous pouvez modifier son contenu, mais pas le supprimer.',
        blockedBySession: true,
      },
    }
  }

  // Vérifier si l'exercice est utilisé dans au moins un programme
  const { data: programRefs, error: programCheckError } = await supabase
    .from('programmes_join_exercices')
    .select('id')
    .eq('exercice_id', id)
    .limit(1)

  if (programCheckError) {
    return {
      data: null,
      error: {
        message: 'Vérification impossible (programmes). Réessayez plus tard.',
        checkError: true,
      },
    }
  }

  if (programRefs && programRefs.length > 0) {
    return {
      data: null,
      error: {
        message: 'Cet exercice est utilisé dans un ou plusieurs programmes. Supprimez d\'abord ses occurrences dans les programmes avant de pouvoir le supprimer de la bibliothèque.',
        blockedByProgram: true,
      },
    }
  }

  // Aucun référencement trouvé, autoriser la suppression
  const { data, error } = await supabase
    .from('exercices')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) {
    return { data: null, error }
  }

  invalidateExercisesCache()
  return { data, error: null }
}
