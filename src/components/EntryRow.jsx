import { useState } from 'react'
import {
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
 * Ligne d'édition d'une entrée d'exercice (programme ou séance).
 *
 * Composant partagé entre ProgramEntryRow (tableau) et SessionEntryRow (carte).
 *
 * @param {Object} props
 * @param {Object} props.entry - L'entrée d'exercice (programmes_join_exercices ou exercices_session)
 * @param {Object} props.exercise - L'exercice de bibliothèque associé
 * @param {'program'|'session'} props.context - Contexte d'affichage
 * @param {Function} props.onUpdate - Appelé à la sauvegarde des modifications
 * @param {Function} props.onRemove - Appelé pour supprimer l'entrée
 * @param {Function} props.onMoveUp - Appelé pour monter l'entrée
 * @param {Function} props.onMoveDown - Appelé pour descendre l'entrée
 */
export default function EntryRow({
  entry,
  exercise,
  context = 'session',
  onUpdate,
  onRemove,
  onMoveUp,
  onMoveDown,
}) {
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

  const badgeClass = getCategoryBadgeClass(entry.category)
  const categoryLabel = getCategoryDisplay(entry.category)
  const seriesLabel = entry.series ?? '—'
  const repsLabel = entry.repetitions ?? '—'
  const poidsLabel = entry.poids ?? '—'
  const exerciseName = exercise?.name || 'Exercice'
  const muscleGroup = exercise?.muscle_group

  if (editing) {
    return (
      <div className="card bg-base-100 border-2 border-primary shadow-md">
        <div className="card-body p-4 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="bg-primary/10 rounded-lg p-2">
                <Dumbbell className="w-4 h-4 text-primary" />
              </div>
              <h4 className="font-bold">{exerciseName}</h4>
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
                  <option key={cat} value={cat}>{cat}</option>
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

  // Variante "carte" (utilisée dans Session.jsx)
  return (
    <div className="card bg-base-100 shadow-sm border border-base-content/10 hover:shadow-md transition-shadow">
      <div className="card-body p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 rounded-lg p-2 shrink-0">
            <Dumbbell className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="card-title text-base">{exerciseName}</h3>
            {muscleGroup && (
              <p className="text-xs text-base-content/50">{muscleGroup}</p>
            )}
            <div className="mt-1">
              <span className={`badge badge-sm ${badgeClass}`}>{categoryLabel}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-2 border-t border-base-content/10">
          <div className="bg-base-200 rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-xs font-semibold text-base-content/70 mb-1">
              <Layers className="w-3.5 h-3.5" />
              Séries
            </div>
            <div className="text-xl font-bold text-primary">{seriesLabel}</div>
          </div>
          <div className="bg-base-200 rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-xs font-semibold text-base-content/70 mb-1">
              <Repeat className="w-3.5 h-3.5" />
              Répétitions
            </div>
            <div className="text-xl font-bold text-primary">{repsLabel}</div>
          </div>
          <div className="bg-base-200 rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-xs font-semibold text-base-content/70 mb-1">
              <Weight className="w-3.5 h-3.5" />
              Poids (kg)
            </div>
            <div className="text-xl font-bold text-primary">{poidsLabel}</div>
          </div>
        </div>

        <div className="card-actions justify-end pt-2 border-t border-base-content/10">
          {context === 'program' && (
            <>
              <button
                type="button"
                className="btn btn-ghost btn-xs"
                onClick={() => onMoveUp?.(entry)}
                title="Monter"
                aria-label="Monter"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-xs"
                onClick={() => onMoveDown?.(entry)}
                title="Descendre"
                aria-label="Descendre"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-xs"
            onClick={() => setEditing(true)}
            title="Modifier"
            aria-label="Modifier"
          >
            <Edit className="w-4 h-4 text-primary" />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-xs"
            onClick={() => onRemove?.(entry)}
            title="Supprimer"
            aria-label="Supprimer"
          >
            <Trash2 className="w-4 h-4 text-error" />
          </button>
        </div>
      </div>
    </div>
  )
}
