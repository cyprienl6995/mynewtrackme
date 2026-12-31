import { supabase } from './supabaseClient.js'
import { getCachedUserId } from './auth.js'
import { set, get, invalidate } from '../lib/cacheStore.js'

// Colonnes réellement utilisées par l'interface (évite SELECT *)
const SESSION_COLUMNS = 'id, created_at, programme_id, name, notes'
const SESSION_ENTRY_COLUMNS = 'id, session_id, exercice_id, series, poids, repetitions, position, category, created_at'
const CACHE_TTL = 30000
const SESSIONS_PAGE_SIZE = 10

// Clés de cache centralisé (cacheStore) — TTL 30s
const CACHE_SESSIONS_ALL = 'sessions:all'
const CACHE_SESSIONS_ALL_ENTRIES = 'sessions:allEntries'
const CACHE_SESSION_ENTRIES = (sessionId) => `session:entries:${sessionId}`


function formatDateFr(date) {
  const d = String(date.getDate()).padStart(2, '0')
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const y = date.getFullYear()
  return `${d}/${m}/${y}`
}

// ============================================================
// Sessions
// ============================================================

export async function launchSession({ programmeId }) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  const now = new Date()
  const name = `Session du ${formatDateFr(now)}`

  const { data, error } = await supabase
    .from('sessions')
    .insert({
      user_id: userId,
      programme_id: programmeId ?? null,
      name,
    })
    .select(SESSION_COLUMNS)

  if (error) {
    return { data: null, error }
  }

  invalidateSessionsCache()
  invalidateAllSessionEntriesCache()
  return { data: data?.[0] ?? null, error: null }
}

export async function fetchSession(sessionId) {
  const { data, error } = await supabase
    .from('sessions')
    .select(SESSION_COLUMNS)
    .eq('id', sessionId)
    .single()

  if (error) {
    return { data: null, error }
  }
  return { data, error: null }
}

export async function updateSession({ id, name, notes }) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  const updateData = {}
  if (name !== undefined) updateData.name = name
  if (notes !== undefined) updateData.notes = notes

  const { data, error } = await supabase
    .from('sessions')
    .update(updateData)
    .eq('id', id)
    .eq('user_id', userId)
    .select(SESSION_COLUMNS)

  if (error) {
    return { data: null, error }
  }
  invalidateSessionsCache()
  return { data: data?.[0] ?? null, error: null }
}

// ============================================================
// Exercices de séance (table exercices_session)
// ============================================================

export async function fetchSessionEntries(sessionId) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  const cacheKey = CACHE_SESSION_ENTRIES(sessionId)
  const cached = get(cacheKey)
  if (cached !== null) {
    return { data: cached, error: null }
  }

  const { data, error } = await supabase
    .from('exercices_session')
    .select(SESSION_ENTRY_COLUMNS)
    .eq('session_id', sessionId)
    .eq('user_id', userId)
    .order('position', { ascending: true })

  if (error) {
    return { data: null, error }
  }
  const result = data || []
  set(cacheKey, result, CACHE_TTL)
  return { data: result, error: null }
}

export async function updateSessionEntry({ id, series, poids, repetitions, position, category }) {
  const updateData = {}
  if (series !== undefined) updateData.series = series
  if (poids !== undefined) updateData.poids = poids
  if (repetitions !== undefined) updateData.repetitions = repetitions
  if (position !== undefined) updateData.position = position
  if (category !== undefined) updateData.category = category

  const { data, error } = await supabase
    .from('exercices_session')
    .update(updateData)
    .eq('id', id)
    .select(SESSION_ENTRY_COLUMNS)

  if (error) {
    return { data: null, error }
  }
  invalidateAllSessionEntriesCache()
  return { data: data?.[0] ?? null, error: null }
}

export async function removeSessionEntry({ id }) {
  const { data, error } = await supabase
    .from('exercices_session')
    .delete()
    .eq('id', id)

  if (error) {
    return { data: null, error }
  }
  invalidateAllSessionEntriesCache()
  return { data, error: null }
}

export async function addSessionEntry({
  sessionId,
  exerciceId,
  series,
  poids,
  repetitions,
  position,
  category,
}) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  const { data, error } = await supabase
    .from('exercices_session')
    .insert({
      session_id: sessionId,
      exercice_id: exerciceId,
      user_id: userId,
      series: series || null,
      poids: poids || null,
      repetitions: repetitions || null,
      position: position || null,
      category: category || null,
    })
    .select(SESSION_ENTRY_COLUMNS)

  if (error) {
    return { data: null, error }
  }
  invalidateAllSessionEntriesCache()
  return { data: data?.[0] ?? null, error: null }
}

// ============================================================
// Liste des séances (historique)
// ============================================================

export function invalidateSessionsCache() {
  invalidate(CACHE_SESSIONS_ALL)
}

export async function fetchSessions() {
  const cached = get(CACHE_SESSIONS_ALL)
  if (cached !== null) {
    return { data: cached, error: null }
  }

  const { data, error } = await supabase
    .from('sessions')
    .select(SESSION_COLUMNS)
    .order('created_at', { ascending: false })

  if (error) {
    return { data: null, error }
  }
  const result = data || []
  set(CACHE_SESSIONS_ALL, result, CACHE_TTL)
  return { data: result, error: null }
}

/**
 * Liste paginée des séances (écrans Séances et Historique).
 * Inclut le nom du programme rattaché via jointure.
 * On demande une ligne de plus que la page pour savoir s'il en reste.
 */
export async function fetchSessionsPage({ page = 0, pageSize = SESSIONS_PAGE_SIZE } = {}) {
  const from = page * pageSize
  const to = from + pageSize // inclusif : pageSize + 1 lignes

  const { data, error } = await supabase
    .from('sessions')
    .select('*, programs(name)')
    .order('created_at', { ascending: false })
    .range(from, to)

  if (error) {
    return { data: null, hasMore: false, error }
  }

  const rows = data || []
  return { data: rows.slice(0, pageSize), hasMore: rows.length > pageSize, error: null }
}

/**
 * Charge les entrées de séance pour plusieurs IDs de séance en une seule requête.
 * Retourne un tableau d'entrées { session_id, series, poids, repetitions }.
 */
export async function fetchSessionEntriesBySessionIds(sessionIds) {
  if (!sessionIds || sessionIds.length === 0) {
    return { data: [], error: null }
  }

  const { data, error } = await supabase
    .from('exercices_session')
    .select('session_id, series, poids, repetitions')
    .in('session_id', sessionIds)

  if (error) {
    return { data: null, error }
  }
  return { data: data || [], error: null }
}

// ============================================================
// Suppression d'une séance (cascade sur exercices_session)
// ============================================================

export async function deleteSession({ id }) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  const { data, error } = await supabase
    .from('sessions')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) {
    return { data: null, error }
  }
  invalidateSessionsCache()
  invalidateAllSessionEntriesCache()
  return { data, error: null }
}

// ============================================================
// Toutes les entrées de séance (pour KPI par programme)
// ============================================================
export function invalidateAllSessionEntriesCache() {
  invalidate(CACHE_SESSIONS_ALL_ENTRIES)
}

export async function fetchAllSessionEntries() {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  const cached = get(CACHE_SESSIONS_ALL_ENTRIES)
  if (cached !== null) {
    return { data: cached, error: null }
  }

  const { data, error } = await supabase
    .from('exercices_session')
    .select(SESSION_ENTRY_COLUMNS)
    .eq('user_id', userId)

  if (error) {
    return { data: null, error }
  }
  const result = data || []
  set(CACHE_SESSIONS_ALL_ENTRIES, result, CACHE_TTL)
  return { data: result, error: null }
}
