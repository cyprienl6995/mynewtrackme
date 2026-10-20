import { useState } from 'react'
import { Search, Plus, X } from 'lucide-react'

export default function SessionExerciseAdder({ exercises, onSelect, onClose }) {
  const [search, setSearch] = useState('')
  const filtered = exercises.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="card bg-base-100 shadow-md border border-base-content/10 p-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-bold">Ajouter un exercice</h4>
        <button type="button" className="btn btn-ghost btn-xs" onClick={onClose}><X className="w-4 h-4" /></button>
      </div>
      <div className="form-control mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/40" />
          <input type="text" placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="input input-bordered w-full pl-10 input-sm" />
        </div>
      </div>
      <div className="max-h-60 overflow-y-auto space-y-2">
        {filtered.length === 0 ? (
          <p className="text-sm text-base-content/50 text-center py-4">Aucun exercice trouvé.</p>
        ) : (
          filtered.map((ex) => (
            <button
              key={ex.id}
              type="button"
              className="btn btn-ghost btn-sm w-full justify-start gap-2"
              onClick={() => onSelect(ex)}
            >
              <Plus className="w-4 h-4 text-primary" />
              <span>{ex.name}</span>
              {ex.muscle_group && <span className="badge badge-outline badge-xs ml-auto">{ex.muscle_group}</span>}
            </button>
          ))
        )}
      </div>
    </div>
  )
}