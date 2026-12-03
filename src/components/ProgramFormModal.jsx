import { Plus, Edit, X, CheckCircle } from 'lucide-react'
import { isBackdropClick } from '../lib/modal.js'

/**
 * Modale de création / édition d'un programme.
 * @param {'create'|'edit'} mode
 */
export default function ProgramFormModal({
  open,
  mode = 'create',
  form,
  onChange,
  onSubmit,
  onClose,
}) {
  const isEdit = mode === 'edit'
  const title = isEdit ? 'Modifier le programme' : 'Nouveau programme'
  const submitLabel = isEdit ? 'Enregistrer' : 'Créer'

  return (
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      open={open}
      onClick={(e) => {
        if (isBackdropClick(e)) onClose()
      }}
    >
      <div className="modal-box max-w-md">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
          {isEdit ? (
            <Edit className="w-5 h-5 text-primary" />
          ) : (
            <Plus className="w-5 h-5 text-primary" />
          )}
          {title}
        </h3>
        <form className="space-y-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text">Nom du programme</span>
            </label>
            <input
              type="text"
              placeholder="Ex. Programme Force"
              value={form.name}
              onChange={(e) => onChange('name', e.target.value)}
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
              value={form.description}
              onChange={(e) => onChange('description', e.target.value)}
              className="textarea textarea-bordered w-full"
              rows={3}
            />
          </div>
        </form>
        <div className="modal-action flex justify-end gap-3">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            <X className="w-4 h-4 mr-1" />
            Annuler
          </button>
          <button type="button" className="btn btn-primary" onClick={onSubmit}>
            <CheckCircle className="w-4 h-4 mr-1" />
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
