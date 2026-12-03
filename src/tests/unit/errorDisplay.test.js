import { describe, it, expect } from 'vitest'
import { getErrorMessage, isNetworkError, connectionMessage } from '../../lib/errorDisplay.js'

describe('errorDisplay', () => {
  it('retourne le fallback sans erreur', () => {
    expect(getErrorMessage(null)).toBe('Une erreur est survenue.')
    expect(getErrorMessage(undefined, 'Autre')).toBe('Autre')
  })

  it('retourne une chaine telle quelle', () => {
    expect(getErrorMessage('boom')).toBe('boom')
  })

  it('extrait le message d une erreur', () => {
    expect(getErrorMessage({ message: 'oops' })).toBe('oops')
  })

  it('detecte les erreurs reseau', () => {
    expect(isNetworkError({ message: 'Failed to fetch' })).toBe(true)
    expect(isNetworkError({ message: 'network error' })).toBe(true)
    expect(isNetworkError({ message: 'RLS denied' })).toBe(false)
    expect(isNetworkError(null)).toBe(false)
  })

  it('produit un message de connexion dedie', () => {
    expect(connectionMessage({ message: 'Failed to fetch' })).toContain('Connexion')
    expect(connectionMessage({ message: 'other' })).toBe('other')
  })
})
