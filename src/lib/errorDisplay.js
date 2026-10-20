/**
 * Helpers d'affichage d'erreur et d'état de connexion/sauvegarde.
 */

export function getErrorMessage(error, fallback = 'Une erreur est survenue.') {
  if (!error) return fallback
  if (typeof error === 'string') return error
  if (error.message) return error.message
  return fallback
}

export function isNetworkError(error) {
  if (!error) return false
  const msg = (error.message || '').toLowerCase()
  return msg.includes('network') || msg.includes('fetch') || msg.includes('failed to fetch')
}

export function connectionMessage(error) {
  if (isNetworkError(error)) {
    return 'Connexion à Supabase impossible. Vérifiez votre connexion internet.'
  }
  return getErrorMessage(error, 'Erreur de sauvegarde.')
}