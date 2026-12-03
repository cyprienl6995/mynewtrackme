import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/responsive.css'
import App from './App.jsx'
import { initTheme } from './lib/theme.js'
initTheme()

// Enregistrement du service worker PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      // Forcer la vérification de mise à jour
      reg.update();
      // Recharger la page quand un nouveau SW prend le contrôle
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });
    }).catch(() => {});
  });
}

import { onLCP, onINP, onCLS } from 'web-vitals'

// Les metriques Web Vitals ne sont journalisees qu'en developpement.
// En production, aucun endpoint RUM n'est branche : on evite le bruit en console.
if (import.meta.env.DEV) {
  onLCP((metric) => {
    console.log('LCP:', metric.value)
  })

  onINP((metric) => {
    console.log('INP:', metric.value)
  })

  onCLS((metric) => {
    console.log('CLS:', metric.value)
  })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)