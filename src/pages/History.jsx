import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, BookOpen, ClipboardList, AlertTriangle, ArrowLeft, ChevronUp } from 'lucide-react'
import { fetchProgramsPage } from '../services/programService.js'
import { fetchSessionsPage } from '../services/sessionService.js'
import { HistorySkeleton } from '../components/Skeletons.jsx'

export default function History() {
  const navigate = useNavigate()
  const onOpenProgram = (id) => id ? navigate(`/programs?program=${id}`) : navigate('/programs')
  const onOpenSession = (id) => navigate(`/session/${id}`)
  const onBack = () => navigate('/')
  const [programs, setPrograms] = useState([])
  const [sessions, setSessions] = useState([])
  const [programsPage, setProgramsPage] = useState(0)
  const [sessionsPage, setSessionsPage] = useState(0)
  const [programsHasMore, setProgramsHasMore] = useState(false)
  const [sessionsHasMore, setSessionsHasMore] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingMorePrograms, setLoadingMorePrograms] = useState(false)
  const [loadingMoreSessions, setLoadingMoreSessions] = useState(false)
  const [error, setError] = useState(null)
  const [showScrollTop, setShowScrollTop] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const [pRes, sRes] = await Promise.all([
      fetchProgramsPage({ page: 0, includeArchived: true }),
      fetchSessionsPage({ page: 0 }),
    ])
    if (pRes.error || sRes.error) setError('Erreur lors du chargement de l\'historique.')
    else {
      setPrograms(pRes.data || [])
      setSessions(sRes.data || [])
      setProgramsPage(0)
      setSessionsPage(0)
      setProgramsHasMore(Boolean(pRes.hasMore))
      setSessionsHasMore(Boolean(sRes.hasMore))
    }
    setLoading(false)
  }, [])

  const loadMorePrograms = async () => {
    setLoadingMorePrograms(true)
    const nextPage = programsPage + 1
    const result = await fetchProgramsPage({ page: nextPage, includeArchived: true })
    if (!result.error) {
      setPrograms((prev) => [...prev, ...(result.data || [])])
      setProgramsPage(nextPage)
      setProgramsHasMore(Boolean(result.hasMore))
    }
    setLoadingMorePrograms(false)
  }

  const loadMoreSessions = async () => {
    setLoadingMoreSessions(true)
    const nextPage = sessionsPage + 1
    const result = await fetchSessionsPage({ page: nextPage })
    if (!result.error) {
      setSessions((prev) => [...prev, ...(result.data || [])])
      setSessionsPage(nextPage)
      setSessionsHasMore(Boolean(result.hasMore))
    }
    setLoadingMoreSessions(false)
  }

  useEffect(() => {
    const run = async () => { await load() }
    run()
  }, [load])

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 300)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        {onBack && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Retour
          </button>
        )}
        <h1 className="text-2xl font-bold">Historique</h1>
      </div>

      {error && (
        <div className="alert alert-error mb-6">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <HistorySkeleton />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Programmes */}
          <div className="card bg-base-100 shadow-sm border border-base-content/10">
            <div className="card-body p-4">
              <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
                <BookOpen className="w-5 h-5 text-primary" />
                Programmes
                <span className="badge badge-primary badge-sm">{programs.length}</span>
              </h3>
              {programs.length === 0 ? (
                <p className="text-base-content/50 text-sm">Aucun programme.</p>
              ) : (
                <div className="space-y-2">
                  {programs.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="btn perf-list-item btn-ghost btn-sm w-full justify-start gap-2"
                      onClick={() => onOpenProgram?.(p.id)}
                    >
                      <BookOpen className="w-4 h-4 text-primary" />
                      <span className="truncate">{p.name}</span>
                      {p.archive && <span className="badge badge-warning badge-xs ml-auto">Archivé</span>}
                    </button>
                  ))}
                  {programsHasMore && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm w-full"
                      onClick={loadMorePrograms}
                      disabled={loadingMorePrograms}
                    >
                      {loadingMorePrograms ? 'Chargement…' : 'Charger plus'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Séances */}
          <div className="card bg-base-100 shadow-sm border border-base-content/10">
            <div className="card-body p-4">
              <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
                <ClipboardList className="w-5 h-5 text-primary" />
                Séances
                <span className="badge badge-primary badge-sm">{sessions.length}</span>
              </h3>
              {sessions.length === 0 ? (
                <p className="text-base-content/50 text-sm">Aucune séance.</p>
              ) : (
                <div className="space-y-2">
                  {sessions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className="btn perf-list-item btn-ghost btn-sm w-full justify-start gap-2"
                      onClick={() => onOpenSession?.(s.id)}
                    >
                      <Calendar className="w-4 h-4 text-primary" />
                      <span className="truncate">{s.name || 'Séance'}</span>
                      <span className="text-xs text-base-content/50 ml-auto">
                        {new Date(s.created_at).toLocaleDateString('fr-FR')}
                      </span>
                    </button>
                  ))}
                  {sessionsHasMore && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm w-full"
                      onClick={loadMoreSessions}
                      disabled={loadingMoreSessions}
                    >
                      {loadingMoreSessions ? 'Chargement…' : 'Charger plus'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {showScrollTop && (
        <button
          type="button"
          className="fixed bottom-6 right-6 z-50 btn btn-circle btn-primary shadow-lg"
          onClick={scrollToTop}
          aria-label="Retour en haut"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
      )}
    </div>
  )
}