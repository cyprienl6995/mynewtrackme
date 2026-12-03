import { describe, it, expect } from 'vitest'
import {
  CATEGORIES,
  getCategoryDisplay,
  getCategoryBadgeClass,
  isValidCategory,
} from '../../lib/categories.js'

describe('categories', () => {
  it('expose la liste fixe des categories', () => {
    expect(CATEGORIES).toEqual(['Échauffement', 'Core Work', 'Finisher', 'Cardio'])
  })

  it('affiche "Sans catégorie" pour null, vide ou espaces', () => {
    expect(getCategoryDisplay(null)).toBe('Sans catégorie')
    expect(getCategoryDisplay('')).toBe('Sans catégorie')
    expect(getCategoryDisplay('   ')).toBe('Sans catégorie')
  })

  it('affiche la categorie telle quelle', () => {
    expect(getCategoryDisplay('Cardio')).toBe('Cardio')
  })

  it('associe une classe de badge par categorie', () => {
    expect(getCategoryBadgeClass('Échauffement')).toBe('badge-warning')
    expect(getCategoryBadgeClass('Core Work')).toBe('badge-primary')
    expect(getCategoryBadgeClass('Finisher')).toBe('badge-error')
    expect(getCategoryBadgeClass('Cardio')).toBe('badge-success')
    expect(getCategoryBadgeClass(null)).toBe('badge-ghost')
  })

  it('valide les categories connues et vides', () => {
    expect(isValidCategory('Cardio')).toBe(true)
    expect(isValidCategory('')).toBe(true)
    expect(isValidCategory(null)).toBe(true)
    expect(isValidCategory('Inconnue')).toBe(false)
  })
})
