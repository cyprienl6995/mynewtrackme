/**
 * Cache mémoire centralisé pour l'application TrackMe.
 *
 * Remplace les caches dispersés (un par service) par un store unique,
 * avec invalidation ciblée et TTL par entrée.
 *
 * API :
 *   store.get(key)                  -> value | null
 *   store.set(key, value, ttlMs)    -> void
 *   store.invalidate(key)           -> void
 *   store.invalidatePattern(prefix) -> void (invalide toutes les clés commençant par prefix)
 *   store.clear()                   -> void
 */

const store = new Map()

/**
 * Récupère une valeur du cache si elle existe et n'est pas expirée.
 * @param {string} key
 * @returns {any|null}
 */
export function get(key) {
  const entry = store.get(key)
  if (!entry) return null
  if (Date.now() > entry.expiresAt) {
    store.delete(key)
    return null
  }
  return entry.value
}

/**
 * Stocke une valeur dans le cache avec un TTL.
 * @param {string} key
 * @param {any} value
 * @param {number} [ttlMs=30000] - TTL en millisecondes (défaut 30s)
 */
export function set(key, value, ttlMs = 30000) {
  store.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  })
}

/**
 * Invalide une clé spécifique.
 * @param {string} key
 */
export function invalidate(key) {
  store.delete(key)
}

/**
 * Invalide toutes les clés commençant par le préfixe donné.
 * @param {string} prefix
 */
export function invalidatePattern(prefix) {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key)
    }
  }
}

/**
 * Vide tout le cache.
 */
export function clear() {
  store.clear()
}

export default { get, set, invalidate, invalidatePattern, clear }
