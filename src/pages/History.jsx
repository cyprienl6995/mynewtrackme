import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, BookOpen, ClipboardList, Loader2, AlertTriangle, ArrowLeft, ChevronUp } from 'lucide-react'
import { fetchPrograms } from '../services/programService.js'
import { fetchSessions } from '../services/sessionService.js'

export default function History() {
  const navigate = useNavigate()
  const onOpenProgram = (id) => id ? navigate(`/programs?program=${id}`) : navigate('/programs')
  const onOpenSession = (id) => navigate(`/session/${id}`)
  const onBack = () => navigate('/')
  const [programs, setPrograms] = useState([])
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showScrollTop, setShowScrollTop] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const [pRes, sRes] = await Promise.all([fetchPrograms(true), fetchSessions()])
    if (pRes.error || sRes.error) setError('Erreur lors du chargement de l\'historique.')
    else {
      setPrograms(pRes.data || [])
      setSessions(sRes.data || [])
    }
    setLoading(false)
  }, [])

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
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
          <p>Chargement…</p>
        </div>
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
                      className="btn btn-ghost btn-sm w-full justify-start gap-2"
                      onClick={() => onOpenProgram?.(p.id)}
                    >
                      <BookOpen className="w-4 h-4 text-primary" />
                      <span className="truncate">{p.name}</span>
                      {p.archive && <span className="badge badge-warning badge-xs ml-auto">Archivé</span>}
                    </button>
                  ))}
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
                      className="btn btn-ghost btn-sm w-full justify-start gap-2"
                      onClick={() => onOpenSession?.(s.id)}
                    >
                      <Calendar className="w-4 h-4 text-primary" />
                      <span className="truncate">{s.name || 'Séance'}</span>
                      <span className="text-xs text-base-content/50 ml-auto">
                        {new Date(s.created_at).toLocaleDateString('fr-FR')}
                      </span>
                    </button>
                  ))}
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