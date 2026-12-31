import { describe, it, expect } from 'vitest'
import {
  computeTractionReps2027,
  countGoalSessions,
  GOAL_PROGRAM_IDS,
  TRACTION_EXERCISE_NAMES,
  YEAR_2027_START,
  YEAR_2028_START,
} from '../../lib/goalMetrics.js'

const SESSION_315 = { id: 100, programme_id: 315 }
const SESSION_316 = { id: 101, programme_id: 316 }
const SESSION_317 = { id: 102, programme_id: 317 }
const SESSION_OTHER = { id: 103, programme_id: 999 }

const EX_TRACTIONS = { id: 1, name: 'Tractions' }
const EX_TRACTIONS_L = { id: 2, name: 'Tractions lestées' }
const EX_AUTRE = { id: 3, name: 'Développé couché' }
const EX_VARIANTE = { id: 4, name: 'Tractions pronation' } // ne doit PAS etre comptee

const sessions = [SESSION_315, SESSION_316, SESSION_317, SESSION_OTHER]
const exercises = [EX_TRACTIONS, EX_TRACTIONS_L, EX_AUTRE, EX_VARIANTE]

describe('goalMetrics', () => {
  describe('GOAL_PROGRAM_IDS', () => {
    it('contient exactement 315, 316 et 317', () => {
      expect(GOAL_PROGRAM_IDS).toEqual([315, 316, 317])
    })
  })

  describe('TRACTION_EXERCISE_NAMES', () => {
    it('contient exactement Tractions et Tractions lestées', () => {
      expect(TRACTION_EXERCISE_NAMES).toEqual(['Tractions', 'Tractions lestées'])
    })
  })

  describe('bornes de lannee 2027', () => {
    it('YEAR_2027_START est le 1er janvier 2027 inclus', () => {
      expect(YEAR_2027_START).toBe(new Date('2027-01-01T00:00:00.000Z').getTime())
    })
    it('YEAR_2028_START est le 1er janvier 2028 exclus', () => {
      expect(YEAR_2028_START).toBe(new Date('2028-01-01T00:00:00.000Z').getTime())
    })
  })

  describe('computeTractionReps2027 - calcul series x repetitions', () => {
    it('calcule series x repetitions pour une entree valide', () => {
      const entries = [
        {
          id: 1,
          session_id: 100,
          exercice_id: 1,
          series: 3,
          repetitions: 10,
          created_at: '2027-03-15T10:00:00.000Z',
        },
      ]
      const result = computeTractionReps2027(entries, sessions, exercises)
      expect(result.total).toBe(30) // 3 x 10
      expect(result.details['Tractions']).toBe(30)
      expect(result.details['Tractions lestées']).toBe(0)
    })

    it('additionne plusieurs entrees du meme exercice', () => {
      const entries = [
        {
          id: 1,
          session_id: 100,
          exercice_id: 1,
          series: 3,
          repetitions: 10,
          created_at: '2027-03-15T10:00:00.000Z',
        },
        {
          id: 2,
          session_id: 100,
          exercice_id: 1,
          series: 2,
          repetitions: 5,
          created_at: '2027-04-01T00:00:00.000Z',
        },
      ]
      const result = computeTractionReps2027(entries, sessions, exercises)
      expect(result.total).toBe(40) // (3 x 10) + (2 x 5)
    })

    it('regroupe les deux types de tractions dans le total combiné', () => {
      const entries = [
        {
          id: 1,
          session_id: 100,
          exercice_id: 1,
          series: 3,
          repetitions: 10,
          created_at: '2027-03-15T10:00:00.000Z',
        },
        {
          id: 2,
          session_id: 100,
          exercice_id: 2,
          series: 4,
          repetitions: 6,
          created_at: '2027-03-16T00:00:00.000Z',
        },
      ]
      const result = computeTractionReps2027(entries, sessions, exercises)
      expect(result.total).toBe(54) // 30 + 24
      expect(result.details['Tractions']).toBe(30)
      expect(result.details['Tractions lestées']).toBe(24)
    })
  })

  describe('computeTractionReps2027 - filtrage par programme', () => {
    it('ignore les exercices de seances lies a d autres programmes', () => {
      const entries = [
        {
          id: 1,
          session_id: 103, // programme 999
          exercice_id: 1,
          series: 3,
          repetitions: 10,
          created_at: '2027-03-15T10:00:00.000Z',
        },
      ]
      const result = computeTractionReps2027(entries, sessions, exercises)
      expect(result.total).toBe(0)
    })

    it('ne compte que les seances des programmes 315, 316, 317', () => {
      const entries = [
        {
          id: 1,
          session_id: 100, // 315
          exercice_id: 1,
          series: 2,
          repetitions: 5,
          created_at: '2027-03-15T00:00:00.000Z',
        },
        {
          id: 2,
          session_id: 101, // 316
          exercice_id: 1,
          series: 3,
          repetitions: 4,
          created_at: '2027-03-15T00:00:00.000Z',
        },
        {
          id: 3,
          session_id: 102, // 317
          exercice_id: 1,
          series: 1,
          repetitions: 2,
          created_at: '2027-03-15T00:00:00.000Z',
        },
        {
          id: 4,
          session_id: 103, // 999 (ignoré)
          exercice_id: 1,
          series: 10,
          repetitions: 10,
          created_at: '2027-03-15T00:00:00.000Z',
        },
      ]
      const result = computeTractionReps2027(entries, sessions, exercises)
      expect(result.total).toBe(24) // 10 + 12 + 2
    })
  })

  describe('computeTractionReps2027 - bornes de lannee 2027', () => {
    it('inclut une entree creee le 1er janvier 2027 (borne basse incluse)', () => {
      const entries = [
        {
          id: 1,
          session_id: 100,
          exercice_id: 1,
          series: 1,
          repetitions: 5,
          created_at: '2027-01-01T00:00:00.000Z',
        },
      ]
      const result = computeTractionReps2027(entries, sessions, exercises)
      expect(result.total).toBe(5)
    })

    it('exclut une entree creee le 31 decembre 2026', () => {
      const entries = [
        {
          id: 1,
          session_id: 100,
          exercice_id: 1,
          series: 1,
          repetitions: 5,
          created_at: '2026-12-31T23:59:59.999Z',
        },
      ]
      const result = computeTractionReps2027(entries, sessions, exercises)
      expect(result.total).toBe(0)
    })

    it('exclut une entree creee le 1er janvier 2028 (borne haute exclue)', () => {
      const entries = [
        {
          id: 1,
          session_id: 100,
          exercice_id: 1,
          series: 1,
          repetitions: 5,
          created_at: '2028-01-01T00:00:00.000Z',
        },
      ]
      const result = computeTractionReps2027(entries, sessions, exercises)
      expect(result.total).toBe(0)
    })

    it('exclut une entree creee en 2028', () => {
      const entries = [
        {
          id: 1,
          session_id: 100,
          exercice_id: 1,
          series: 3,
          repetitions: 10,
          created_at: '2028-06-01T00:00:00.000Z',
        },
      ]
      const result = computeTractionReps2027(entries, sessions, exercises)
      expect(result.total).toBe(0)
    })
  })

  describe('computeTractionReps2027 - exclusion des variantes non demandees', () => {
    it('n inclut pas les tractions pronation (variante non demandee)', () => {
      const entries = [
        {
          id: 1,
          session_id: 100,
          exercice_id: 4, // Tractions pronation
          series: 3,
          repetitions: 10,
          created_at: '2027-03-15T00:00:00.000Z',
        },
      ]
      const result = computeTractionReps2027(entries, sessions, exercises)
      expect(result.total).toBe(0)
      expect(result.details['Tractions']).toBe(0)
      expect(result.details['Tractions lestées']).toBe(0)
    })
  })

  describe('computeTractionReps2027 - gestion des valeurs nulles et invalides', () => {
    it('ignore les valeurs series null', () => {
      const entries = [
        {
          id: 1,
          session_id: 100,
          exercice_id: 1,
          series: null,
          repetitions: 10,
          created_at: '2027-03-15T00:00:00.000Z',
        },
      ]
      const result = computeTractionReps2027(entries, sessions, exercises)
      expect(result.total).toBe(0)
    })

    it('ignore les valeurs repetitions undefined', () => {
      const entries = [
        {
          id: 1,
          session_id: 100,
          exercice_id: 1,
          series: 3,
          repetitions: undefined,
          created_at: '2027-03-15T00:00:00.000Z',
        },
      ]
      const result = computeTractionReps2027(entries, sessions, exercises)
      expect(result.total).toBe(0)
    })

    it('ignore les valeurs negatives', () => {
      const entries = [
        {
          id: 1,
          session_id: 100,
          exercice_id: 1,
          series: -3,
          repetitions: 10,
          created_at: '2027-03-15T00:00:00.000Z',
        },
        {
          id: 2,
          session_id: 100,
          exercice_id: 1,
          series: 3,
          repetitions: -10,
          created_at: '2027-03-15T00:00:00.000Z',
        },
      ]
      const result = computeTractionReps2027(entries, sessions, exercises)
      expect(result.total).toBe(0)
    })

    it('ignore les entrees sans created_at', () => {
      const entries = [
        {
          id: 1,
          session_id: 100,
          exercice_id: 1,
          series: 3,
          repetitions: 10,
          created_at: null,
        },
      ]
      const result = computeTractionReps2027(entries, sessions, exercises)
      expect(result.total).toBe(0)
    })

    it('ignore les entrees avec une date invalide', () => {
      const entries = [
        {
          id: 1,
          session_id: 100,
          exercice_id: 1,
          series: 3,
          repetitions: 10,
          created_at: 'not-a-date',
        },
      ]
      const result = computeTractionReps2027(entries, sessions, exercises)
      expect(result.total).toBe(0)
    })

    it('retourne des zeros pour une liste vide', () => {
      const result = computeTractionReps2027([], sessions, exercises)
      expect(result.total).toBe(0)
      expect(result.details['Tractions']).toBe(0)
      expect(result.details['Tractions lestées']).toBe(0)
    })

    it('ne plante pas avec des entrées null/undefined', () => {
      const result = computeTractionReps2027(null, sessions, exercises)
      expect(result.total).toBe(0)
    })
  })

  describe('countGoalSessions', () => {
    it('compte les seances des programmes 315, 316, 317 sans doublon', () => {
      const result = countGoalSessions(sessions)
      expect(result).toBe(3)
    })

    it('ignore les seances liees a d autres programmes', () => {
      const result = countGoalSessions([SESSION_OTHER, SESSION_OTHER])
      expect(result).toBe(0) // programme 999, pas dans la liste cible
    })

    it('retourne 0 pour une liste vide', () => {
      expect(countGoalSessions([])).toBe(0)
    })

    it('ne compte pas deux fois la meme seance', () => {
      const doubled = [...sessions, SESSION_315] // seance 100 en double
      expect(countGoalSessions(doubled)).toBe(3)
    })

    it('ne compte pas les entrees dexercice, seulement les seances', () => {
      // 3 seances distinctes meme si elles auraient plusieurs exercices
      expect(countGoalSessions(sessions)).toBe(3)
    })
  })
})
