/**
 * Liste fixe des catégories autorisées pour les entrées de programme et de séance.
 * Aucune table dédiée `categories` n'est nécessaire (clarification Q3).
 */
export const CATEGORIES = [
  'Échauffement',
  'Core Work',
  'Finisher',
  'Cardio',
]

/**
 * Retourne le libellé d'affichage pour une catégorie.
 * Si la catégorie est NULL, vide ou uniquement des espaces, retourne 'Sans catégorie'.
 * Aucune ligne ne stocke la chaîne littérale 'Sans catégorie' en base.
 */
export function getCategoryDisplay(category) {
  if (!category || category.trim() === '') {
    return 'Sans catégorie'
  }
  return category
}

/**
 * Vérifie si une valeur est une catégorie valide de la liste fixe.
 */
/**
 * Retourne la classe DaisyUI de badge associee a une categorie.
 * Permet un affichage colore par categorie.
 */
export function getCategoryBadgeClass(category) {
  const display = getCategoryDisplay(category)
  switch (display) {
    case 'Échauffement':
      return 'badge-warning'
    case 'Core Work':
      return 'badge-primary'
    case 'Finisher':
      return 'badge-error'
    case 'Cardio':
      return 'badge-success'
    default:
      return 'badge-ghost'
  }
}

export function isValidCategory(category) {
  if (!category || category.trim() === '') {
    return true
  }
  return CATEGORIES.includes(category.trim())
}
