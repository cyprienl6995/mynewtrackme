import { supabase } from './supabaseClient.js'

/**
 * Connexion avec email et mot de passe
 */
export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    return { data: null, error }
  }
  return { data, error: null }
}

/**
 * Déconnexion
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) {
    return { error }
  }
  return { error: null }
}

/**
 * Récupérer la session actuelle
 */
export async function getSession() {
  const { data, error } = await supabase.auth.getSession()
  if (error) {
    return { session: null, error }
  }
  return { session: data.session, error: null }
}

/**
 * Écouter les changements d'état d'authentification
 */
export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session)
  })
}

// Cache de l'identifiant utilisateur pour éviter des appels répétés à getSession()
let cachedUserId = null
let cachedAt = 0
const CACHE_TTL = 30000 // 30s

export async function getCachedUserId() {
  const now = Date.now()
  if (cachedUserId && now - cachedAt < CACHE_TTL) {
    return cachedUserId
  }
  const { data: { session }, error } = await supabase.auth.getSession()
  if (error || !session || !session.user) {
    cachedUserId = null
    cachedAt = 0
    return null
  }
  cachedUserId = String(session.user.id)
  cachedAt = now
  return cachedUserId
}

export function clearCachedUserId() {
  cachedUserId = null
  cachedAt = 0
}
