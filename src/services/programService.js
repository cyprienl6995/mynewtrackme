import { supabase } from './supabaseClient.js'
import { getCachedUserId } from './auth.js'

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
export async function fetchPrograms(includeArchived = false) {
  const userId = await getCachedUserId()
  if (!userId) {
    return { data: null, error: { message: 'Utilisateur non authentifié.' } }
  }

  let query = supabase
    .from('programs')
    .select('*')
    .order('created_at', { ascending: false })

  if (!includeArchived) {
    query = query.eq('archive', false)
  }

  const { data, error } = await query

  if (error) {
    return { data: null, error }
  }

  return { data: data || [], error: null }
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
    .select()

  if (error) {
    return { data: null, error }
  }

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
    .select()

  if (error) {
    return { data: null, error }
  }

  if (!data || data.length === 0) {
    return { data: null, error: { message: 'Aucune ligne mise à jour. Vérifiez que vous êtes bien le propriétaire du programme.' } }
  }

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
  const { data, error } = await supabase
    .from('programmes_join_exercices')
    .select('*')
    .eq('programme_id', programmeId)
    .order('position', { ascending: true })

  if (error) {
    return { data: null, error }
  }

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
    .select()

  if (error) {
    return { data: null, error }
  }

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
    .select()

  if (error) {
    return { data: null, error }
  }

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
    return { entryCount: 0, totalSeries: 0, totalRepetitions: 0, totalWeight: 0 }
  }

  let totalSeries = 0
  let totalRepetitions = 0
  let totalWeight = 0

  entries.forEach((entry) => {
    totalSeries += entry.series || 0
    totalRepetitions += entry.repetitions || 0
    totalWeight += (entry.poids || 0) * (entry.series || 0) * (entry.repetitions || 0)
  })

  return {
    entryCount: entries.length,
    totalSeries,
    totalRepetitions,
    totalWeight,
  }
}

// ============================================================
// Toutes les entrées de programme (pour KPI globaux)
// ============================================================
export async function fetchAllProgramEntries() {
  const { data, error } = await supabase
    .from('programmes_join_exercices')
    .select('*')

  if (error) {
    return { data: null, error }
  }
  return { data: data || [], error: null }
}
