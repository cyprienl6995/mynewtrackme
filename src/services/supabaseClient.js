import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('[Supabase] Variables d\'environnement manquantes : VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY requises.')
}

// Une requête Supabase ne doit jamais bloquer l'interface indéfiniment.
// Au-delà de ce délai, on annule la requête et l'erreur remonte aux écrans.
const REQUEST_TIMEOUT_MS = 15000

async function fetchWithTimeout(input, init = {}) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  const externalSignal = init.signal
  const handleExternalAbort = () => controller.abort()

  if (externalSignal) {
    if (externalSignal.aborted) controller.abort()
    else externalSignal.addEventListener('abort', handleExternalAbort)
  }

  try {
    return await fetch(input, { ...init, signal: controller.signal })
  } catch (error) {
    // On distingue notre timeout d'une annulation volontaire de l'appelant.
    if (controller.signal.aborted && !externalSignal?.aborted) {
      const timeoutError = new Error(
        `Délai dépassé : Supabase n'a pas répondu en ${REQUEST_TIMEOUT_MS / 1000} s.`,
      )
      timeoutError.name = 'TimeoutError'
      throw timeoutError
    }
    throw error
  } finally {
    clearTimeout(timeoutId)
    externalSignal?.removeEventListener('abort', handleExternalAbort)
  }
}

// Client Supabase singleton
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  global: {
    fetch: fetchWithTimeout,
  },
})
