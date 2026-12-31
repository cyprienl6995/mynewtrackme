import { Edit, Trash2, X, Minus, Plus, BookOpen } from 'lucide-react'
import { isBackdropClick } from '../lib/modal.js'

/**
 * Regroupe les modales liées à l'édition d'une entrée de programme :
 * modification des valeurs, confirmation de retrait.
 *
 * @param {Object} props
 * @param {Object} props.modals - États d'ouverture des modales
 * @param {Object} props.entry - Entrée en cours d'édition
 * @param {Object} props.handlers - Handlers de soumission et de fermeture
 */
export default function ProgramEntryModals({
  modals,
  entry,
  handlers,
}) {
  const {
    showEditEntryModal,
    showDeleteEntryConfirm,
  } = modals

  const {
    handleEditEntryInput,
    handleUpdateEntrySubmit,
    openRemoveEntryConfirm,
    confirmRemoveEntry,
    setShowEditEntryModal,
    setShowDeleteEntryConfirm,
  } = handlers

  return (
    <>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Séries</span>
                </label>
                <div className="join w-full">
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(entry.series) || 0
                      handleEditEntryInput(
                        'series',
                        String(Math.max(0, val - 1))
                      )
                    }}
                    aria-label="Diminuer les séries"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={entry.series}
                    onChange={(e) =>
                      handleEditEntryInput('series', e.target.value)
                    }
                    className="input input-bordered input-sm join-item w-full text-center"
                    aria-label="Séries"
                  />
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(entry.series) || 0
                      handleEditEntryInput('series', String(val + 1))
                    }}
                    aria-label="Augmenter les séries"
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
                      const val = Number(entry.repetitions) || 0
                      handleEditEntryInput(
                        'repetitions',
                        String(Math.max(0, val - 1))
                      )
                    }}
                    aria-label="Diminuer les répétitions"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={entry.repetitions}
                    onChange={(e) =>
                      handleEditEntryInput('repetitions', e.target.value)
                    }
                    className="input input-bordered input-sm join-item w-full text-center"
                    aria-label="Répétitions"
                  />
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(entry.repetitions) || 0
                      handleEditEntryInput('repetitions', String(val + 1))
                    }}
                    aria-label="Augmenter les répétitions"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Poids (kg)</span>
                </label>
                <div className="join w-full">
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(entry.poids) || 0
                      handleEditEntryInput(
                        'poids',
                        String(Math.max(0, val - 1))
                      )
                    }}
                    aria-label="Diminuer le poids"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={entry.poids}
                    onChange={(e) => handleEditEntryInput('poids', e.target.value)}
                    className="input input-bordered input-sm join-item w-full text-center"
                    aria-label="Poids"
                  />
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => {
                      const val = Number(entry.poids) || 0
                      handleEditEntryInput('poids', String(val + 1))
                    }}
                    aria-label="Augmenter le poids"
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
                  value={entry.position}
                  onChange={(e) =>
                    handleEditEntryInput('position', e.target.value)
                  }
                  className="input input-bordered w-full"
                  aria-label="Position"
                />
              </div>
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text">Catégorie</span>
              </label>
              <select
                value={entry.category}
                onChange={(e) =>
                  handleEditEntryInput('category', e.target.value)
                }
                className="select select-bordered w-full"
                aria-label="Catégorie"
              >
                <option value="">Sans catégorie</option>
                {['Échauffement', 'Core Work', 'Finisher', 'Cardio'].map(
                  (cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  )
                )}
              </select>
            </div>
          </form>
          <div className="modal-action flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button
              type="button"
              className="btn btn-error btn-outline btn-sm w-full sm:w-auto"
              onClick={openRemoveEntryConfirm}
              aria-label="Retirer l'entrée du programme"
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Retirer
            </button>
            <div className="flex gap-3 w-full sm:w-auto">
              <button
                type="button"
                className="btn btn-ghost flex-1 sm:flex-none"
                onClick={() => setShowEditEntryModal(false)}
                aria-label="Annuler la modification"
              >
                <X className="w-4 h-4 mr-1" />
                Annuler
              </button>
              <button
                type="button"
                className="btn btn-primary flex-1 sm:flex-none"
                onClick={handleUpdateEntrySubmit}
                aria-label="Enregistrer les modifications"
              >
                <BookOpen className="w-4 h-4 mr-1" />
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
              aria-label="Annuler le retrait"
            >
              <X className="w-4 h-4 mr-1" />
              Annuler
            </button>
            <button
              type="button"
              className="btn btn-error"
              onClick={confirmRemoveEntry}
              aria-label="Confirmer le retrait"
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Retirer
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
