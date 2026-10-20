/**
 * Affiche la liste des exercices avec nom, muscle_group, repetitions, series, poids
 */
export default function ExerciseList({ exercises, onEdit, onDelete }) {
  if (!exercises || exercises.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-neutral-content/50">Aucun exercice trouvé.</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {exercises.map((exercice) => (
        <div
          key={exercice.id}
          className="card bg-base-100 border border-neutral-content/10"
        >
          <div className="card-body">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="card-title">{exercice.name}</h3>
                {exercice.muscle_group && (
                  <span className="badge badge-outline">{exercice.muscle_group}</span>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn btn-xs btn-outline"
                  onClick={() => onEdit(exercice)}
                >
                  Modifier
                </button>
                <button
                  type="button"
                  className="btn btn-xs btn-error"
                  onClick={() => onDelete(exercice)}
                >
                  Supprimer
                </button>
              </div>
            </div>

            {exercice.description && (
              <p className="text-sm text-neutral-content/70 mt-2">
                {exercice.description}
              </p>
            )}

            <div className="grid grid-cols-4 gap-2 mt-4 text-xs text-neutral-content/70">
              <div>
                <div className="font-bold text-neutral-content">{exercice.series ?? '-'}</div>
                <div>Séries</div>
              </div>
              <div>
                <div className="font-bold text-neutral-content">{exercice.repetitions ?? '-'}</div>
                <div>Répétitions</div>
              </div>
              <div>
                <div className="font-bold text-neutral-content">{exercice.poids ?? '-'}</div>
                <div>Poids</div>
              </div>
              <div>
                <div className="font-bold text-neutral-content">{exercice.created_at}</div>
                <div>Créé le</div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
