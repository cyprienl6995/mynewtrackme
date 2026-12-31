import { describe, it, expect } from 'vitest'
import {
  CATEGORIES,
  getCategoryDisplay,
  getCategoryBadgeClass,
  isValidCategory,
} from '../../lib/categories.js'

describe('categories', () => {
  it('liste les 4 catégories fixes', () => {
    expect(CATEGORIES).toEqual(['Échauffement', 'Core Work', 'Finisher', 'Cardio'])
  })

  describe('getCategoryDisplay', () => {
    it('retourne la catégorie telle quelle si valide', () => {
      expect(getCategoryDisplay('Cardio')).toBe('Cardio')
      expect(getCategoryDisplay('Échauffement')).toBe('Échauffement')
    })

    it('retourne "Sans catégorie" pour null', () => {
      expect(getCategoryDisplay(null)).toBe('Sans catégorie')
    })

    it('retourne "Sans catégorie" pour undefined', () => {
      expect(getCategoryDisplay(undefined)).toBe('Sans catégorie')
    })

    it('retourne "Sans catégorie" pour chaîne vide', () => {
      expect(getCategoryDisplay('')).toBe('Sans catégorie')
    })

    it('retourne "Sans catégorie" pour chaîne espaces uniquement', () => {
      expect(getCategoryDisplay('   ')).toBe('Sans catégorie')
    })
  })

  describe('getCategoryBadgeClass', () => {
    it('retourne badge-warning pour Échauffement', () => {
      expect(getCategoryBadgeClass('Échauffement')).toBe('badge-warning')
    })

    it('retourne badge-primary pour Core Work', () => {
      expect(getCategoryBadgeClass('Core Work')).toBe('badge-primary')
    })

    it('retourne badge-error pour Finisher', () => {
      expect(getCategoryBadgeClass('Finisher')).toBe('badge-error')
    })

    it('retourne badge-success pour Cardio', () => {
      expect(getCategoryBadgeClass('Cardio')).toBe('badge-success')
    })

    it('retourne badge-ghost pour valeur inconnue ou vide', () => {
      expect(getCategoryBadgeClass(null)).toBe('badge-ghost')
      expect(getCategoryBadgeClass('Inconnu')).toBe('badge-ghost')
    })
  })

  describe('isValidCategory', () => {
    it('accepte les catégories valides', () => {
      expect(isValidCategory('Cardio')).toBe(true)
      expect(isValidCategory('Échauffement')).toBe(true)
    })

    it('accepte null et undefined (catégorie vide autorisée)', () => {
      expect(isValidCategory(null)).toBe(true)
      expect(isValidCategory(undefined)).toBe(true)
      expect(isValidCategory('')).toBe(true)
    })

    it('rejette une catégorie inconnue', () => {
      expect(isValidCategory('N importe quoi')).toBe(false)
    })
  })
})
