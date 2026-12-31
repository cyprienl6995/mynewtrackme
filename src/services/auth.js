import { supabase } from './supabaseClient.js'
import { set, get, invalidate } from '../lib/cacheStore.js'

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

// Cache de l'identifiant utilisateur (TTL 30s) via le store centralisé
const AUTH_CACHE_KEY = 'auth:userId'
const AUTH_CACHE_TTL = 30000 // 30s

export async function getCachedUserId() {
  const cached = get(AUTH_CACHE_KEY)
  if (cached) return cached

  const { data: { session }, error } = await supabase.auth.getSession()
  if (error || !session || !session.user) {
    set(AUTH_CACHE_KEY, null, AUTH_CACHE_TTL)
    return null
  }
  const userId = String(session.user.id)
  set(AUTH_CACHE_KEY, userId, AUTH_CACHE_TTL)
  return userId
}

export function clearCachedUserId() {
  invalidate(AUTH_CACHE_KEY)
}
