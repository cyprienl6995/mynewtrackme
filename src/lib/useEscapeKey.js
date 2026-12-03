import { useEffect } from 'react'

/**
 * Ferme l'element actif (modale) lorsque la touche Echap est pressee.
 * Accessibilite : permet de quitter une modale au clavier.
 *
 * @param {boolean} active - true si la modale est ouverte
 * @param {() => void} onClose - callback de fermeture
 */
export function useEscapeKey(active, onClose) {
  useEffect(() => {
    if (!active) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [active, onClose])
}
