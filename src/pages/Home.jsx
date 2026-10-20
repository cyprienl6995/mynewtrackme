import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Dumbbell, BookOpen, Loader2, AlertTriangle, ChevronUp } from 'lucide-react'
import { fetchPrograms, fetchAllProgramEntries } from '../services/programService.js'
import { fetchSessions, launchSession, fetchAllSessionEntries } from '../services/sessionService.js'
import { fetchExercises } from '../services/exerciseService.js'

export default function Home() {
  const navigate = useNavigate()
  const onLaunchSession = (id) => navigate(`/session/${id}`)
  const onOpenProgram = (id) => id ? navigate(`/programs?program=${id}`) : navigate('/programs')
  const [tiles, setTiles] = useState([])
  const [kpis, setKpis] = useState({ programs: 0, sessions: 0, exercises: 0, tonnage: 0, reps: 0, intensity: 0 })
  const [recentPrograms, setRecentPrograms] = useState([])
  const [programStats, setProgramStats] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [flipping, setFlipping] = useState(null)
  const [showScrollTop, setShowScrollTop] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const [pRes, sRes, eRes, entRes, sessEntRes] = await Promise.all([
      fetchPrograms(true),
      fetchSessions(),
      fetchExercises(),
      fetchAllProgramEntries(),
      fetchAllSessionEntries(),
    ])
    if (pRes.error) {
      setError('Erreur lors du chargement.')
      setLoading(false)
      return
    }
    const progs = pRes.data || []
    const sessions = sRes.error ? [] : (sRes.data || [])
    const exercises = eRes.error ? [] : (eRes.data || [])
    const entries = entRes.error ? [] : (entRes.data || [])
    const sessionEntries = sessEntRes.error ? [] : (sessEntRes.data || [])

    // Tonnage / reps / intensité (programmes)
    let tonnage = 0
    let reps = 0
    entries.forEach((e) => {
      const series = e.series || 0
      const repetitions = e.repetitions || 0
      const poids = e.poids || 0
      tonnage += poids * series * repetitions
      reps += series * repetitions
    })
    const intensity = reps > 0 ? tonnage / reps : 0

    // Stats par programme : nb de séances + tonnage cumulé des séances
    const stats = {}
    progs.forEach((p) => { stats[p.id] = { sessions: 0, tonnage: 0 } })
    sessions.forEach((s) => {
      if (s.programme_id && stats[s.programme_id]) {
        stats[s.programme_id].sessions += 1
      }
    })
    // map session -> programme
    const sessionProg = {}
    sessions.forEach((s) => { sessionProg[s.id] = s.programme_id })
    sessionEntries.forEach((se) => {
      const pid = sessionProg[se.session_id]
      if (pid && stats[pid]) {
        const series = se.series || 0
        const repetitions = se.repetitions || 0
        const poids = se.poids || 0
        stats[pid].tonnage += poids * series * repetitions
      }
    })
    setProgramStats(stats)

    // Tuiles
    const emptyProg = progs.find((p) => (p.name || '').trim().toLowerCase() === 'empty')
    const recentIds = []
    sessions
      .slice()
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .forEach((s) => {
        if (s.programme_id && !recentIds.includes(s.programme_id)) recentIds.push(s.programme_id)
      })
    const tileIds = []
    if (emptyProg) tileIds.push(emptyProg.id)
    let secondId = recentIds.find((id) => id !== emptyProg?.id)
    if (!secondId) {
      const others = progs
        .filter((p) => p.id !== emptyProg?.id && !p.archive)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      secondId = others[0]?.id
    }
    if (secondId && !tileIds.includes(secondId)) tileIds.push(secondId)
    const tileProgs = tileIds.map((id) => progs.find((p) => p.id === id)).filter(Boolean)

    setTiles(tileProgs)
    setKpis({
      programs: progs.filter((p) => !p.archive).length,
      sessions: sessions.length,
      exercises: exercises.length,
      tonnage,
      reps,
      intensity: Math.round(intensity * 100) / 100,
    })
    setRecentPrograms(progs.filter((p) => !p.archive).slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5))
    setLoading(false)
  }, [])

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 300)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  useEffect(() => {
    const run = async () => { await load() }
    run()
  }, [load])

  const handleTileClick = async (program) => {
    if (flipping) return
    setFlipping(program.id)
    setTimeout(async () => {
      const result = await launchSession({ programmeId: program.id })
      setFlipping(null)
      if (result.error) setError(result.error.message || 'Erreur.')
      else if (result.data && onLaunchSession) onLaunchSession(result.data.id)
    }, 600)
  }

  const fmt = (n) => (n || 0).toLocaleString('fr-FR')
  const fmtDec = (n) => (n || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
        <p>Chargement…</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-10">
      {error && (
        <div className="alert alert-error">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Lancement rapide */}
      <section>
        <h2 className="text-xl font-bold mb-4">Lancement rapide</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {tiles.map((prog, idx) => (
            <button
              key={prog.id}
              type="button"
              onClick={() => handleTileClick(prog)}
              disabled={!!flipping}
              className={`relative h-44 rounded-2xl text-white font-bold shadow-lg transition-all duration-500 bg-gradient-to-br ${idx === 0 ? 'from-primary to-secondary' : 'from-accent to-info'} ${flipping === prog.id ? 'scale-95 opacity-70' : 'hover:scale-[1.02]'}`}
            >
              <div className="flex flex-col items-center justify-center h-full gap-2 p-4">
                <Dumbbell className="w-12 h-12" />
                <span className="text-xl">{prog.name}</span>
                <span className="text-xs opacity-80">{programStats[prog.id]?.sessions || 0} séances</span>
              </div>
            </button>
          ))}
        </div>
        {tiles.length === 0 && (
          <div className="card bg-base-100 text-center py-12 shadow-sm border border-base-content/10">
            <div className="card-body">
              <BookOpen className="mx-auto mb-4 text-primary/30" size={64} />
              <h3 className="text-xl font-semibold mb-2">Aucun programme</h3>
              <p className="text-neutral-content/70 mb-4">Créez un programme pour commencer.</p>
            </div>
          </div>
        )}
      </section>

      {/* Indicateurs */}
      <section>
        <h2 className="text-xl font-bold mb-4">Indicateurs</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Programmes', value: fmt(kpis.programs) },
            { label: 'Séances', value: fmt(kpis.sessions) },
            { label: 'Exercices', value: fmt(kpis.exercises) },
            { label: 'Tonnage (kg)', value: fmt(kpis.tonnage) },
            { label: 'Répétitions', value: fmt(kpis.reps) },
            { label: 'Intensité (kg/rep)', value: fmtDec(kpis.intensity) },
          ].map((k) => (
            <div key={k.label} className="card bg-base-100 shadow-sm border border-base-content/10 p-4 text-center">
              <div className="text-2xl font-bold text-primary">{k.value}</div>
              <div className="text-xs text-base-content/60 mt-1">{k.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Programmes récents */}
      <section className="card bg-base-100 shadow-sm border border-base-content/10">
        <div className="card-body p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold flex items-center gap-2"><BookOpen className="w-5 h-5 text-primary" /> Programmes récents</h3>
            <button type="button" className="btn btn-ghost btn-xs" onClick={() => onOpenProgram && onOpenProgram(null)}>Voir tout</button>
          </div>
          {recentPrograms.length === 0 ? (
            <p className="text-base-content/50 text-sm">Aucun programme.</p>
          ) : (
            <div className="space-y-2">
              {recentPrograms.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onOpenProgram && onOpenProgram(p.id)}
                  className="btn btn-ghost btn-sm w-full justify-between gap-2"
                >
                  <span className="flex items-center gap-2 truncate">
                    <BookOpen className="w-4 h-4 text-primary" />
                    <span className="truncate">{p.name}</span>
                  </span>
                  <span className="flex items-center gap-3 text-xs text-base-content/60">
                    <span>{programStats[p.id]?.sessions || 0} séances</span>
                    <span>{fmt(programStats[p.id]?.tonnage || 0)} kg</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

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