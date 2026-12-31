/**
 * Indicateurs de performance pour la section "2027 goal" de la page d'accueil.
 *
 * Portee : uniquement les programmes 315, 316 et 317.
 *
 * Conventions :
 * - Les dates de reference utilisent created_at des lignes d'exercices de session
 *   (table exercices_session), pas la date de la séance ni celle du programme.
 * - Les valeurs nulles ou invalides pour series / repetitions sont ignorees
 *   (contribuent 0 au total).
 * - Aucune variante de traction en dehors de "Tractions" et "Tractions lestées"
 *   n'est incluse.
 */

import { entryReps } from './metrics.js'

// Programmes cibles pour la section 2027 goal.
export const GOAL_PROGRAM_IDS = [315, 316, 317]

// Noms d'exercices comptabilises pour l'indicateur "Tractions 2027".
export const TRACTION_EXERCISE_NAMES = ['Tractions', 'Tractions lestées']

// Bornes de l'annee 2027 : 1er janvier 2027 inclus, 1er janvier 2028 exclus.
export const YEAR_2027_START = new Date('2027-01-01T00:00:00.000Z').getTime()
export const YEAR_2028_START = new Date('2028-01-01T00:00:00.000Z').getTime()

/**
 * Verifie qu'une valeur numerique est valide (non null, non undefined, finite, >= 0).
 */
function isValidCount(value) {
  const n = Number(value)
  return Number.isFinite(n) && n >= 0
}

/**
 * Verifie qu'une date ISO se situe dans l'annee 2027 (bornes : [2027-01-01, 2028-01-01)).
 * Retourne false si la date est manquante, invalide ou hors borne.
 */
function isInYear2027(createdAt) {
  if (!createdAt) return false
  const time = new Date(createdAt).getTime()
  if (isNaN(time)) return false
  return time >= YEAR_2027_START && time < YEAR_2028_START
}

/**
 * Calcule le nombre total de repetitions de tractions realisees en 2027
 * pour les programmes 315, 316 et 317.
 *
 * @param {Array} sessionEntries - Lignes exercices_session (avec created_at, exercice_id, session_id, series, repetitions)
 * @param {Array} sessions - Lignes sessions (avec id, programme_id)
 * @param {Array} exercises - Lignes exercices (avec id, name)
 * @returns {Object} { total, details: { 'Tractions': number, 'Tractions lestées': number } }
 */
export function computeTractionReps2027(sessionEntries, sessions, exercises) {
  const goalSessionIds = new Set(
    (sessions || [])
      .filter((s) => GOAL_PROGRAM_IDS.includes(Number(s.programme_id)))
      .map((s) => s.id)
  )

  const tractionExerciseIds = new Set(
    (exercises || [])
      .filter((e) => TRACTION_EXERCISE_NAMES.includes(e.name))
      .map((e) => e.id)
  )

  const details = {}
  TRACTION_EXERCISE_NAMES.forEach((name) => {
    details[name] = 0
  })

  let total = 0

  ;(sessionEntries || []).forEach((entry) => {
    if (!goalSessionIds.has(entry.session_id)) return
    if (!tractionExerciseIds.has(entry.exercice_id)) return
    if (!isInYear2027(entry.created_at)) return
    if (!isValidCount(entry.series) || !isValidCount(entry.repetitions)) return

    const reps = entryReps(entry)
    total += reps

    const exercise = (exercises || []).find((e) => e.id === entry.exercice_id)
    const name = exercise ? exercise.name : null
    if (name && details[name] !== undefined) {
      details[name] += reps
    }
  })

  return { total, details }
}

/**
 * Calcule le nombre total de séances enregistrees pour les programmes 315, 316 et 317.
 * Chaque séance est comptee une seule fois. Aucune limite d'annee.
 *
 * @param {Array} sessions - Lignes sessions (avec id, programme_id)
 * @returns {number}
 */
export function countGoalSessions(sessions) {
  const uniqueSessionIds = new Set()
  ;(sessions || []).forEach((s) => {
    if (GOAL_PROGRAM_IDS.includes(Number(s.programme_id))) {
      uniqueSessionIds.add(s.id)
    }
  })
  return uniqueSessionIds.size
}
