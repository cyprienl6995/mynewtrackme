import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Dumbbell,
  Search,
  Plus,
  Minus,
  Edit,
  Trash2,
  X,
  ChevronUp,
  Calendar,
  Weight,
  Layers,
  Repeat,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react'
import {
  fetchExercisesPage,
  searchExercisesPage,
  createExercise,
  updateExercise,
  deleteExercise,
} from '../services/exerciseService.js'
import { validateExercise, MUSCLE_GROUPS } from '../lib/validation.js'
import { isBackdropClick } from '../lib/modal.js'
import { useEscapeKey } from '../lib/useEscapeKey.js'
import { ExerciseGridSkeleton } from '../components/Skeletons.jsx'


/**
 * Constantes de l'interface
 */
const UI = {
  emptyState: {
    title: 'Aucun exercice trouvé',
    subtitle: 'Commencez par ajouter votre premier exercice.',
    button: 'Nouvel exercice',
  },
  messages: {
    errorLoad: 'Erreur lors du chargement des exercices. Vérifiez votre connexion.',
    successCreate: 'Exercice créé avec succès !',
    successUpdate: 'Exercice modifié avec succès !',
    successDelete: 'Exercice supprimé avec succès.',
    invalidData: 'Données invalides : ',
    deleteConfirm: (name) => `Supprimer l'exercice "${name}" ?`,
  },
}

export default function Exercises() {
  const [exercises, setExercises] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [saveError, setSaveError] = useState(null)
  const [saveSuccess, setSaveSuccess] = useState(null)
  const requestIdRef = useRef(0)

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)

  // Formulaire de création
  const [createForm, setCreateForm] = useState({
    name: '',
    description: '',
    muscle_group: '',
    repetitions: '',
    series: '',
    poids: '',
  })

  // Formulaire d'édition
  const [editForm, setEditForm] = useState({
    id: null,
    name: '',
    description: '',
    muscle_group: '',
    repetitions: '',
    series: '',
    poids: '',
  })

  // Suppression
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  // Scroll to top button
  const [showScrollTop, setShowScrollTop] = useState(false)

  // Fermeture des modales par la touche Échap (accessibilité)
  useEscapeKey(showCreateModal || showEditModal || showDeleteConfirm, () => {
    setShowCreateModal(false)
    setShowEditModal(false)
    setShowDeleteConfirm(false)
  })

  // Charger les exercices (page 0, ou page suivante en ajout)
  const loadExercises = useCallback(async ({ append = false, pageIndex = 0 } = {}) => {
    const requestId = ++requestIdRef.current
    if (append) setLoadingMore(true)
    else {
      setLoading(true)
      setSaveError(null)
    }

    let result
    if (searchTerm) {
      result = await searchExercisesPage(searchTerm, { page: pageIndex })
    } else {
      result = await fetchExercisesPage({ page: pageIndex })
    }

    // Une recherche plus récente a pris le dessus : on ignore cette réponse.
    if (requestId !== requestIdRef.current) return

    if (result.error) {
      console.error('[Exercises] Erreur de chargement:', result.error.message)
      setSaveError(UI.messages.errorLoad)
    } else {
      const rows = result.data || []
      setExercises((prev) => (append ? [...prev, ...rows] : rows))
      setPage(pageIndex)
      setHasMore(Boolean(result.hasMore))
    }

    if (append) setLoadingMore(false)
    else setLoading(false)
  }, [searchTerm])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadExercises()
    }, 300)
    return () => clearTimeout(timer)
  }, [searchTerm, loadExercises])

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

  const handleSearch = (term) => {
    setSearchTerm(term)
  }

  const handleLoadMore = () => {
    loadExercises({ append: true, pageIndex: page + 1 })
  }

  // ---- Création ----
  const handleCreateInput = (field, value) => {
    setCreateForm({ ...createForm, [field]: value })
  }

  const handleCreateSubmit = async () => {
    setSaveError(null)
    setSaveSuccess(null)

    const validation = validateExercise(createForm)
    if (!validation.valid) {
      setSaveError(UI.messages.invalidData + Object.values(validation.errors).join(', '))
      return
    }

    const result = await createExercise({
      ...validation.data,
    })

    if (result.error) {
      console.error('[Exercises] Erreur de création:', result.error.message)
      setSaveError(result.error.message || 'Erreur lors de la création de l\'exercice.')
    } else {
      setSaveSuccess(UI.messages.successCreate)
      setShowCreateModal(false)
      setCreateForm({
        name: '',
        description: '',
        muscle_group: '',
        repetitions: '',
        series: '',
        poids: '',
      })
      loadExercises()
    }
  }

  // ---- Modification ----
  const openEditModal = (exercice) => {
    setEditForm({
      id: exercice.id,
      name: exercice.name,
      description: exercice.description || '',
      muscle_group: exercice.muscle_group || '',
      repetitions: exercice.repetitions ?? '',
      series: exercice.series ?? '',
      poids: exercice.poids ?? '',
    })
    setShowEditModal(true)
  }

  const handleEditInput = (field, value) => {
    setEditForm({ ...editForm, [field]: value })
  }

  const handleUpdateSubmit = async () => {
    setSaveError(null)
    setSaveSuccess(null)

    const validation = validateExercise(editForm)
    if (!validation.valid) {
      setSaveError(UI.messages.invalidData + Object.values(validation.errors).join(', '))
      return
    }

    const result = await updateExercise({
      id: editForm.id,
      ...validation.data,
    })

    if (result.error) {
      console.error('[Exercises] Erreur de mise à jour:', result.error.message)
      setSaveError(result.error.message || 'Erreur lors de la modification.')
    } else {
      setSaveSuccess(UI.messages.successUpdate)
      setShowEditModal(false)
      loadExercises()
    }
  }

  // ---- Suppression ----
  const handleDelete = async () => {
    if (!deleteTarget) return
    setSaveError(null)

    const result = await deleteExercise({
      id: deleteTarget.id,
    })

    if (result.error) {
      console.error('[Exercises] Erreur de suppression:', result.error.message)
      setSaveError(result.error.message)
    } else {
      setSaveSuccess(UI.messages.successDelete)
      loadExercises()
    }
    setShowDeleteConfirm(false)
    setDeleteTarget(null)
  }

  return (
    <div className="container mx-auto px-4 py-8 relative">
      {/* Hero header */}
      <div className="bg-primary text-primary-content rounded-2xl p-8 mb-8 shadow-lg">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary-content/10 rounded-full px-4 py-2 mb-4">
            <Dumbbell className="w-4 h-4" />
            <span className="text-sm font-medium">Bibliothèque</span>
          </div>
          <h1 className="text-3xl font-bold mb-3">
            Mes exercices
          </h1>
          <p className="text-lg opacity-90">
            Gérez vos exercices réutilisables pour vos programmes et séances.
          </p>
        </div>
      </div>

      {/* Barre de recherche et action */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div className="form-control w-full max-w-md">
          <label className="label">
            <span className="label-text">Rechercher un exercice</span>
          </label>
          <div className="input-group flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/40" />
              <input
                type="text"
                placeholder="Nom de l'exercice…"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="input input-bordered w-full pl-10"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setSearchTerm('')
                handleSearch('')
              }}
            >
              <X className="w-4 h-4 mr-1" />
              Effacer
            </button>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-lg gap-2"
          onClick={() => {
            setShowCreateModal(true)
          }}
        >
          <Plus className="w-5 h-5" />
          Nouvel exercice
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

      {/* État de chargement */}
      {loading && <ExerciseGridSkeleton />}

      {/* Grille d'exercices ou état vide */}
      {!loading && (
        <>
          {exercises.length === 0 ? (
            <div className="card bg-base-100 text-center py-20 shadow-sm border border-base-content/10">
              <div className="card-body">
                <Dumbbell className="mx-auto mb-4 text-primary/30" size={96} />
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {exercises.map((exercice) => (
                <div
                  key={exercice.id}
                  className="card perf-list-item bg-base-100 shadow-sm border border-base-content/10 hover:shadow-lg transition-all hover:-translate-y-1"
                >
                  <div className="card-body p-5">
                    {/* Header de la carte */}
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        <div className="bg-primary/10 rounded-lg p-2">
                          <Dumbbell className="w-4 h-4 text-primary" />
                        </div>
                        <h3 className="card-title font-bold text-lg">{exercice.name}</h3>
                      </div>
                      {exercice.muscle_group && (
                        <span className="badge badge-primary badge-sm">
                          {exercice.muscle_group}
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    {exercice.description && (
                      <p className="text-sm text-neutral-content/70 mb-4 line-clamp-2">
                        {exercice.description}
                      </p>
                    )}

                    {/* KPIs */}
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      <div className="bg-base-300 rounded-lg p-2 text-center border border-base-content/10">
                        <div className="flex items-center justify-center gap-1 text-xs font-bold text-base-content mb-1">
                          <Layers className="w-3 h-3" />
                          Séries
                        </div>
                        <div className="text-lg font-bold text-primary">{exercice.series ?? '—'}</div>
                      </div>
                      <div className="bg-base-300 rounded-lg p-2 text-center border border-base-content/10">
                        <div className="flex items-center justify-center gap-1 text-xs font-bold text-base-content mb-1">
                          <Repeat className="w-3 h-3" />
                          Répétitions
                        </div>
                        <div className="text-lg font-bold text-primary">{exercice.repetitions ?? '—'}</div>
                      </div>
                      <div className="bg-base-300 rounded-lg p-2 text-center border border-base-content/10">
                        <div className="flex items-center justify-center gap-1 text-xs font-bold text-base-content mb-1">
                          <Weight className="w-3 h-3" />
                          Poids
                        </div>
                        <div className="text-lg font-bold text-primary">{exercice.poids ?? '—'}</div>
                      </div>
                    </div>

                    {/* Date */}
                    <div className="flex items-center gap-1 text-xs font-medium text-base-content/60">
                      <Calendar className="w-3 h-3" />
                      <span>Créé le {new Date(exercice.created_at).toLocaleDateString('fr-FR')}</span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 mt-4 pt-3 border-t border-base-content/10">
                      <button
                        type="button"
                        className="flex-1 btn btn-outline btn-xs btn-primary gap-1"
                        onClick={() => openEditModal(exercice)}
                      >
                        <Edit className="w-3 h-3" />
                        Modifier
                      </button>
                      <button
                        type="button"
                        className="flex-1 btn btn-outline btn-xs btn-error gap-1"
                        onClick={() => {
                          setDeleteTarget(exercice)
                          setShowDeleteConfirm(true)
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                        Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {hasMore && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleLoadMore}
                disabled={loadingMore}
              >
                {loadingMore ? 'Chargement…' : 'Charger plus'}
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal : Créer un exercice */}
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Nouvel exercice"
        open={showCreateModal}
        onClick={(e) => {
          if (isBackdropClick(e)) setShowCreateModal(false)
        }}
      >
        <div className="modal-box max-w-md">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary" />
            Nouvel exercice
          </h3>
          <form className="space-y-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Nom de l'exercice</span>
              </label>
              <input
                type="text"
                placeholder="Ex. Développé couché"
                value={createForm.name}
                onChange={(e) => handleCreateInput('name', e.target.value)}
                className="input input-bordered w-full"
                required
              />
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text">Description</span>
              </label>
              <textarea
                placeholder="Décrivez l'exercice…"
                value={createForm.description}
                onChange={(e) => handleCreateInput('description', e.target.value)}
                className="textarea textarea-bordered w-full"
                rows={3}
              />
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text">Groupe musculaire</span>
              </label>
              <select
                value={createForm.muscle_group}
                onChange={(e) => handleCreateInput('muscle_group', e.target.value)}
                className="select select-bordered w-full"
              >
                <option value="">Sélectionner un groupe…</option>
                {MUSCLE_GROUPS.map((mg) => (
                  <option key={mg} value={mg}>
                    {mg}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Répétitions</span>
                </label>
                <div className="join w-full">
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(createForm.repetitions) || 0
                      handleCreateInput('repetitions', String(Math.max(0, val - 1)))
                    }}
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={createForm.repetitions}
                    onChange={(e) => handleCreateInput('repetitions', e.target.value)}
                    className="input input-bordered input-sm join-item w-full text-center"
                  />
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(createForm.repetitions) || 0
                      handleCreateInput('repetitions', String(val + 1))
                    }}
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Séries</span>
                </label>
                <div className="join w-full">
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(createForm.series) || 0
                      handleCreateInput('series', String(Math.max(0, val - 1)))
                    }}
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={createForm.series}
                    onChange={(e) => handleCreateInput('series', e.target.value)}
                    className="input input-bordered input-sm join-item w-full text-center"
                  />
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(createForm.series) || 0
                      handleCreateInput('series', String(val + 1))
                    }}
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Poids (kg)</span>
                </label>
                <div className="join w-full">
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(createForm.poids) || 0
                      handleCreateInput('poids', String(Math.max(0, val - 1)))
                    }}
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={createForm.poids}
                    onChange={(e) => handleCreateInput('poids', e.target.value)}
                    className="input input-bordered input-sm join-item w-full text-center"
                  />
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(createForm.poids) || 0
                      handleCreateInput('poids', String(val + 1))
                    }}
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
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

      {/* Modal : Modifier un exercice */}
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Modifier l'exercice"
        open={showEditModal}
        onClick={(e) => {
          if (isBackdropClick(e)) setShowEditModal(false)
        }}
      >
        <div className="modal-box max-w-md">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Edit className="w-5 h-5 text-primary" />
            Modifier l'exercice
          </h3>
          <form className="space-y-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Nom de l'exercice</span>
              </label>
              <input
                type="text"
                value={editForm.name}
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
                value={editForm.description}
                onChange={(e) => handleEditInput('description', e.target.value)}
                className="textarea textarea-bordered w-full"
                rows={3}
              />
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text">Groupe musculaire</span>
              </label>
              <select
                value={editForm.muscle_group}
                onChange={(e) => handleEditInput('muscle_group', e.target.value)}
                className="select select-bordered w-full"
              >
                <option value="">Sélectionner un groupe…</option>
                {MUSCLE_GROUPS.map((mg) => (
                  <option key={mg} value={mg}>
                    {mg}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Répétitions</span>
                </label>
                <div className="join w-full">
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(editForm.repetitions) || 0
                      handleEditInput('repetitions', String(Math.max(0, val - 1)))
                    }}
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={editForm.repetitions}
                    onChange={(e) => handleEditInput('repetitions', e.target.value)}
                    className="input input-bordered input-sm join-item w-full text-center"
                  />
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(editForm.repetitions) || 0
                      handleEditInput('repetitions', String(val + 1))
                    }}
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Séries</span>
                </label>
                <div className="join w-full">
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(editForm.series) || 0
                      handleEditInput('series', String(Math.max(0, val - 1)))
                    }}
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={editForm.series}
                    onChange={(e) => handleEditInput('series', e.target.value)}
                    className="input input-bordered input-sm join-item w-full text-center"
                  />
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(editForm.series) || 0
                      handleEditInput('series', String(val + 1))
                    }}
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Poids (kg)</span>
                </label>
                <div className="join w-full">
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(editForm.poids) || 0
                      handleEditInput('poids', String(Math.max(0, val - 1)))
                    }}
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={editForm.poids}
                    onChange={(e) => handleEditInput('poids', e.target.value)}
                    className="input input-bordered input-sm join-item w-full text-center"
                  />
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(editForm.poids) || 0
                      handleEditInput('poids', String(val + 1))
                    }}
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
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

      {/* Modal : Confirmer suppression */}
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Confirmer la suppression"
        open={showDeleteConfirm}
        onClick={(e) => {
          if (isBackdropClick(e)) setShowDeleteConfirm(false)
        }}
      >
        <div className="modal-box">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-error" />
            Confirmer la suppression
          </h3>
          <p className="mb-6">
            {deleteTarget ? UI.messages.deleteConfirm(deleteTarget.name) : ''}
          </p>
          <div className="modal-action flex justify-end gap-3">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowDeleteConfirm(false)}
            >
              <X className="w-4 h-4 mr-1" />
              Annuler
            </button>
            <button
              type="button"
              className="btn btn-error"
              onClick={handleDelete}
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Supprimer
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
