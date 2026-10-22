import { supabase } from './supabaseClient.js'
import { getCachedUserId } from './auth.js'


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
    .select()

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
    .select('*')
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
    .select()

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
  const { data, error } = await supabase
    .from('exercices_session')
    .select('*')
    .eq('session_id', sessionId)
    .order('position', { ascending: true })

  if (error) {
    return { data: null, error }
  }
  return { data: data || [], error: null }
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
    .select()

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
    .select()

  if (error) {
    return { data: null, error }
  }
  invalidateAllSessionEntriesCache()
  return { data: data?.[0] ?? null, error: null }
}

// ============================================================
// Liste des séances (historique)
// ============================================================

// Cache mémoire court terme
let _sessionsCache = null
let _sessionsCacheAt = 0
const CACHE_TTL = 30000

export function invalidateSessionsCache() {
  _sessionsCache = null
  _sessionsCacheAt = 0
}

export async function fetchSessions() {
  const now = Date.now()
  if (_sessionsCache && now - _sessionsCacheAt < CACHE_TTL) {
    return { data: _sessionsCache, error: null }
  }

  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    return { data: null, error }
  }
  _sessionsCache = data || []
  _sessionsCacheAt = now
  return { data: _sessionsCache, error: null }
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
// Cache mémoire court terme pour toutes les entrées de séance
let _allSessionEntriesCache = null
let _allSessionEntriesCacheAt = 0

export function invalidateAllSessionEntriesCache() {
  _allSessionEntriesCache = null
  _allSessionEntriesCacheAt = 0
}

export async function fetchAllSessionEntries() {
  const now = Date.now()
  if (_allSessionEntriesCache && now - _allSessionEntriesCacheAt < CACHE_TTL) {
    return { data: _allSessionEntriesCache, error: null }
  }

  const { data, error } = await supabase
    .from('exercices_session')
    .select('*')

  if (error) {
    return { data: null, error }
  }
  _allSessionEntriesCache = data || []
  _allSessionEntriesCacheAt = now
  return { data: _allSessionEntriesCache, error: null }
}
