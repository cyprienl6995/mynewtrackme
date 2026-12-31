import { describe, it, expect } from 'vitest'
import {
  validateName,
  validateNonNegative,
} from '../../lib/validation.js'

describe('validateName', () => {
  it('accepte un nom valide', () => {
    const result = validateName('Développé couché')
    expect(result.valid).toBe(true)
    expect(result.value).toBe('Développé couché')
  })

  it('rejette null', () => {
    const result = validateName(null)
    expect(result.valid).toBe(false)
    expect(result.error).toBe('Le nom est requis.')
  })

  it('rejette undefined', () => {
    const result = validateName(undefined)
    expect(result.valid).toBe(false)
    expect(result.error).toBe('Le nom est requis.')
  })

  it('rejette une chaîne vide (traité comme requis)', () => {
    const result = validateName('')
    expect(result.valid).toBe(false)
    expect(result.error).toBe('Le nom est requis.')
  })

  it('rejette une chaîne d espaces uniquement', () => {
    const result = validateName('   ')
    expect(result.valid).toBe(false)
    expect(result.error).toBe('Le nom ne peut pas être vide.')
  })

  it('trime les espaces autour du nom', () => {
    const result = validateName('  Développé couché  ')
    expect(result.valid).toBe(true)
    expect(result.value).toBe('Développé couché')
  })
})

describe('validateNonNegative', () => {
  it('accepte un nombre positif', () => {
    const result = validateNonNegative(10, 'Répétitions')
    expect(result.valid).toBe(true)
    expect(result.value).toBe(10)
  })

  it('accepte zéro', () => {
    const result = validateNonNegative(0, 'Séries')
    expect(result.valid).toBe(true)
    expect(result.value).toBe(0)
  })

  it('accepte null (valeur optionnelle)', () => {
    const result = validateNonNegative(null, 'Poids')
    expect(result.valid).toBe(true)
    expect(result.value).toBe(null)
  })

  it('accepte undefined (valeur optionnelle)', () => {
    const result = validateNonNegative(undefined, 'Poids')
    expect(result.valid).toBe(true)
    expect(result.value).toBe(null)
  })

  it('rejette un nombre négatif', () => {
    const result = validateNonNegative(-5, 'Séries')
    expect(result.valid).toBe(false)
    expect(result.error).toContain('Séries')
  })

  it('rejette NaN', () => {
    const result = validateNonNegative(NaN, 'Répétitions')
    expect(result.valid).toBe(false)
  })

  it('rejette une chaîne non numérique', () => {
    const result = validateNonNegative('abc', 'Répétitions')
    expect(result.valid).toBe(false)
  })
})
