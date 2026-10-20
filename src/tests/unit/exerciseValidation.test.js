import { describe, it, expect } from 'vitest'
import { validateExercise, validateProgram } from '../../lib/validation.js'

describe('validateExercise', () => {
  it('should accept a valid exercise', () => {
    const result = validateExercise({
      name: 'Développé couché',
      description: 'Exercice de poitrine',
      muscle_group: 'Pectoraux',
      repetitions: 10,
      series: 3,
      poids: 60,
    })
    expect(result.valid).toBe(true)
    expect(result.errors).toEqual({})
    expect(result.data.name).toBe('Développé couché')
  })

  it('should reject empty name', () => {
    const result = validateExercise({
      name: '',
      repetitions: 10,
      series: 3,
      poids: 60,
    })
    expect(result.valid).toBe(false)
    expect(result.errors.name).toBe('Le nom est requis.')
  })

  it('should reject whitespace-only name', () => {
    const result = validateExercise({
      name: '   ',
      repetitions: 10,
      series: 3,
      poids: 60,
    })
    expect(result.valid).toBe(false)
    expect(result.errors.name).toBe('Le nom ne peut pas être vide.')
  })

  it('should trim the name', () => {
    const result = validateExercise({
      name: '  Développé couché  ',
      repetitions: 10,
      series: 3,
      poids: 60,
    })
    expect(result.valid).toBe(true)
    expect(result.data.name).toBe('Développé couché')
  })

  it('should reject negative repetitions', () => {
    const result = validateExercise({
      name: 'Test',
      repetitions: -1,
      series: 3,
      poids: 60,
    })
    expect(result.valid).toBe(false)
    expect(result.errors.repetitions).toBeDefined()
  })

  it('should accept zero repetitions', () => {
    const result = validateExercise({
      name: 'Test',
      repetitions: 0,
      series: 3,
      poids: 60,
    })
    expect(result.valid).toBe(true)
  })

  it('should accept null/undefined optional values', () => {
    const result = validateExercise({
      name: 'Test',
      repetitions: null,
      series: null,
      poids: null,
    })
    expect(result.valid).toBe(true)
  })
})

describe('validateProgram', () => {
  it('should accept a valid program', () => {
    const result = validateProgram({
      name: 'Programme Force',
      description: 'Programme de renforcement',
    })
    expect(result.valid).toBe(true)
    expect(result.errors).toEqual({})
  })

  it('should reject empty program name', () => {
    const result = validateProgram({
      name: '',
      description: 'Test',
    })
    expect(result.valid).toBe(false)
    expect(result.errors.name).toBe('Le nom est requis.')
  })
})
