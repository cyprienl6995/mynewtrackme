/**
 * Valide qu'un nom n'est pas vide après trim
 */
export function validateName(name) {
  if (!name || typeof name !== 'string') {
    return { valid: false, error: 'Le nom est requis.' }
  }
  const trimmed = name.trim()
  if (trimmed === '') {
    return { valid: false, error: 'Le nom ne peut pas être vide.' }
  }
  return { valid: true, value: trimmed }
}

/**
 * Valide qu'une valeur numérique est >= 0
 */
export function validateNonNegative(value, fieldName) {
  if (value === null || value === undefined || value === '') {
    return { valid: true, value: null }
  }
  const num = Number(value)
  if (isNaN(num) || num < 0) {
    return { valid: false, error: `${fieldName} doit être un nombre positif ou zéro.` }
  }
  return { valid: true, value: num }
}

/**
 * Valide les champs d'un exercice
 */
export function validateExercise({ name, description, muscle_group, repetitions, series, poids }) {
  const errors = {}

  const nameResult = validateName(name)
  if (!nameResult.valid) {
    errors.name = nameResult.error
  }

  const repsResult = validateNonNegative(repetitions, 'Répétitions')
  if (!repsResult.valid) {
    errors.repetitions = repsResult.error
  }

  const seriesResult = validateNonNegative(series, 'Séries')
  if (!seriesResult.valid) {
    errors.series = seriesResult.error
  }

  const poidsResult = validateNonNegative(poids, 'Poids')
  if (!poidsResult.valid) {
    errors.poids = poidsResult.error
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: {
      name: nameResult.valid ? nameResult.value : name,
      description: description || null,
      muscle_group: muscle_group || null,
      repetitions: repsResult.valid ? repsResult.value : repetitions,
      series: seriesResult.valid ? seriesResult.value : series,
      poids: poidsResult.valid ? poidsResult.value : poids,
    },
  }
}

/**
 * Liste des groupes musculaires existants dans la base de données.
 * Récupérés via MCP Supabase : SELECT DISTINCT muscle_group FROM exercices
 */
export const MUSCLE_GROUPS = [
  'Abdos',
  'Avant-bras',
  'Bras',
  'Dos',
  'Épaules',
  'Jambes',
  'Pectoraux',
]

/**
 * Valide les champs d'un programme
 */
export function validateProgram({ name, description }) {
  const errors = {}

  const nameResult = validateName(name)
  if (!nameResult.valid) {
    errors.name = nameResult.error
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: {
      name: nameResult.valid ? nameResult.value : name,
      description: description || null,
    },
  }
}
