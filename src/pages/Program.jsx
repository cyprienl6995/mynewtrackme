import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Plus,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  AlertTriangle,
  Dumbbell,
  BookOpen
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
import ProgramActionsBar from '../components/ProgramActionsBar.jsx'
import ProgramEntriesTable from '../components/ProgramEntriesTable.jsx'
import ProgramList from '../components/ProgramList.jsx'
import ProgramHeader from '../components/ProgramHeader.jsx'
import ProgramKPI from '../components/ProgramKPI.jsx'
import ProgramFormSection from '../components/ProgramFormSection.jsx'
import ProgramEntryModals from '../components/ProgramEntryModals.jsx'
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

  // Regroupement des états de modales pour les sous-composants
  const modals = {
    showCreateModal,
    showEditModal,
    showAddExerciseModal,
    showArchiveConfirm,
    archiveBookOpen,
    showEditEntryModal,
    showDeleteEntryConfirm,
    deleteEntryTarget,
  }

  // Regroupement des formulaires pour les sous-composants
  const forms = {
    createForm,
    programForm,
  }

  // Regroupement des handlers pour les sous-composants
  const handlers = {
    handleCreateSubmit,
    handleEditInput,
    handleUpdateSubmit,
    confirmArchive,
    setShowCreateModal,
    setShowEditModal,
    setShowAddExerciseModal,
    setShowArchiveConfirm,
    setArchiveBookOpen,
    onChangeCreateForm: (field, value) =>
      setCreateForm({ ...createForm, [field]: value }),
    onAddExercise: handleAddExercise,
    setShowEditEntryModal,
    setShowDeleteEntryConfirm,
    handleEditEntryInput,
    handleUpdateEntrySubmit,
    openRemoveEntryConfirm,
    confirmRemoveEntry,
  }

  // Message de confirmation d'archivage pré-formaté
  const archiveConfirmMessage = archiveBookOpen
    ? UI.messages.archiveConfirm(archiveBookOpen.name)
    : ''

  return (
    <div className="container mx-auto px-4 py-8">
      <ProgramHeader
        title="Mes programmes"
        subtitle="Créez et gérez vos programmes d'entraînement."
      />

            <ProgramList
              viewMode={viewMode}
              currentIndex={currentIndex}
              programsLength={programs.length}
              onViewModeChange={setViewMode}
              onGoPrevious={goToPrevious}
              onGoNext={goToNext}
            />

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

          <ProgramKPI indicators={indicators} />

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

      <ProgramFormSection
        modals={modals}
        forms={forms}
        handlers={handlers}
        exercises={exercises}
        archiveConfirmMessage={archiveConfirmMessage}
      />

      <ProgramEntryModals
        modals={modals}
        entry={editingEntry}
        handlers={handlers}
      />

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
