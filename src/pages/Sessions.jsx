import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, Dumbbell, ArrowLeft, AlertTriangle, CheckCircle } from 'lucide-react'
import { fetchSessionsPage } from '../services/sessionService.js'
import { SessionsSkeleton } from '../components/Skeletons.jsx'

export default function Sessions() {
  const navigate = useNavigate()
  const onOpenSession = (id) => navigate(`/session/${id}`)
  const onBack = () => navigate('/')
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [error, setError] = useState(null)

  const load = useCallback(async ({ append = false, pageIndex = 0 } = {}) => {
    if (append) setLoadingMore(true)
    else {
      setLoading(true)
      setError(null)
    }

    const result = await fetchSessionsPage({ page: pageIndex })
    if (result.error) setError('Erreur lors du chargement des séances.')
    else {
      const rows = result.data || []
      setSessions((prev) => (append ? [...prev, ...rows] : rows))
      setPage(pageIndex)
      setHasMore(Boolean(result.hasMore))
    }

    if (append) setLoadingMore(false)
    else setLoading(false)
  }, [])

  useEffect(() => {
    const run = async () => { await load() }
    run()
  }, [load])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        {onBack && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Retour
          </button>
        )}
        <h1 className="text-2xl font-bold">Mes séances</h1>
      </div>

      {error && (
        <div className="alert alert-error mb-6">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <SessionsSkeleton />
      ) : sessions.length === 0 ? (
        <div className="card bg-base-100 text-center py-20 shadow-sm border border-base-content/10">
          <div className="card-body">
            <Dumbbell className="mx-auto mb-4 text-primary/30" size={96} />
            <h3 className="text-xl font-semibold mb-2">Aucune séance</h3>
            <p className="text-neutral-content/70">Lancez une séance depuis un programme.</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => (
            <button
              key={s.id}
              type="button"
              className="card perf-list-item bg-base-100 shadow-sm border border-base-content/10 hover:shadow-md transition-shadow w-full text-left"
              onClick={() => onOpenSession(s.id)}
            >
              <div className="card-body p-4 flex flex-row items-center justify-between">
                <div>
                  <h4 className="font-bold">{s.name || 'Séance'}</h4>
                  <div className="flex items-center gap-2 text-xs text-base-content/60 mt-1">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(s.created_at).toLocaleDateString('fr-FR')}</span>
                  </div>
                </div>
                <CheckCircle className="w-5 h-5 text-primary/60" />
              </div>
            </button>
          ))}
          {hasMore && (
            <div className="flex justify-center pt-3">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => load({ append: true, pageIndex: page + 1 })}
                disabled={loadingMore}
              >
                {loadingMore ? 'Chargement…' : 'Charger plus'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}