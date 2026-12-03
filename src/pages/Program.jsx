import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Plus,
  Minus,
  FolderPlus,
  Archive,
  Edit,
  X,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  AlertTriangle,
  Dumbbell,
  Layers,
  Repeat,
  Weight,
  BarChart3,
  Activity,
  BookOpen,
  Trash2,
} from 'lucide-react'
import {
  fetchPrograms,
  createProgram,
  updateProgram,
  archiveProgram,
  fetchProgramEntries,
  addProgramEntry,
  updateProgramEntry,
  removeProgramEntry,
  computeProgramIndicators,
} from '../services/programService.js'
import { launchSession, fetchSessions } from '../services/sessionService.js'
import { validateProgram } from '../lib/validation.js'
import { fetchExercises } from '../services/exerciseService.js'
import { CATEGORIES } from '../lib/categories.js'
import ProgramExerciseSelector from '../components/ProgramExerciseSelector.jsx'
import ProgramActionsBar from '../components/ProgramActionsBar.jsx'
import ProgramEntriesTable from '../components/ProgramEntriesTable.jsx'
import { isBackdropClick } from '../lib/modal.js'
import { useEscapeKey } from '../lib/useEscapeKey.js'
import { ProgramSkeleton, EntryRowsSkeleton } from '../components/Skeletons.jsx'


const UI = {
  emptyState: {
    title: 'Aucun programme trouvé',
    subtitle: 'Créez votre premier programme d\'entraînement.',
    button: 'Nouveau programme',
  },
  messages: {
    errorLoad: 'Erreur lors du chargement des programmes. Vérifiez votre connexion.',
    errorEntries: 'Erreur lors du chargement des entrées.',
    successCreate: 'Programme créé avec succès !',
    successUpdate: 'Programme mis à jour avec succès !',
    successArchive: 'Programme archivé.',
    successUnarchive: 'Programme désarchivé.',
    successAddEntry: 'Exercice ajouté au programme.',
    successUpdateEntry: 'Entrée mise à jour.',
    successRemoveEntry: 'Entrée retirée du programme.',
    invalidData: 'Données invalides : ',
    deleteConfirm: (name) => `Supprimer le programme "${name}" ?`,
    archiveConfirm: (name) => `Archiver le programme "${name}" ?`,
  },
}

export default function Program() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialProgramId = searchParams.get('program') ? Number(searchParams.get('program')) : null
  const [allPrograms, setAllPrograms] = useState([])
  const [programs, setPrograms] = useState([])
  const [viewMode, setViewMode] = useState('active')
  const [loading, setLoading] = useState(false)
  const [saveError, setSaveError] = useState(null)
  const [saveSuccess, setSaveSuccess] = useState(null)

  // Index du programme actuellement affiché
  const [currentIndex, setCurrentIndex] = useState(0)

  // Programme sélectionné et ses entrées
  const [selectedProgram, setSelectedProgram] = useState(null)
  const [programEntries, setProgramEntries] = useState([])
  const [entriesLoading, setEntriesLoading] = useState(false)

  // Formulaire d'édition d'entrée
  const [editingEntry, setEditingEntry] = useState({
    id: null,
    series: '',
    repetitions: '',
    poids: '',
    position: '',
    category: '',
  })
  const [exercises, setExercises] = useState([])

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showAddExerciseModal, setShowAddExerciseModal] = useState(false)
  const [showEditEntryModal, setShowEditEntryModal] = useState(false)
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false)
  const [archiveBookOpen, setArchiveBookOpen] = useState(null)
  const [showDeleteEntryConfirm, setShowDeleteEntryConfirm] = useState(false)
  const [deleteEntryTarget, setDeleteEntryTarget] = useState(null)

  // Formulaire de création/édition de programme
  const [programForm, setProgramForm] = useState({
    id: null,
    name: '',
    description: '',
  })

  const [createForm, setCreateForm] = useState({
    name: '',
    description: '',
  })

  // Indicateurs
  const [indicators, setIndicators] = useState({
    entryCount: 0,
    totalSeries: 0,
    totalRepetitions: 0,
    totalWeight: 0,
  })

  // Fermeture des modales par la touche Échap (accessibilité)
  useEscapeKey(
    showCreateModal || showEditModal || showAddExerciseModal || showEditEntryModal || showArchiveConfirm || showDeleteEntryConfirm,
    () => {
      setShowCreateModal(false)
      setShowEditModal(false)
      setShowAddExerciseModal(false)
      setShowEditEntryModal(false)
      setShowArchiveConfirm(false)
      setShowDeleteEntryConfirm(false)
    },
  )

  // Charger les exercices de bibliothèque
  const loadExercises = useCallback(async () => {
    const result = await fetchExercises()
    if (!result.error) {
      setExercises(result.data || [])
    }
  }, [])

  // Charger les entrées d'un programme
  const loadEntries = useCallback(async (programmeId) => {
    setEntriesLoading(true)
    const result = await fetchProgramEntries(programmeId)
    if (result.error) {
      setSaveError(UI.messages.errorEntries)
    } else {
      const entries = (result.data || [])
        .sort((a, b) => (a.position || 0) - (b.position || 0))
      setProgramEntries(entries)
      setIndicators(computeProgramIndicators(entries))
    }
    setEntriesLoading(false)
  }, [])

  // Charger les programmes
  const loadPrograms = useCallback(async () => {
    setLoading(true)
    setSaveError(null)

    const [progRes, sessRes] = await Promise.all([fetchPrograms(true), fetchSessions()])
    if (progRes.error) {
      setSaveError(UI.messages.errorLoad)
    } else {
      const programs = progRes.data || []
      const sessions = sessRes.error ? [] : (sessRes.data || [])
      // Dernière utilisation par programme
      const lastUsed = {}
      sessions.forEach((sess) => {
        if (sess.programme_id) {
          const d = new Date(sess.created_at).getTime()
          if (!lastUsed[sess.programme_id] || d > lastUsed[sess.programme_id]) {
            lastUsed[sess.programme_id] = d
          }
        }
      })
      // Tri : programmes récemment utilisés en premier, puis par date de création
      const sorted = [...programs].sort((a, b) => {
        const ua = lastUsed[a.id] || 0
        const ub = lastUsed[b.id] || 0
        if (ub !== ua) return ub - ua
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      })
      setAllPrograms(sorted)
    }
    setLoading(false)
  }, [])

  // Filtrer les programmes selon l'onglet actif/archivé
  useEffect(() => {
    const run = async () => {
      const filtered = allPrograms.filter((p) =>
        viewMode === 'archived' ? p.archive : !p.archive
      )
      setPrograms(filtered)
      if (filtered.length > 0) {
        let idx = 0
        if (initialProgramId && viewMode === 'active') {
          const found = filtered.findIndex((p) => p.id === initialProgramId)
          if (found !== -1) idx = found
        }
        setCurrentIndex(idx)
        setSelectedProgram(filtered[idx])
        await loadEntries(filtered[idx].id)
      } else {
        setSelectedProgram(null)
        setProgramEntries([])
        setIndicators({ entryCount: 0, totalSeries: 0, totalRepetitions: 0, totalWeight: 0 })
      }
    }
    run()
  }, [allPrograms, viewMode, initialProgramId, loadEntries])

  useEffect(() => {
    const load = async () => {
      await Promise.all([loadPrograms(), loadExercises()])
    }
    load()
  }, [loadPrograms, loadExercises])

  // Navigation entre programmes
  const goToPrevious = () => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1
      setCurrentIndex(newIndex)
      setSelectedProgram(programs[newIndex])
      loadEntries(programs[newIndex].id)
    }
  }

  const goToNext = () => {
    if (currentIndex < programs.length - 1) {
      const newIndex = currentIndex + 1
      setCurrentIndex(newIndex)
      setSelectedProgram(programs[newIndex])
      loadEntries(programs[newIndex].id)
    }
  }

  // ---- Création de programme ----
  const handleCreateSubmit = async () => {
    setSaveError(null)
    setSaveSuccess(null)

    const validation = validateProgram(createForm)
    if (!validation.valid) {
      setSaveError(UI.messages.invalidData + Object.values(validation.errors).join(', '))
      return
    }

    const result = await createProgram({
      name: validation.data.name,
      description: validation.data.description,
    })

    if (result.error) {
      setSaveError(result.error.message || 'Erreur lors de la création du programme.')
    } else {
      setSaveSuccess(UI.messages.successCreate)
      setShowCreateModal(false)
      setCreateForm({ name: '', description: '' })
      loadPrograms()
    }
  }

  // ---- Modification de programme ----
  const openEditModal = (program) => {
    setProgramForm({
      id: program.id,
      name: program.name,
      description: program.description || '',
    })
    setShowEditModal(true)
  }

  const handleEditInput = (field, value) => {
    setProgramForm({ ...programForm, [field]: value })
  }

  const handleUpdateSubmit = async () => {
    setSaveError(null)
    setSaveSuccess(null)

    const validation = validateProgram(programForm)
    if (!validation.valid) {
      setSaveError(UI.messages.invalidData + Object.values(validation.errors).join(', '))
      return
    }

    const result = await updateProgram({
      id: programForm.id,
      name: validation.data.name,
      description: validation.data.description,
    })

    if (result.error) {
      setSaveError(result.error.message || 'Erreur lors de la modification.')
    } else {
      setSaveSuccess(UI.messages.successUpdate)
      setShowEditModal(false)
      await loadPrograms()
      if (selectedProgram && selectedProgram.id === programForm.id) {
        setSelectedProgram({ ...selectedProgram, ...result.data })
      }
    }
  }

  // ---- Archivage ----
  const handleArchive = async (program) => {
    setArchiveBookOpen(program)
    setShowArchiveConfirm(true)
  }

  const confirmArchive = async () => {
    if (!archiveBookOpen) return
    setSaveError(null)

    const result = await archiveProgram({ id: archiveBookOpen.id, archive: true })
    if (result.error) {
      setSaveError(result.error.message || 'Erreur lors de l\'archivage.')
    } else {
      setSaveSuccess(UI.messages.successArchive)
      await loadPrograms()
      if (selectedProgram && selectedProgram.id === archiveBookOpen.id) {
        setSelectedProgram(null)
        setProgramEntries([])
        setCurrentIndex(0)
      }
    }
    setShowArchiveConfirm(false)
    setArchiveBookOpen(null)
  }

  const handleUnarchive = async (program) => {
    setSaveError(null)

    const result = await archiveProgram({ id: program.id, archive: false })
    if (result.error) {
      setSaveError(result.error.message || 'Erreur lors du désarchivage.')
    } else {
      setSaveSuccess(UI.messages.successUnarchive)
      await loadPrograms()
    }
  }

  // ---- Lancer une séance ----
  const handleLaunchSession = async () => {
    if (!selectedProgram || selectedProgram.archive) return
    setSaveError(null)
    const result = await launchSession({ programmeId: selectedProgram.id })
    if (result.error) {
      setSaveError(result.error.message || 'Erreur lors du lancement de la séance.')
    } else if (result.data) {
      navigate(`/session/${result.data.id}`)
    }
  }

  // ---- Ajout d'exercice au programme ----
  const handleAddExercise = async (exercice) => {
    if (!selectedProgram) return
    setSaveError(null)
    const tempId = `temp-${Date.now()}`
    const optimistic = {
      id: tempId,
      programme_id: selectedProgram.id,
      exercice_id: exercice.id,
      series: exercice.series ?? null,
      poids: exercice.poids ?? null,
      repetitions: exercice.repetitions ?? null,
      position: programEntries.length + 1,
      category: null,
    }
    const previous = programEntries
    const next = [...programEntries, optimistic]
    setProgramEntries(next)
    setIndicators(computeProgramIndicators(next))
    setShowAddExerciseModal(false)

    const result = await addProgramEntry({
      programmeId: selectedProgram.id,
      exerciceId: exercice.id,
      series: exercice.series,
      poids: exercice.poids,
      repetitions: exercice.repetitions,
      position: programEntries.length + 1,
      category: null,
    })

    if (result.error) {
      setProgramEntries(previous)
      setIndicators(computeProgramIndicators(previous))
      setSaveError(result.error.message || 'Erreur lors de l\'ajout de l\'exercice.')
    } else {
      setProgramEntries((prev) => prev.map((e) => (e.id === tempId ? result.data : e)))
      setSaveSuccess(UI.messages.successAddEntry)
    }
  }

  // ---- Réordonnancement optimiste ----
  const moveEntry = async (index, direction) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= programEntries.length) return

    const previous = programEntries
    const entry = programEntries[index]
    const target = programEntries[targetIndex]
    const next = [...programEntries]
    next[targetIndex] = { ...entry, position: target.position }
    next[index] = { ...target, position: entry.position }
    setProgramEntries(next)
    setIndicators(computeProgramIndicators(next))

    const [a, b] = await Promise.all([
      updateProgramEntry({ id: entry.id, position: target.position }),
      updateProgramEntry({ id: target.id, position: entry.position }),
    ])
    if (a.error || b.error) {
      setProgramEntries(previous)
      setIndicators(computeProgramIndicators(previous))
      setSaveError('Erreur lors du réordonnancement.')
    }
  }

  // ---- Ouvrir le modal d'édition d'entrée ----
  const openEditEntryModal = (entry) => {
    setEditingEntry({
      id: entry.id,
      series: entry.series ?? '',
      repetitions: entry.repetitions ?? '',
      poids: entry.poids ?? '',
      position: entry.position ?? '',
      category: entry.category ?? '',
    })
    setShowEditEntryModal(true)
  }

  const handleEditEntryInput = (field, value) => {
    setEditingEntry({ ...editingEntry, [field]: value })
  }

  const handleUpdateEntrySubmit = async () => {
    setSaveError(null)

    const entryData = {
      id: editingEntry.id,
      series: editingEntry.series === '' ? null : Number(editingEntry.series),
      repetitions: editingEntry.repetitions === '' ? null : Number(editingEntry.repetitions),
      poids: editingEntry.poids === '' ? null : Number(editingEntry.poids),
      position: editingEntry.position === '' ? null : Number(editingEntry.position),
      category: editingEntry.category === '' ? null : editingEntry.category,
    }

    const previous = programEntries
    const next = programEntries.map((e) => (e.id === entryData.id ? { ...e, ...entryData } : e))
    setProgramEntries(next)
    setIndicators(computeProgramIndicators(next))
    setShowEditEntryModal(false)

    const result = await updateProgramEntry(entryData)
    if (result.error) {
      setProgramEntries(previous)
      setIndicators(computeProgramIndicators(previous))
      setSaveError(result.error.message || 'Erreur lors de la mise à jour.')
    } else {
      setSaveSuccess(UI.messages.successUpdateEntry)
    }
  }

  // ---- Suppression d'une entrée ----
  const handleRemoveEntry = async (entry) => {
    setSaveError(null)
    const previous = programEntries
    const next = programEntries.filter((e) => e.id !== entry.id)
    setProgramEntries(next)
    setIndicators(computeProgramIndicators(next))

    const result = await removeProgramEntry({ id: entry.id })
    if (result.error) {
      setProgramEntries(previous)
      setIndicators(computeProgramIndicators(previous))
      setSaveError(result.error.message || 'Erreur lors de la suppression.')
    } else {
      setSaveSuccess(UI.messages.successRemoveEntry)
    }
  }

  // Ouvre la confirmation de retrait depuis la modale d'édition
  const openRemoveEntryConfirm = () => {
    setDeleteEntryTarget({ id: editingEntry.id })
    setShowEditEntryModal(false)
    setShowDeleteEntryConfirm(true)
  }

  // Confirme le retrait de l'entrée
  const confirmRemoveEntry = async () => {
    const target = deleteEntryTarget
    setShowDeleteEntryConfirm(false)
    setDeleteEntryTarget(null)
    if (target) {
      await handleRemoveEntry(target)
    }
  }

  // ---- Flèche scroll to top ----
  const [showScrollTop, setShowScrollTop] = useState(false)
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Trouver l'exercice correspondant à une entrée
  const findExercise = (exerciceId) => {
    return exercises.find((e) => e.id === exerciceId)
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero header */}
      <div className="bg-primary text-primary-content rounded-2xl p-8 mb-8 shadow-lg">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary-content/10 rounded-full px-4 py-2 mb-4">
            <BookOpen className="w-4 h-4" />
            <span className="text-sm font-medium">Programmes</span>
          </div>
          <h1 className="text-3xl font-bold mb-3">
            Mes programmes
          </h1>
          <p className="text-lg opacity-90">
            Créez et gérez vos programmes d'entraînement.
          </p>
        </div>
      </div>

            {/* Onglets Actifs / Archivés */}
      <div className="tabs tabs-boxed mb-6 justify-center">
        <button
          type="button"
          className={`tab ${viewMode === 'active' ? 'tab-active' : ''}`}
          onClick={() => setViewMode('active')}
        >
          Programmes actifs
        </button>
        <button
          type="button"
          className={`tab ${viewMode === 'archived' ? 'tab-active' : ''}`}
          onClick={() => setViewMode('archived')}
        >
          Programmes archivés
        </button>
      </div>

{/* Alertes */}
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

      {loading ? (
        <ProgramSkeleton />
      ) : programs.length === 0 ? (
        <div className="card bg-base-100 text-center py-20 shadow-sm border border-base-content/10">
          <div className="card-body">
            <BookOpen className="mx-auto mb-4 text-primary/30" size={96} />
            <h3 className="text-xl font-semibold mb-2">{UI.emptyState.title}</h3>
            <p className="text-neutral-content/70 mb-6">{UI.emptyState.subtitle}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowCreateModal(true)}
            >
              <Plus className="w-4 h-4 mr-1" />
              {UI.emptyState.button}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Navigation entre programmes */}
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              className="btn btn-ghost btn-circle"
              onClick={goToPrevious}
              disabled={currentIndex === 0}
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div className="flex-1 text-center">
              <h2 className="text-2xl font-bold">{selectedProgram?.name}</h2>
              {selectedProgram?.description && (
                <p className="text-base-content/70 mt-1">{selectedProgram.description}</p>
              )}
              <div className="flex items-center justify-center gap-2 mt-2">
                {selectedProgram?.archive && (
                  <span className="badge badge-warning">Archivé</span>
                )}
                <span className="text-sm text-base-content/50">
                  {currentIndex + 1} / {programs.length}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-ghost btn-circle"
              onClick={goToNext}
              disabled={currentIndex === programs.length - 1}
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Actions du programme */}
          <ProgramActionsBar
            isArchived={Boolean(selectedProgram?.archive)}
            onLaunch={handleLaunchSession}
            onEdit={() => openEditModal(selectedProgram)}
            onArchive={() => handleArchive(selectedProgram)}
            onUnarchive={() => handleUnarchive(selectedProgram)}
            onCreate={() => setShowCreateModal(true)}
          />

          {/* Indicateurs KPI */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="bg-base-200 rounded-xl p-4 text-center border border-base-content/5">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-base-content/70 mb-2">
                <Layers className="w-4 h-4 text-primary" />
                Entrées
              </div>
              <div className="text-2xl font-bold text-primary">{indicators.entryCount}</div>
            </div>
            <div className="bg-base-200 rounded-xl p-4 text-center border border-base-content/5">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-base-content/70 mb-2">
                <Repeat className="w-4 h-4 text-primary" />
                Séries
              </div>
              <div className="text-2xl font-bold text-primary">{(indicators.totalSeries || 0).toLocaleString('fr-FR')}</div>
            </div>
            <div className="bg-base-200 rounded-xl p-4 text-center border border-base-content/5">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-base-content/70 mb-2">
                <Weight className="w-4 h-4 text-primary" />
                Répétitions
              </div>
              <div className="text-2xl font-bold text-primary">{(indicators.totalRepetitions || 0).toLocaleString('fr-FR')}</div>
            </div>
            <div className="bg-base-200 rounded-xl p-4 text-center border border-base-content/5">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-base-content/70 mb-2">
                <BarChart3 className="w-4 h-4 text-primary" />
                Charge (kg)
              </div>
              <div className="text-2xl font-bold text-primary">{(indicators.totalWeight || 0).toLocaleString('fr-FR')}</div>
            </div>
            <div className="bg-base-200 rounded-xl p-4 text-center border border-base-content/5">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-base-content/70 mb-2">
                <Activity className="w-4 h-4 text-primary" />
                Intensité (kg/rep)
              </div>
              <div className="text-2xl font-bold text-primary">{(indicators.intensity || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            </div>
          </div>

          {/* Liste des entrées */}
          <div className="card bg-base-100 shadow-sm border border-base-content/10">
            <div className="card-body p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Dumbbell className="w-5 h-5 text-primary" />
                  Exercices du programme
                  <span className="badge badge-primary badge-sm">{programEntries.length}</span>
                </h3>
                {!selectedProgram?.archive && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm gap-1"
                    onClick={() => setShowAddExerciseModal(true)}
                  >
                    <Plus className="w-4 h-4" />
                    Ajouter
                  </button>
                )}
              </div>

              {entriesLoading ? (
                <EntryRowsSkeleton rows={5} />
              ) : programEntries.length === 0 ? (
                <div className="text-center py-10">
                  <Dumbbell className="mx-auto mb-3 text-primary/30" size={64} />
                  <p className="text-base-content/50 text-sm mb-4">
                    Aucun exercice dans ce programme.
                  </p>
                  {!selectedProgram?.archive && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm gap-1"
                      onClick={() => setShowAddExerciseModal(true)}
                    >
                      <Plus className="w-4 h-4" />
                      Ajouter un exercice
                    </button>
                  )}
                </div>
              ) : (
                <ProgramEntriesTable
                  entries={programEntries}
                  findExercise={findExercise}
                  onMoveUp={(index) => moveEntry(index, -1)}
                  onMoveDown={(index) => moveEntry(index, 1)}
                  onEdit={openEditEntryModal}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal : Créer un programme */}
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Nouveau programme"
        open={showCreateModal}
        onClick={(e) => {
          if (isBackdropClick(e)) setShowCreateModal(false)
        }}
      >
        <div className="modal-box max-w-md">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <FolderPlus className="w-5 h-5 text-primary" />
            Nouveau programme
          </h3>
          <form className="space-y-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Nom du programme</span>
              </label>
              <input
                type="text"
                placeholder="Ex. Programme Force"
                value={createForm.name}
                onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                className="input input-bordered w-full"
                required
              />
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text">Description</span>
              </label>
              <textarea
                placeholder="Description du programme…"
                value={createForm.description}
                onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                className="textarea textarea-bordered w-full"
                rows={3}
              />
            </div>
          </form>
          <div className="modal-action flex justify-end gap-3">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowCreateModal(false)}
            >
              <X className="w-4 h-4 mr-1" />
              Annuler
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleCreateSubmit}
            >
              <CheckCircle className="w-4 h-4 mr-1" />
              Créer
            </button>
          </div>
        </div>
      </div>

      {/* Modal : Modifier un programme */}
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Modifier le programme"
        open={showEditModal}
        onClick={(e) => {
          if (isBackdropClick(e)) setShowEditModal(false)
        }}
      >
        <div className="modal-box max-w-md">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Edit className="w-5 h-5 text-primary" />
            Modifier le programme
          </h3>
          <form className="space-y-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Nom du programme</span>
              </label>
              <input
                type="text"
                value={programForm.name}
                onChange={(e) => handleEditInput('name', e.target.value)}
                className="input input-bordered w-full"
                required
              />
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text">Description</span>
              </label>
              <textarea
                value={programForm.description}
                onChange={(e) => handleEditInput('description', e.target.value)}
                className="textarea textarea-bordered w-full"
                rows={3}
              />
            </div>
          </form>
          <div className="modal-action flex justify-end gap-3">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowEditModal(false)}
            >
              <X className="w-4 h-4 mr-1" />
              Annuler
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleUpdateSubmit}
            >
              <CheckCircle className="w-4 h-4 mr-1" />
              Enregistrer
            </button>
          </div>
        </div>
      </div>

      {/* Modal : Ajouter un exercice au programme */}
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Ajouter un exercice"
        open={showAddExerciseModal}
        onClick={(e) => {
          if (isBackdropClick(e)) setShowAddExerciseModal(false)
        }}
      >
        <div className="modal-box max-w-lg">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary" />
            Ajouter un exercice
          </h3>
          <ProgramExerciseSelector
            exercises={exercises}
            onSelect={handleAddExercise}
          />
          <div className="modal-action">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowAddExerciseModal(false)}
            >
              <X className="w-4 h-4 mr-1" />
              Fermer
            </button>
          </div>
        </div>
      </div>

      {/* Modal : Confirmer archivage */}
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Confirmer l'archivage"
        open={showArchiveConfirm}
        onClick={(e) => {
          if (isBackdropClick(e)) setShowArchiveConfirm(false)
        }}
      >
        <div className="modal-box">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Archive className="w-5 h-5 text-warning" />
            Confirmer l'archivage
          </h3>
          <p className="mb-6">
            {archiveBookOpen ? UI.messages.archiveConfirm(archiveBookOpen.name) : ''}
          </p>
          <div className="modal-action flex justify-end gap-3">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowArchiveConfirm(false)}
            >
              <X className="w-4 h-4 mr-1" />
              Annuler
            </button>
            <button
              type="button"
              className="btn btn-warning"
              onClick={confirmArchive}
            >
              <Archive className="w-4 h-4 mr-1" />
              Archiver
            </button>
          </div>
        </div>
      </div>

      {/* Modal : Modifier une entrée */}
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Modifier l'entrée"
        open={showEditEntryModal}
        onClick={(e) => {
          if (isBackdropClick(e)) setShowEditEntryModal(false)
        }}
      >
        <div className="modal-box max-w-md">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Edit className="w-5 h-5 text-primary" />
            Modifier l'entrée
          </h3>
          <form className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Séries</span>
                </label>
                <div className="join w-full">
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(editingEntry.series) || 0
                      handleEditEntryInput('series', String(Math.max(0, val - 1)))
                    }}
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={editingEntry.series}
                    onChange={(e) => handleEditEntryInput('series', e.target.value)}
                    className="input input-bordered input-sm join-item w-full text-center"
                  />
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(editingEntry.series) || 0
                      handleEditEntryInput('series', String(val + 1))
                    }}
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Répétitions</span>
                </label>
                <div className="join w-full">
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(editingEntry.repetitions) || 0
                      handleEditEntryInput('repetitions', String(Math.max(0, val - 1)))
                    }}
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={editingEntry.repetitions}
                    onChange={(e) => handleEditEntryInput('repetitions', e.target.value)}
                    className="input input-bordered input-sm join-item w-full text-center"
                  />
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(editingEntry.repetitions) || 0
                      handleEditEntryInput('repetitions', String(val + 1))
                    }}
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Poids (kg)</span>
                </label>
                <div className="join w-full">
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(editingEntry.poids) || 0
                      handleEditEntryInput('poids', String(Math.max(0, val - 1)))
                    }}
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={editingEntry.poids}
                    onChange={(e) => handleEditEntryInput('poids', e.target.value)}
                    className="input input-bordered input-sm join-item w-full text-center"
                  />
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(editingEntry.poids) || 0
                      handleEditEntryInput('poids', String(val + 1))
                    }}
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Position</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={editingEntry.position}
                  onChange={(e) => handleEditEntryInput('position', e.target.value)}
                  className="input input-bordered w-full"
                />
              </div>
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text">Catégorie</span>
              </label>
              <select
                value={editingEntry.category}
                onChange={(e) => handleEditEntryInput('category', e.target.value)}
                className="select select-bordered w-full"
              >
                <option value="">Sans catégorie</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </form>
          <div className="modal-action flex justify-between gap-3">
            <button
              type="button"
              className="btn btn-error btn-outline btn-sm"
              onClick={openRemoveEntryConfirm}
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Retirer
            </button>
            <div className="flex gap-3">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShowEditEntryModal(false)}
              >
                <X className="w-4 h-4 mr-1" />
                Annuler
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleUpdateEntrySubmit}
              >
                <CheckCircle className="w-4 h-4 mr-1" />
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal : Confirmer le retrait d'une entrée */}
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Retirer l'exercice"
        open={showDeleteEntryConfirm}
        onClick={(e) => {
          if (isBackdropClick(e)) setShowDeleteEntryConfirm(false)
        }}
      >
        <div className="modal-box">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-error" />
            Retirer l'exercice
          </h3>
          <p className="mb-6">
            Retirer cet exercice du programme ? Cette action est définitive.
          </p>
          <div className="modal-action flex justify-end gap-3">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowDeleteEntryConfirm(false)}
            >
              <X className="w-4 h-4 mr-1" />
              Annuler
            </button>
            <button
              type="button"
              className="btn btn-error"
              onClick={confirmRemoveEntry}
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Retirer
            </button>
          </div>
        </div>
      </div>

      {/* Floating scroll-to-top button */}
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
