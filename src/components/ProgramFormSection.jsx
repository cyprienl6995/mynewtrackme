import { Plus, Archive, X } from 'lucide-react'
import ProgramExerciseSelector from './ProgramExerciseSelector.jsx'
import ProgramFormModal from './ProgramFormModal.jsx'
import { isBackdropClick } from '../lib/modal.js'

/**
 * Regroupe toutes les modales liées à la gestion d'un programme :
 * création, édition, ajout d'exercice, confirmation d'archivage.
 *
 * @param {Object} props
 * @param {Object} props.modals - États d'ouverture des modales
 * @param {Object} props.forms - Données des formulaires
 * @param {Object} props.handlers - Handlers de soumission et de fermeture
 * @param {Array} props.exercises - Liste des exercices pour le sélecteur
 * @param {string} [props.archiveConfirmMessage] - Message de confirmation d'archivage pré-formaté
 */
export default function ProgramFormSection({
  modals,
  forms,
  handlers,
  exercises,
  archiveConfirmMessage,
}) {
  const {
    showCreateModal,
    showEditModal,
    showAddExerciseModal,
    showArchiveConfirm,
  } = modals

  const { createForm, programForm } = forms

  const {
    handleCreateSubmit,
    handleEditInput,
    handleUpdateSubmit,
    confirmArchive,
    setShowCreateModal,
    setShowEditModal,
    setShowAddExerciseModal,
    setShowArchiveConfirm,
  } = handlers

  return (
    <>
      {/* Modal : Créer un programme */}
      <ProgramFormModal
        open={showCreateModal}
        mode="create"
        form={createForm}
        onChange={(field, value) =>
          handlers.onChangeCreateForm(field, value)
        }
        onSubmit={handleCreateSubmit}
        onClose={() => setShowCreateModal(false)}
      />

      {/* Modal : Modifier un programme */}
      <ProgramFormModal
        open={showEditModal}
        mode="edit"
        form={programForm}
        onChange={handleEditInput}
        onSubmit={handleUpdateSubmit}
        onClose={() => setShowEditModal(false)}
      />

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
            onSelect={handlers.onAddExercise}
          />
          <div className="modal-action">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowAddExerciseModal(false)}
              aria-label="Fermer l'ajout d'exercice"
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
          <p className="mb-6">{archiveConfirmMessage}</p>
          <div className="modal-action flex justify-end gap-3">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowArchiveConfirm(false)}
              aria-label="Annuler l'archivage"
            >
              <X className="w-4 h-4 mr-1" />
              Annuler
            </button>
            <button
              type="button"
              className="btn btn-warning"
              onClick={confirmArchive}
              aria-label="Confirmer l'archivage"
            >
              <Archive className="w-4 h-4 mr-1" />
              Archiver
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
