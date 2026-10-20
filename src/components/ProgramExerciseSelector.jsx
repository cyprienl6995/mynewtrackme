import { useState } from 'react'
import {
  Search,
  Dumbbell,
  Plus,
  Filter,
} from 'lucide-react'

/**
 * Sélecteur d'exercices de bibliothèque pour ajouter au programme
 */
export default function ProgramExerciseSelector({ exercises, onSelect, onSearch }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterMuscle, setFilterMuscle] = useState('')

  const muscleGroups = [...new Set(exercises.map((e) => e.muscle_group).filter(Boolean))]

  const filteredExercises = exercises.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesMuscle = !filterMuscle || ex.muscle_group === filterMuscle
    return matchesSearch && matchesMuscle
  })

  const handleSearch = (e) => {
    e.preventDefault()
    if (onSearch) onSearch(searchTerm)
  }

  return (
    <div className="space-y-4">
      {/* Barre de recherche et filtre */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/40" />
          <input
            type="text"
            placeholder="Rechercher un exercice…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input input-bordered w-full pl-10"
            onKeyPress={(e) => e.key === 'Enter' && handleSearch(e)}
          />
        </div>
        {muscleGroups.length > 0 && (
          <div className="dropdown">
            <button type="button" className="btn btn-outline btn-sm gap-2">
              <Filter className="w-4 h-4" />
              {filterMuscle || 'Tous les muscles'}
            </button>
            <ul className="dropdown-content menu p-2 shadow bg-base-100 rounded-box w-52">
              <li>
                <button
                  type="button"
                  onClick={() => setFilterMuscle('')}
                  className={filterMuscle === '' ? 'active' : ''}
                >
                  Tous les muscles
                </button>
              </li>
              {muscleGroups.map((mg) => (
                <li key={mg}>
                  <button
                    type="button"
                    onClick={() => setFilterMuscle(mg)}
                    className={filterMuscle === mg ? 'active' : ''}
                  >
                    {mg}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Liste des exercices */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {filteredExercises.length === 0 ? (
          <div className="text-center py-8">
            <Dumbbell className="mx-auto mb-2 text-base-content/30" size={48} />
            <p className="text-neutral-content/50 text-sm">Aucun exercice trouvé</p>
          </div>
        ) : (
          filteredExercises.map((exercice) => (
            <div
              key={exercice.id}
              className="flex items-center justify-between p-3 bg-base-100 rounded-lg border border-base-content/10 hover:border-primary/30 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm truncate">{exercice.name}</h4>
                <div className="flex items-center gap-2 mt-1">
                  {exercice.muscle_group && (
                    <span className="badge badge-outline badge-xs">{exercice.muscle_group}</span>
                  )}
                  {exercice.series && (
                    <span className="text-xs text-neutral-content/50">
                      {exercice.series}×{exercice.repetitions || '?'} @ {exercice.poids || '?'}kg
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-xs gap-1"
                onClick={() => onSelect(exercice)}
              >
                <Plus className="w-3 h-3" />
                Ajouter
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
