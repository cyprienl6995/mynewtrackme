import { Component } from 'react'

/**
 * Garde-fou global : capture les erreurs de rendu React et affiche un ecran de
 * secours au lieu d'une page blanche. Ne masque pas les erreurs de logique
 * metier (celles-ci restent gerees par les services via { data, error }).
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary] Erreur de rendu inattendue :', error, info)
  }

  handleReload = () => {
    this.setState({ hasError: false })
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-base-200">
          <div className="card bg-base-100 shadow-xl max-w-md w-full border border-base-content/10">
            <div className="card-body text-center">
              <h1 className="text-xl font-bold">Une erreur est survenue</h1>
              <p className="text-base-content/70">
                L&apos;application a rencontré un problème inattendu. Rechargez la page pour réessayer.
              </p>
              <button type="button" className="btn btn-primary mt-2" onClick={this.handleReload}>
                Recharger
              </button>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
