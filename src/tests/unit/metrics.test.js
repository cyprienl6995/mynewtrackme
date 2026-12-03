import { describe, it, expect } from 'vitest'
import {
  entrySeries,
  entryReps,
  entryTonnage,
  computeIntensity,
  aggregateEntries,
} from '../../lib/metrics.js'

describe('metrics', () => {
  it('calcule les repetitions et le tonnage d une entree', () => {
    const entry = { series: 3, repetitions: 10, poids: 50 }
    expect(entrySeries(entry)).toBe(3)
    expect(entryReps(entry)).toBe(30)
    expect(entryTonnage(entry)).toBe(1500)
  })

  it('traite les champs manquants comme zero', () => {
    expect(entryTonnage({})).toBe(0)
    expect(entryReps({ series: 3 })).toBe(0)
    expect(entryTonnage({ series: 3, repetitions: 10 })).toBe(0)
  })

  it('calcule une intensite nulle sans repetition', () => {
    expect(computeIntensity(0, 0)).toBe(0)
    expect(computeIntensity(1500, 30)).toBe(50)
  })

  it('agrege une liste d entrees', () => {
    const entries = [
      { series: 3, repetitions: 10, poids: 50 }, // tonnage 1500, reps 30
      { series: 4, repetitions: 5, poids: 20 }, // tonnage 400, reps 20
    ]
    const result = aggregateEntries(entries)
    expect(result.count).toBe(2)
    expect(result.series).toBe(7)
    expect(result.reps).toBe(50)
    expect(result.tonnage).toBe(1900)
    expect(result.intensity).toBeCloseTo(38, 5)
  })

  it('agrege une liste vide en zeros', () => {
    expect(aggregateEntries([])).toEqual({
      count: 0,
      series: 0,
      reps: 0,
      tonnage: 0,
      intensity: 0,
    })
    expect(aggregateEntries(null)).toEqual({
      count: 0,
      series: 0,
      reps: 0,
      tonnage: 0,
      intensity: 0,
    })
  })
})
