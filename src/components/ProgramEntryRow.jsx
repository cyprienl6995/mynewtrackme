import { useState } from 'react'
import {
  GripVertical,
  Edit,
  Trash2,
  ChevronUp,
  ChevronDown,
  Dumbbell,
  Layers,
  Repeat,
  Weight,
} from 'lucide-react'
import { CATEGORIES, getCategoryDisplay, getCategoryBadgeClass } from '../lib/categories.js'

/**
 * Ligne d'édition d'une entrée de programme.
 * Permet d'éditer les séries, poids, répétitions, position et catégorie.
 */
export default function ProgramEntryRow({ entry, exercise, onUpdate, onRemove, onMoveUp, onMoveDown }) {
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    series: entry.series ?? '',
    poids: entry.poids ?? '',
    repetitions: entry.repetitions ?? '',
    position: entry.position ?? '',
    category: entry.category ?? '',
  })

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value })
  }

  const handleSave = () => {
    onUpdate({
      id: entry.id,
      series: formData.series === '' ? null : Number(formData.series),
      poids: formData.poids === '' ? null : Number(formData.poids),
      repetitions: formData.repetitions === '' ? null : Number(formData.repetitions),
      position: formData.position === '' ? null : Number(formData.position),
      category: formData.category === '' ? null : formData.category,
    })
    setEditing(false)
  }

  const handleCancel = () => {
    setFormData({
      series: entry.series ?? '',
      poids: entry.poids ?? '',
      repetitions: entry.repetitions ?? '',
      position: entry.position ?? '',
      category: entry.category ?? '',
    })
    setEditing(false)
  }

  if (editing) {
    return (
      <div className="card bg-base-100 border-2 border-primary shadow-md">
        <div className="card-body p-4 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="bg-primary/10 rounded-lg p-2">
                <Dumbbell className="w-4 h-4 text-primary" />
              </div>
              <h4 className="font-bold">{exercise?.name || 'Exercice'}</h4>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="form-control">
              <label className="label">
                <span className="label-text text-xs">Séries</span>
              </label>
              <input
                type="number"
                min="0"
                value={formData.series}
                onChange={(e) => handleChange('series', e.target.value)}
                className="input input-bordered input-sm w-full"
              />
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text text-xs">Répétitions</span>
              </label>
              <input
                type="number"
                min="0"
                value={formData.repetitions}
                onChange={(e) => handleChange('repetitions', e.target.value)}
                className="input input-bordered input-sm w-full"
              />
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text text-xs">Poids (kg)</span>
              </label>
              <input
                type="number"
                min="0"
                value={formData.poids}
                onChange={(e) => handleChange('poids', e.target.value)}
                className="input input-bordered input-sm w-full"
              />
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text text-xs">Position</span>
              </label>
              <input
                type="number"
                min="0"
                value={formData.position}
                onChange={(e) => handleChange('position', e.target.value)}
                className="input input-bordered input-sm w-full"
              />
            </div>
            <div className="form-control sm:col-span-2">
              <label className="label">
                <span className="label-text text-xs">Catégorie</span>
              </label>
              <select
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value)}
                className="select select-bordered select-sm w-full"
              >
                <option value="">Sans catégorie</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleCancel}
            >
              Annuler
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleSave}
            >
              Enregistrer
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="card bg-base-100 shadow-sm border border-base-content/10 hover:shadow-md transition-shadow">
      <div className="card-body p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="cursor-grab text-base-content/30 hover:text-base-content/60">
              <GripVertical className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-bold text-sm truncate">{exercise?.name || 'Exercice'}</h4>
                <span className={`badge badge-xs ${getCategoryBadgeClass(entry.category)}`}>
                  {getCategoryDisplay(entry.category)}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-base-content/60">
                <span className="flex items-center gap-1">
                  <Layers className="w-3 h-3" />
                  {entry.series ?? '—'} séries
                </span>
                <span className="flex items-center gap-1">
                  <Repeat className="w-3 h-3" />
                  {entry.repetitions ?? '—'} rép.
                </span>
                <span className="flex items-center gap-1">
                  <Weight className="w-3 h-3" />
                  {entry.poids ?? '—'} kg
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              onClick={() => onMoveUp?.(entry)}
              title="Monter"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              onClick={() => onMoveDown?.(entry)}
              title="Descendre"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              onClick={() => setEditing(true)}
              title="Modifier"
            >
              <Edit className="w-4 h-4 text-primary" />
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              onClick={() => onRemove?.(entry)}
              title="Supprimer"
            >
              <Trash2 className="w-4 h-4 text-error" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Helper component removed - using Lucide Dumbbell instead
