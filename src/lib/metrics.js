/**
 * Metriques d'entrainement partagees (series, repetitions, tonnage, intensite).
 *
 * Source unique de verite pour le calcul des KPI, afin d'eviter la duplication
 * de la formule entre les services et les pages.
 *
 * Conventions :
 * - series d'une entree : entry.series (defaut 0)
 * - repetitions totales d'une entree : series * repetitions
 * - tonnage (charge) d'une entree : poids * series * repetitions
 * - intensite : tonnage / repetitions (0 si repetitions = 0)
 */

export function entrySeries(entry) {
  return entry?.series || 0
}

export function entryReps(entry) {
  return (entry?.series || 0) * (entry?.repetitions || 0)
}

export function entryTonnage(entry) {
  return (entry?.poids || 0) * (entry?.series || 0) * (entry?.repetitions || 0)
}

export function computeIntensity(tonnage, reps) {
  return reps > 0 ? tonnage / reps : 0
}

/**
 * Agrege une liste d'entrees (programme ou seance).
 * Retourne { count, series, reps, tonnage, intensity }.
 */
export function aggregateEntries(entries) {
  let tonnage = 0
  let reps = 0
  let series = 0
  ;(entries || []).forEach((entry) => {
    tonnage += entryTonnage(entry)
    reps += entryReps(entry)
    series += entrySeries(entry)
  })
  return {
    count: (entries || []).length,
    series,
    reps,
    tonnage,
    intensity: computeIntensity(tonnage, reps),
  }
}
