import { useEffect, useState } from 'react'
import { initializeApp, getApps } from 'firebase/app'
import { firebaseConfig, isFirebaseConfigured } from '../services/firebaseConfig.js'

export default function FirebaseTest() {
  const [status, setStatus] = useState('En attente…')
  const [details, setDetails] = useState('')

  useEffect(() => {
    const run = () => {
      if (!isFirebaseConfigured()) {
        setStatus('❌ Configuration Firebase manquante')
        setDetails('Renseignez les variables VITE_FIREBASE_* dans .env puis rebuild.')
        return
      }
      try {
        const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
        setStatus('✅ Firebase initialisé avec succès')
        setDetails(`Projet : ${firebaseConfig.projectId} | App name : ${app.name}`)
      } catch (err) {
        setStatus('❌ Erreur d\'initialisation')
        setDetails(err?.message || String(err))
      }
    }
    run()
  }, [])

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Test Firebase</h1>
      <div className="card bg-base-100 shadow-sm border border-base-content/10 p-6">
        <p className="text-lg font-semibold mb-2">{status}</p>
        <p className="text-sm text-base-content/70 break-all">{details}</p>
        <div className="mt-4 text-xs text-base-content/50">
          <p>Configuration lue :</p>
          <pre className="bg-base-200 p-3 rounded mt-2 overflow-x-auto">
{JSON.stringify(firebaseConfig, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  )
}