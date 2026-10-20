import { useState } from 'react'

/**
 * Composant pour visualiser et modifier les champs d'un exercice
 */
export default function ExerciseDetail({ exercice, onSave, onClose }) {
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: exercice?.name || '',
    description: exercice?.description || '',
    muscle_group: exercice?.muscle_group || '',
    repetitions: exercice?.repetitions ?? '',
    series: exercice?.series ?? '',
    poids: exercice?.poids ?? '',
  })

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value })
  }

  const handleSave = async () => {
    await onSave({ ...formData, id: exercice.id })
    setEditing(false)
  }

  if (!exercice) {
    return (
      <div className="text-center py-10">
        <p className="text-neutral-content/50">Sélectionnez un exercice pour voir les détails.</p>
      </div>
    )
  }

  if (editing) {
    return (
      <div className="card bg-base-100 border border-primary w-full max-w-md shadow-xl">
        <div className="card-body px-8 py-6">
          <h2 className="card-title mb-6">Modifier l'exercice</h2>
          <div className="space-y-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Nom</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="input input-bordered w-full"
                required
              />
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text">Description</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className="textarea textarea-bordered w-full"
                rows={3}
              />
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text">Groupe musculaire</span>
              </label>
              <input
                type="text"
                value={formData.muscle_group}
                onChange={(e) => handleChange('muscle_group', e.target.value)}
                className="input input-bordered w-full"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Répétitions</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.repetitions}
                  onChange={(e) => handleChange('repetitions', e.target.value)}
                  className="input input-bordered w-full"
                />
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Séries</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.series}
                  onChange={(e) => handleChange('series', e.target.value)}
                  className="input input-bordered w-full"
                />
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Poids</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.poids}
                  onChange={(e) => handleChange('poids', e.target.value)}
                  className="input input-bordered w-full"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setFormData({
                    name: exercice.name,
                    description: exercice.description || '',
                    muscle_group: exercice.muscle_group || '',
                    repetitions: exercice.repetitions ?? '',
                    series: exercice.series ?? '',
                    poids: exercice.poids ?? '',
                  })
                  setEditing(false)
                }}
              >
                Annuler
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSave}
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="card bg-base-100 border border-neutral-content/10 shadow-sm">
      <div className="card-body px-8 py-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="card-title text-2xl">{exercice.name}</h2>
            {exercice.muscle_group && (
              <span className="badge badge-outline ml-2">{exercice.muscle_group}</span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setEditing(true)}
            >
              Modifier
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onClose}
            >
              Fermer
            </button>
          </div>
        </div>

        {exercice.description && (
          <div className="mb-6">
            <h3 className="text-sm font-bold text-neutral-content/70 mb-1">Description</h3>
            <p className="text-neutral-content">{exercice.description}</p>
          </div>
        )}

        <div className="grid grid-cols-4 gap-4 text-xs">
          <div className="text-center">
            <div className="font-bold text-neutral-content">{exercice.series ?? '-'}</div>
            <div className="text-neutral-content/70">Séries</div>
          </div>
          <div className="text-center">
            <div className="font-bold text-neutral-content">{exercice.repetitions ?? '-'}</div>
            <div className="text-neutral-content/70">Répétitions</div>
          </div>
          <div className="text-center">
            <div className="font-bold text-neutral-content">{exercice.poids ?? '-'}</div>
            <div className="text-neutral-content/70">Poids</div>
          </div>
          <div className="text-center">
            <div className="font-bold text-neutral-content">{exercice.created_at}</div>
            <div className="text-neutral-content/70">Créé le</div>
          </div>
        </div>
      </div>
    </div>
  )
}
