import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Dumbbell,
  ArrowLeft,
  Plus,
  Edit,
  CheckCircle,
  AlertTriangle,
  Trash2,
  Calendar,
  StickyNote,
  Layers,
  Repeat,
  Weight,
  BarChart3,
  Activity,
  BookOpen,
} from 'lucide-react'
import {
  fetchSession,
  updateSession,
  fetchSessionEntries,
  updateSessionEntry,
  removeSessionEntry,
  addSessionEntry,
  deleteSession,
} from '../services/sessionService.js'
import { createProgramFromSession } from '../services/programService.js'
import { computeSessionIndicators } from '../services/programService.js'
import { CATEGORIES, getCategoryBadgeClass } from '../lib/categories.js'
import { fetchExercises } from '../services/exerciseService.js'
import EntryRow from '../components/EntryRow.jsx'
import SessionExerciseAdder from '../components/SessionExerciseAdder.jsx'
import { isBackdropClick } from '../lib/modal.js'
import { useEscapeKey } from '../lib/useEscapeKey.js'
import { SessionSkeleton, EntryRowsSkeleton } from '../components/Skeletons.jsx'

export default function Session() {
  const { id } = useParams()
  const sessionId = id ? Number(id) : null
  const navigate = useNavigate()
  const onBack = () => navigate(-1)
  const [session, setSession] = useState(null)
  const [entries, setEntries] = useState([])
  const [exercises, setExercises] = useState([])
  const [loading, setLoading] = useState(false)
  const [entriesLoading, setEntriesLoading] = useState(false)
  const [saveError, setSaveError] = useState(null)
  const [saveSuccess, setSaveSuccess] = useState(null)
  const [showAdder, setShowAdder] = useState(false)
  const [editingSession, setEditingSession] = useState(false)
  const [sessionForm, setSessionForm] = useState({ name: '', notes: '' })
  const [showTransformModal, setShowTransformModal] = useState(false)
  const [transformName, setTransformName] = useState('')
  const [transforming, setTransforming] = useState(false)

  // Fermeture de la modale par la touche Échap (accessibilité)
  useEscapeKey(showTransformModal, () => setShowTransformModal(false))

  const loadExercises = useCallback(async () => {
    const result = await fetchExercises()
    if (!result.error) setExercises(result.data || [])
  }, [])

  const loadEntries = useCallback(async (sid) => {
    setEntriesLoading(true)
    const result = await fetchSessionEntries(sid)
    if (result.error) setSaveError('Erreur lors du chargement des entrées.')
    else {
      const entries = (result.data || [])
        .sort((a, b) => (a.position || 0) - (b.position || 0))
      setEntries(entries)
    }
    setEntriesLoading(false)
  }, [])

  const loadSession = useCallback(async (sid) => {
    setLoading(true)
    setSaveError(null)
    const result = await fetchSession(sid)
    if (result.error) {
      setSaveError('Erreur lors du chargement de la séance.')
    } else {
      setSession(result.data)
      setSessionForm({ name: result.data.name || '', notes: result.data.notes || '' })
      await loadEntries(sid)
    }
    setLoading(false)
  }, [loadEntries])

  useEffect(() => {
    if (sessionId) {
      const load = async () => {
        await loadSession(sessionId)
        await loadExercises()
      }
      load()
    }
  }, [sessionId, loadSession, loadExercises])

  const findExercise = (exerciceId) => exercises.find((e) => e.id === exerciceId)

  const handleUpdateEntry = async (data) => {
    setSaveError(null)
    setSaveSuccess('Entrée mise à jour.')
    const previous = entries
    setEntries((prev) => prev.map((e) => (e.id === data.id ? { ...e, ...data } : e)))

    const result = await updateSessionEntry(data)
    if (result.error) {
      setEntries(previous)
      setSaveSuccess(null)
      setSaveError(result.error.message || 'Erreur lors de la mise à jour.')
    }
  }

  const handleRemoveEntry = async (entry) => {
    setSaveError(null)
    setSaveSuccess('Entrée retirée de la séance.')
    const previous = entries
    setEntries((prev) => prev.filter((e) => e.id !== entry.id))

    const result = await removeSessionEntry({ id: entry.id })
    if (result.error) {
      setEntries(previous)
      setSaveSuccess(null)
      setSaveError(result.error.message || 'Erreur lors de la suppression.')
    }
  }

  const handleMoveUp = async (entry, index) => {
    if (index === 0) return
    const previous = entries
    const target = entries[index - 1]
    const next = [...entries]
    next[index - 1] = { ...entry, position: target.position }
    next[index] = { ...target, position: entry.position }
    setEntries(next)

    const [a, b] = await Promise.all([
      updateSessionEntry({ id: entry.id, position: target.position }),
      updateSessionEntry({ id: target.id, position: entry.position }),
    ])
    if (a.error || b.error) {
      setEntries(previous)
      setSaveError('Erreur lors du réordonnancement.')
    }
  }

  const handleMoveDown = async (entry, index) => {
    if (index === entries.length - 1) return
    const previous = entries
    const target = entries[index + 1]
    const next = [...entries]
    next[index + 1] = { ...entry, position: target.position }
    next[index] = { ...target, position: entry.position }
    setEntries(next)

    const [a, b] = await Promise.all([
      updateSessionEntry({ id: entry.id, position: target.position }),
      updateSessionEntry({ id: target.id, position: entry.position }),
    ])
    if (a.error || b.error) {
      setEntries(previous)
      setSaveError('Erreur lors du réordonnancement.')
    }
  }

  const handleAddExercise = async (exercice) => {
    setSaveError(null)
    const tempId = `temp-${Date.now()}`
    const optimistic = {
      id: tempId,
      session_id: sessionId,
      exercice_id: exercice.id,
      series: exercice.series ?? null,
      poids: exercice.poids ?? null,
      repetitions: exercice.repetitions ?? null,
      position: entries.length + 1,
      category: null,
    }
    setEntries((prev) => [...prev, optimistic])
    setShowAdder(false)

    const result = await addSessionEntry({
      sessionId,
      exerciceId: exercice.id,
      series: exercice.series,
      poids: exercice.poids,
      repetitions: exercice.repetitions,
      position: entries.length + 1,
      category: null,
    })

    if (result.error) {
      setEntries((prev) => prev.filter((e) => e.id !== tempId))
      setSaveError(result.error.message || 'Erreur lors de l\'ajout.')
    } else {
      setEntries((prev) => prev.map((e) => (e.id === tempId ? result.data : e)))
      setSaveSuccess('Exercice ajouté à la séance.')
    }
  }

  const handleDeleteSession = async () => {
    if (!window.confirm('Supprimer cette séance et tous ses exercices ?')) return
    setSaveError(null)
    const result = await deleteSession({ id: sessionId })
    if (result.error) setSaveError(result.error.message || 'Erreur lors de la suppression.')
    else if (onBack) onBack()
  }

  const openTransformModal = () => {
    setTransformName(session?.name || '')
    setShowTransformModal(true)
  }

  const handleTransformToProgram = async () => {
    if (!session) return
    setTransforming(true)
    setSaveError(null)
    const result = await createProgramFromSession({ session, entries, name: transformName })
    setTransforming(false)
    if (result.error) {
      setSaveError(result.error.message || 'Erreur lors de la transformation en programme.')
    } else if (result.data) {
      setShowTransformModal(false)
      navigate(`/programs?program=${result.data.id}`)
    }
  }

  const handleUpdateSession = async () => {
    setSaveError(null)
    const result = await updateSession({ id: sessionId, name: sessionForm.name, notes: sessionForm.notes })
    if (result.error) setSaveError(result.error.message || 'Erreur lors de la mise à jour.')
    else {
      setSaveSuccess('Séance mise à jour.')
      setEditingSession(false)
      loadSession(sessionId)
    }
  }

  if (loading) {
    return <SessionSkeleton />
  }

  if (!session) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="alert alert-error">
          <AlertTriangle className="w-5 h-5" />
          <span>Séance introuvable.</span>
        </div>
        {onBack && <button type="button" className="btn btn-ghost mt-4" onClick={onBack}><ArrowLeft className="w-4 h-4 mr-1" /> Retour</button>}
      </div>
    )
  }

  const dateStr = new Date(session.created_at).toLocaleDateString('fr-FR')

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
        <div className="flex items-center gap-3">
          {onBack && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-1" /> Retour
            </button>
          )}
          <h1 className="text-2xl font-bold">{session.name || `Session du ${dateStr}`}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-secondary btn-sm gap-1" onClick={openTransformModal}>
            <BookOpen className="w-4 h-4" /> Transformer en programme
          </button>
          <button type="button" className="btn btn-error btn-sm gap-1" onClick={handleDeleteSession}>
            <Trash2 className="w-4 h-4" /> Supprimer la séance
          </button>
        </div>
      </div>

      {saveError && (
        <div className="alert alert-error mb-6" role="alert">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}
      {saveSuccess && (
        <div className="alert alert-success mb-6" role="alert">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {/* Infos séance */}
      <div className="card bg-base-100 shadow-sm border border-base-content/10 mb-6">
        <div className="card-body p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm text-base-content/60">
            <Calendar className="w-4 h-4" />
            <span>Date : {dateStr}</span>
          </div>
          {editingSession ? (
            <div className="space-y-3">
              <div className="form-control">
                <label className="label"><span className="label-text">Nom</span></label>
                <input type="text" value={sessionForm.name} onChange={(e) => setSessionForm({ ...sessionForm, name: e.target.value })} className="input input-bordered w-full" />
              </div>
              <div className="form-control">
                <label className="label"><span className="label-text">Notes</span></label>
                <textarea value={sessionForm.notes} onChange={(e) => setSessionForm({ ...sessionForm, notes: e.target.value })} className="textarea textarea-bordered w-full" rows={3} />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditingSession(false)}>Annuler</button>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleUpdateSession}>Enregistrer</button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <StickyNote className="w-4 h-4" />
                <span>{session.notes || 'Aucune note'}</span>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditingSession(true)}>
                <Edit className="w-4 h-4 mr-1" /> Modifier
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Indicateurs KPI */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        {(() => {
          const ind = computeSessionIndicators(entries)
          return (
            <>
              <div className="bg-base-200 rounded-xl p-4 text-center border border-base-content/5">
                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-base-content/70 mb-2">
                  <Layers className="w-4 h-4 text-primary" />
                  Entrées
                </div>
                <div className="text-2xl font-bold text-primary">{ind.entryCount}</div>
              </div>
              <div className="bg-base-200 rounded-xl p-4 text-center border border-base-content/5">
                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-base-content/70 mb-2">
                  <Repeat className="w-4 h-4 text-primary" />
                  Séries
                </div>
                <div className="text-2xl font-bold text-primary">{(ind.totalSeries || 0).toLocaleString('fr-FR')}</div>
              </div>
              <div className="bg-base-200 rounded-xl p-4 text-center border border-base-content/5">
                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-base-content/70 mb-2">
                  <Weight className="w-4 h-4 text-primary" />
                  Répétitions
                </div>
                <div className="text-2xl font-bold text-primary">{(ind.totalRepetitions || 0).toLocaleString('fr-FR')}</div>
              </div>
              <div className="bg-base-200 rounded-xl p-4 text-center border border-base-content/5">
                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-base-content/70 mb-2">
                  <BarChart3 className="w-4 h-4 text-primary" />
                  Charge (kg)
                </div>
                <div className="text-2xl font-bold text-primary">{(ind.totalWeight || 0).toLocaleString('fr-FR')}</div>
              </div>
              <div className="bg-base-200 rounded-xl p-4 text-center border border-base-content/5">
                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-base-content/70 mb-2">
                  <Activity className="w-4 h-4 text-primary" />
                  Intensité (kg/rep)
                </div>
                <div className="text-2xl font-bold text-primary">{(ind.intensity || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              </div>
            </>
          )
        })()}
      </div>

      {/* Entrées */}
      <div className="card bg-base-100 shadow-sm border border-base-content/10">
        <div className="card-body p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-primary" />
              Exercices de la séance
              <span className="badge badge-primary badge-sm">{entries.length}</span>
            </h3>
            <button type="button" className="btn btn-primary btn-sm gap-1" onClick={() => setShowAdder((v) => !v)}>
              <Plus className="w-4 h-4" /> Ajouter
            </button>
          </div>

          {showAdder && (
            <div className="mb-4">
              <SessionExerciseAdder exercises={exercises} onSelect={handleAddExercise} onClose={() => setShowAdder(false)} />
            </div>
          )}

          {entriesLoading ? (
            <EntryRowsSkeleton rows={4} />
          ) : entries.length === 0 ? (
            <div className="text-center py-10">
              <Dumbbell className="mx-auto mb-3 text-primary/30" size={64} />
              <p className="text-base-content/50 text-sm mb-4">Aucun exercice dans cette séance.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {CATEGORIES.concat([null]).map((cat) => {
                const groupEntries = entries.filter((e) => (e.category || '') === (cat || ''))
                if (groupEntries.length === 0) return null
                const label = cat || 'Sans catégorie'
                return (
                  <div key={label}>
                    <h4 className="text-sm font-bold uppercase tracking-wide text-base-content/70 mb-3 flex items-center gap-2">
                      <span className={`badge badge-sm ${getCategoryBadgeClass(cat)}`}>{label}</span>
                      <span className="text-xs font-normal text-base-content/50">({groupEntries.length})</span>
                    </h4>
                    <div className="space-y-3">
                      {groupEntries.map((entry) => {
                        const index = entries.findIndex((e) => e.id === entry.id)
                        return (
                          <EntryRow
                            key={entry.id}
                            entry={entry}
                            exercise={findExercise(entry.exercice_id)}
                            context="session"
                            onUpdate={handleUpdateEntry}
                            onRemove={handleRemoveEntry}
                            onMoveUp={() => handleMoveUp(entry, index)}
                            onMoveDown={() => handleMoveDown(entry, index)}
                          />
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal : Transformer en programme */}
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Transformer en programme"
        open={showTransformModal}
        onClick={(e) => {
          if (isBackdropClick(e)) setShowTransformModal(false)
        }}
      >
        <div className="modal-box max-w-md">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            Transformer en programme
          </h3>
          <p className="text-sm text-base-content/70 mb-4">
            Un nouveau programme sera créé avec les exercices, valeurs et catégories de cette séance.
          </p>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Nom du programme</span>
            </label>
            <input
              type="text"
              value={transformName}
              onChange={(e) => setTransformName(e.target.value)}
              className="input input-bordered w-full"
              placeholder="Nom du programme"
            />
          </div>
          <div className="modal-action flex justify-end gap-3 mt-4">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowTransformModal(false)}
              disabled={transforming}
            >
              Annuler
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleTransformToProgram}
              disabled={transforming || !transformName.trim()}
            >
              {transforming ? 'Création…' : 'Créer le programme'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}