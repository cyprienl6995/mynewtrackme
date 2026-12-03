import { Trash2, X } from 'lucide-react'
import { isBackdropClick } from '../lib/modal.js'

/**
 * Modale de confirmation de suppression d'un exercice de bibliothèque.
 */
export default function ExerciseDeleteModal({ open, message, onConfirm, onClose }) {
  return (
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-label="Confirmer la suppression"
      open={open}
      onClick={(e) => {
        if (isBackdropClick(e)) onClose()
      }}
    >
      <div className="modal-box">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
          <Trash2 className="w-5 h-5 text-error" />
          Confirmer la suppression
        </h3>
        <p className="mb-6">{message}</p>
        <div className="modal-action flex justify-end gap-3">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            <X className="w-4 h-4 mr-1" />
            Annuler
          </button>
          <button type="button" className="btn btn-error" onClick={onConfirm}>
            <Trash2 className="w-4 h-4 mr-1" />
            Supprimer
          </button>
        </div>
      </div>
    </div>
  )
}
