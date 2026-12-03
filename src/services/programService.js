import { supabase } from './supabaseClient.js'
import { getCachedUserId } from './auth.js'

// Colonnes réellement utilisées par l'interface (évite SELECT *)
const PROGRAM_COLUMNS = 'id, created_at, name, description, archive'
const PROGRAM_ENTRY_COLUMNS = 'id, programme_id, exercice_id, series, poids, repetitions, position, category'
const PROGRAMS_PAGE_SIZE = 10

// Cache ciblé par programme : évite de recharger toutes les entrées à chaque écran.
const _programEntriesByProgram = new Map()

/**
 * Récupère l'identifiant utilisateur (text) depuis la session Supabase authentifiée.
 * Les politiques RLS comparent (auth.uid())::text = user_id.
 */

// ============================================================
// Programmes (table programs)
// ============================================================

/**
 * Récupère la liste des programmes de l'utilisateur connecté.
 * Si `includeArchived` est true, inclut les programmes archivés.
 */
// Cache mémoire court terme
const _programsCache = { true: null, false: null }
const _programsCacheAt = { true: 0, false: 0 }
const CACHE_TTL = 30000

export function invalidateProgramsCache() {
  _programsCache.true = null
  _programsCache.false = null
  _programsCacheAt.true = 0
  _programsCacheAt.false = 0
}

export async function fetchPrograms(includeArchived = false) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  const key = !!includeArchived
  const now = Date.now()
  if (_programsCache[key] && now - _programsCacheAt[key] < CACHE_TTL) {
    return { data: _programsCache[key], error: null }
  }

  let query = supabase
    .from('programs')
    .select(PROGRAM_COLUMNS)
    .order('created_at', { ascending: false })

  if (!includeArchived) {
    query = query.eq('archive', false)
  }

  const { data, error } = await query

  if (error) {
    return { data: null, error }
  }

  _programsCache[key] = data || []
  _programsCacheAt[key] = now
  return { data: _programsCache[key], error: null }
}

/**
 * Liste paginée des programmes (écran Historique).
 * On demande une ligne de plus que la page pour savoir s'il en reste.
 */
export async function fetchProgramsPage({ page = 0, pageSize = PROGRAMS_PAGE_SIZE, includeArchived = true } = {}) {
  const from = page * pageSize
  const to = from + pageSize // inclusif : pageSize + 1 lignes

  let query = supabase
    .from('programs')
    .select(PROGRAM_COLUMNS)
    .order('created_at', { ascending: false })

  if (!includeArchived) {
    query = query.eq('archive', false)
  }

  const { data, error } = await query.range(from, to)

  if (error) {
    return { data: null, hasMore: false, error }
  }

  const rows = data || []
  return { data: rows.slice(0, pageSize), hasMore: rows.length > pageSize, error: null }
}

/**
 * Crée un nouveau programme.
 */
export async function createProgram({ name, description }) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  const { data, error } = await supabase
    .from('programs')
    .insert({
      user_id: userId,
      name,
      description: description || null,
      archive: false,
    })
    .select(PROGRAM_COLUMNS)

  if (error) {
    return { data: null, error }
  }

  invalidateProgramsCache()
  return { data: data?.[0] ?? null, error: null }
}

/**
 * Met à jour un programme (nom, description, archivage).
 */
export async function updateProgram({ id, name, description, archive }) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  const updateData = {}
  if (name !== undefined) updateData.name = name
  if (description !== undefined) updateData.description = description
  if (archive !== undefined) updateData.archive = archive

  const { data, error } = await supabase
    .from('programs')
    .update(updateData)
    .eq('id', id)
    .select(PROGRAM_COLUMNS)

  if (error) {
    return { data: null, error }
  }

  if (!data || data.length === 0) {
    return { data: null, error: { message: 'Aucune ligne mise à jour. Vérifiez que vous êtes bien le propriétaire du programme.' } }
  }

  invalidateProgramsCache()
  return { data: data?.[0] ?? null, error: null }
}

/**
 * Archive ou désarchive un programme.
 */
export async function archiveProgram({ id, archive }) {
  return updateProgram({ id, archive })
}

// ============================================================
// Exercices de programme (table programmes_join_exercices)
// ============================================================

/**
 * Récupère les entrées d'un programme.
 */
export async function fetchProgramEntries(programmeId) {
  const now = Date.now()
  const cached = _programEntriesByProgram.get(programmeId)
  if (cached && now - cached.at < CACHE_TTL) {
    return { data: cached.data, error: null }
  }

  const { data, error } = await supabase
    .from('programmes_join_exercices')
    .select(PROGRAM_ENTRY_COLUMNS)
    .eq('programme_id', programmeId)
    .order('position', { ascending: true })

  if (error) {
    return { data: null, error }
  }
  _programEntriesByProgram.set(programmeId, { data: data || [], at: now })
  return { data: data || [], error: null }
}

/**
 * Ajoute un exercice à un programme (nouvelle occurrence).
 */
export async function addProgramEntry({
  programmeId,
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
    .from('programmes_join_exercices')
    .insert({
      programme_id: programmeId,
      exercice_id: exerciceId,
      user_id: userId,
      series: series || null,
      poids: poids || null,
      repetitions: repetitions || null,
      position: position || null,
      category: category || null,
    })
    .select(PROGRAM_ENTRY_COLUMNS)

  if (error) {
    return { data: null, error }
  }

  invalidateProgramEntriesCache()
  return { data: data?.[0] ?? null, error: null }
}

/**
 * Met à jour une entrée de programme.
 */
export async function updateProgramEntry({ id, series, poids, repetitions, position, category }) {
  const updateData = {}
  if (series !== undefined) updateData.series = series
  if (poids !== undefined) updateData.poids = poids
  if (repetitions !== undefined) updateData.repetitions = repetitions
  if (position !== undefined) updateData.position = position
  if (category !== undefined) updateData.category = category

  const { data, error } = await supabase
    .from('programmes_join_exercices')
    .update(updateData)
    .eq('id', id)
    .select(PROGRAM_ENTRY_COLUMNS)

  if (error) {
    return { data: null, error }
  }

  invalidateProgramEntriesCache()
  return { data: data?.[0] ?? null, error: null }
}

/**
 * Retire une entrée d'un programme.
 */
export async function removeProgramEntry({ id }) {
  const { data, error } = await supabase
    .from('programmes_join_exercices')
    .delete()
    .eq('id', id)

  if (error) {
    return { data: null, error }
  }

  invalidateProgramEntriesCache()
  return { data, error: null }
}

// ============================================================
// Indicateurs de programme
// ============================================================

/**
 * Calcule les indicateurs d'un programme.
 * Retourne : { entryCount, totalSeries, totalRepetitions, totalWeight }
 */
export function computeProgramIndicators(entries) {
  if (!entries || entries.length === 0) {
    return { entryCount: 0, totalSeries: 0, totalRepetitions: 0, totalWeight: 0, intensity: 0 }
  }

  let totalSeries = 0
  let totalRepetitions = 0
  let totalWeight = 0

  entries.forEach((entry) => {
    const series = entry.series || 0
    const repetitions = entry.repetitions || 0
    const poids = entry.poids || 0
    totalSeries += series
    // KPI repetitions = somme (series * repetitions) par entree
    totalRepetitions += series * repetitions
    // KPI charge = somme (series * repetitions * poids) par entree
    totalWeight += series * repetitions * poids
  })

  const intensity = totalRepetitions > 0 ? totalWeight / totalRepetitions : 0

  return {
    entryCount: entries.length,
    totalSeries,
    totalRepetitions,
    totalWeight,
    intensity: Math.round(intensity * 100) / 100,
  }
}

// Alias pour les seances (meme formule, memes champs)
export function computeSessionIndicators(entries) {
  return computeProgramIndicators(entries)
}

// ============================================================
// Toutes les entrées de programme (pour KPI globaux)
// ============================================================
// Cache mémoire court terme pour les entrées de programme
let _programEntriesCache = null
let _programEntriesCacheAt = 0

export function invalidateProgramEntriesCache() {
  _programEntriesCache = null
  _programEntriesCacheAt = 0
  _programEntriesByProgram.clear()
}

export async function fetchAllProgramEntries() {
  const now = Date.now()
  if (_programEntriesCache && now - _programEntriesCacheAt < CACHE_TTL) {
    return { data: _programEntriesCache, error: null }
  }

  const { data, error } = await supabase
    .from('programmes_join_exercices')
    .select(PROGRAM_ENTRY_COLUMNS)

  if (error) {
    return { data: null, error }
  }
  _programEntriesCache = data || []
  _programEntriesCacheAt = now
  return { data: _programEntriesCache, error: null }
}

// ============================================================
// Créer un programme à partir d'une session (duplication)
// ============================================================
export async function createProgramFromSession({ session, entries, name }) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  // 1. Créer le programme
  const progResult = await createProgram({
    name: name && name.trim() !== '' ? name.trim() : (session?.name || `Programme issu de la session`),
    description: session?.notes || null,
  })
  if (progResult.error || !progResult.data) {
    return { data: null, error: progResult.error || { message: 'Erreur lors de la création du programme.' } }
  }
  const program = progResult.data

  // 2. Copier les entrées de séance vers le programme (insert batch)
  const sorted = (entries || []).slice().sort((a, b) => (a.position || 0) - (b.position || 0))
  if (sorted.length > 0) {
    const userId = await getCachedUserId()
    const rows = sorted.map((e, i) => ({
      programme_id: program.id,
      exercice_id: e.exercice_id,
      user_id: userId,
      series: e.series || null,
      poids: e.poids || null,
      repetitions: e.repetitions || null,
      position: e.position ?? (i + 1),
      category: e.category || null,
    }))
    const { error: insertError } = await supabase
      .from('programmes_join_exercices')
      .insert(rows)
    if (insertError) {
      return { data: program, error: insertError }
    }
  }

  invalidateProgramsCache()
  invalidateProgramEntriesCache()
  return { data: program, error: null }
}
