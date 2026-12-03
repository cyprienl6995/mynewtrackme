import { ChevronUp, ChevronDown, Dumbbell } from 'lucide-react'
import { getCategoryDisplay, getCategoryBadgeClass } from '../lib/categories.js'

/**
 * Tableau des exercices d'un programme.
 * - Le clic sur l'exercice (icône + nom) ouvre l'édition.
 * - Le réordonnancement se fait via les flèches.
 * - La suppression n'est pas ici : elle passe par la modale d'édition
 *   (avec confirmation), pour éviter les suppressions accidentelles.
 */
export default function ProgramEntriesTable({
  entries,
  findExercise,
  onMoveUp,
  onMoveDown,
  onEdit,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="table table-zebra table-sm w-full">
        <thead>
          <tr className="text-base-content/70">
            <th className="text-center">Ordre</th>
            <th className="w-8">#</th>
            <th>Exercice</th>
            <th className="text-center">Catégorie</th>
            <th className="text-center">Séries</th>
            <th className="text-center">Répétitions</th>
            <th className="text-center">Poids (kg)</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, index) => {
            const exercise = findExercise(entry.exercice_id)
            return (
              <tr key={entry.id} className="hover">
                <td className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs"
                      onClick={() => onMoveUp(index)}
                      disabled={index === 0}
                      title="Monter"
                      aria-label="Monter"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs"
                      onClick={() => onMoveDown(index)}
                      disabled={index === entries.length - 1}
                      title="Descendre"
                      aria-label="Descendre"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
                <td className="font-mono text-xs text-base-content/50">
                  {entry.position ?? index + 1}
                </td>
                <td>
                  <button
                    type="button"
                    className="flex items-center gap-2 text-left rounded-lg -m-1 p-1 hover:bg-base-200 transition-colors"
                    onClick={() => onEdit(entry)}
                    title="Modifier cet exercice"
                    aria-label={`Modifier ${exercise?.name || "l'exercice"}`}
                  >
                    <div className="bg-primary/10 rounded-lg p-1.5 shrink-0">
                      <Dumbbell className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">
                        {exercise?.name || 'Exercice'}
                      </div>
                      {exercise?.muscle_group && (
                        <div className="text-xs text-base-content/50">{exercise.muscle_group}</div>
                      )}
                    </div>
                  </button>
                </td>
                <td className="text-center">
                  <span className={`badge badge-xs ${getCategoryBadgeClass(entry.category)}`}>
                    {getCategoryDisplay(entry.category)}
                  </span>
                </td>
                <td className="text-center font-mono font-bold text-primary">
                  {entry.series ?? '—'}
                </td>
                <td className="text-center font-mono font-bold text-primary">
                  {entry.repetitions ?? '—'}
                </td>
                <td className="text-center font-mono font-bold text-primary">
                  {entry.poids ?? '—'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
