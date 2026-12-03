import { Plus, Minus, Edit, X, CheckCircle } from 'lucide-react'
import { MUSCLE_GROUPS } from '../lib/validation.js'
import { isBackdropClick } from '../lib/modal.js'

/**
 * Modale de création / édition d'un exercice de bibliothèque.
 * @param {'create'|'edit'} mode
 * @param {object} form - valeurs du formulaire
 * @param {(field: string, value: string) => void} onChange
 */
export default function ExerciseFormModal({
  open,
  mode = 'create',
  form,
  onChange,
  onSubmit,
  onClose,
}) {
  const isEdit = mode === 'edit'
  const title = isEdit ? "Modifier l'exercice" : 'Nouvel exercice'
  const submitLabel = isEdit ? 'Enregistrer' : 'Créer'

  const numericFields = [
    { field: 'repetitions', label: 'Répétitions' },
    { field: 'series', label: 'Séries' },
    { field: 'poids', label: 'Poids (kg)' },
  ]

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
              <span className="label-text">Nom de l&apos;exercice</span>
            </label>
            <input
              type="text"
              placeholder="Ex. Développé couché"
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
              placeholder="Décrivez l'exercice…"
              value={form.description}
              onChange={(e) => onChange('description', e.target.value)}
              className="textarea textarea-bordered w-full"
              rows={3}
            />
          </div>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Groupe musculaire</span>
            </label>
            <select
              value={form.muscle_group}
              onChange={(e) => onChange('muscle_group', e.target.value)}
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
            {numericFields.map(({ field, label }) => (
              <div className="form-control" key={field}>
                <label className="label">
                  <span className="label-text">{label}</span>
                </label>
                <div className="join w-full">
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() =>
                      onChange(field, String(Math.max(0, (Number(form[field]) || 0) - 1)))
                    }
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={form[field]}
                    onChange={(e) => onChange(field, e.target.value)}
                    className="input input-bordered input-sm join-item w-full text-center"
                  />
                  <button
                    type="button"
                    className="btn btn-sm join-item"
                    onClick={() => onChange(field, String((Number(form[field]) || 0) + 1))}
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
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
