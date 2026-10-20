import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import { signIn, getSession, onAuthStateChange } from '../services/auth.js'

const FORM_CONFIG = {
  title: 'Connexion',
  subtitle: 'Connectez-vous pour accéder à votre suivi d\'entraînement.',
  emailLabel: 'Email',
  emailPlaceholder: 'votre@email.com',
  passwordLabel: 'Mot de passe',
  passwordPlaceholder: '••••••••',
  submitLabel: 'Se connecter',
  submitLoadingLabel: 'Connexion en cours…',
  errorGeneric: 'Erreur de connexion inconnue.',
  errors: {
    invalidCredentials: 'Email ou mot de passe incorrect.',
    accountNotFound: 'Aucun compte trouvé avec cet email.',
    tooManyRequests: 'Trop de tentatives. Veuillez réessayer plus tard.',
    network: 'Impossible de se connecter au serveur. Vérifiez votre connexion internet.',
  },
}

function mapAuthErrorToMessage(error) {
  const message = (error && error.message) || ''
  const lower = message.toLowerCase()

  if (lower.includes('invalid login') || lower.includes('email not confirmed')) {
    return FORM_CONFIG.errors.invalidCredentials
  }
  if (lower.includes('too many requests') || lower.includes('rate limit')) {
    return FORM_CONFIG.errors.tooManyRequests
  }
  if (lower.includes('network') || lower.includes('failed to fetch')) {
    return FORM_CONFIG.errors.network
  }
  return FORM_CONFIG.errorGeneric
}

function LoginForm({ onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleChangeEmail = useCallback((e) => {
    setEmail(e.target.value)
    if (error) setError(null)
  }, [error])

  const handleChangePassword = useCallback((e) => {
    setPassword(e.target.value)
    if (error) setError(null)
  }, [error])

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { data, error: authError } = await signIn({ email, password })

      if (authError) {
        const userMessage = mapAuthErrorToMessage(authError)
        setError(userMessage)
        setLoading(false)
        return
      }

      if (data && data.user) {
        onLoginSuccess()
      } else {
        setError(FORM_CONFIG.errorGeneric)
        setLoading(false)
      }
    } catch {
      setError(FORM_CONFIG.errors.network)
      setLoading(false)
    }
  }, [email, password, onLoginSuccess])

  return (
    <section className="card w-full max-w-md shadow-xl bg-base-100 border border-base-content/10">
      <div className="card-body px-8 py-10">
        <div className="mb-8 text-center">
          <h2 className="card-title text-2xl font-bold">{FORM_CONFIG.title}</h2>
          <p className="text-sm text-base-content/70 mt-2">
            {FORM_CONFIG.subtitle}
          </p>
        </div>

        {error && (
          <div className="alert alert-error mb-6" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="form-control">
            <label className="label" htmlFor="login-email">
              <span className="label-text">{FORM_CONFIG.emailLabel}</span>
              <span className="label-text-alt text-error-content">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder={FORM_CONFIG.emailPlaceholder}
              value={email}
              onChange={handleChangeEmail}
              required
              className="input input-bordered w-full input-lg"
              aria-describedby="login-email-hint"
            />
            <span id="login-email-hint" className="form-text text-base-content/50">
              Exemple : prenom.nom@example.com
            </span>
          </div>

          <div className="form-control">
            <label className="label" htmlFor="login-password">
              <span className="label-text">{FORM_CONFIG.passwordLabel}</span>
              <span className="label-text-alt text-error-content">*</span>
            </label>
            <input
              id="login-password"
              type="password"
              name="current-password"
              autoComplete="current-password"
              placeholder={FORM_CONFIG.passwordPlaceholder}
              value={password}
              onChange={handleChangePassword}
              required
              className="input input-bordered w-full input-lg"
              aria-describedby="login-password-hint"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full btn-lg"
            aria-busy={loading}
          >
            {loading ? (
              <>
                <span className="loading loading-spinner loading-sm mr-2" />
                {FORM_CONFIG.submitLoadingLabel}
              </>
            ) : (
              FORM_CONFIG.submitLabel
            )}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-base-content/10 text-center">
          <p className="text-sm text-base-content/60">
            Pas encore de compte ? Contactez l\'administrateur.
          </p>
        </div>
      </div>
    </section>
  )
}

export function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const onLoginSuccess = useCallback(() => { login(); navigate('/') }, [login, navigate])
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    const init = async () => {
      try {
        const { session: currentSession } = await getSession()
        if (mounted) {
          setSession(currentSession)
        }
      } catch {
        if (mounted) {
          setSession(null)
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    init()

    const { data } = onAuthStateChange((event, currentSession) => {
      if (mounted) {
        setSession(currentSession)
        setLoading(false)

        if (currentSession && onLoginSuccess) {
          onLoginSuccess(currentSession)
        }
      }
    })

    return () => {
      mounted = false
      if (data && data.subscription) {
        data.subscription.unsubscribe()
      }
    }
  }, [onLoginSuccess])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-base-content/5">
        <div className="text-center">
          <span className="loading loading-spinner loading-lg" />
          <p className="mt-2 text-base-content">Chargement…</p>
        </div>
      </div>
    )
  }

  if (session) {
    if (onLoginSuccess) {
      onLoginSuccess(session)
    }
    return null
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-base-content/5 p-4">
      <LoginForm onLoginSuccess={onLoginSuccess} />
    </div>
  )
}

export default LoginPage
