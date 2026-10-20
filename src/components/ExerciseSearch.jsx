import { useState } from 'react'

/**
 * Composant de recherche avec filtre ilike sur le nom
 */
export default function ExerciseSearch({ onSearch }) {
  const [searchTerm, setSearchTerm] = useState('')

  const handleSearch = (e) => {
    e.preventDefault()
    onSearch(searchTerm)
  }

  return (
    <div className="form-control w-full max-w-md mb-6">
      <label className="label">
        <span className="label-text">Rechercher un exercice</span>
      </label>
      <div className="input-group flex items-center gap-2">
        <input
          type="text"
          placeholder="Nom de l'exercice..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input input-bordered flex-1"
          onKeyPress={(e) => e.key === 'Enter' && handleSearch(e)}
        />
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleSearch}
        >
          Chercher
        </button>
      </div>
      {searchTerm && (
        <button
          type="button"
          className="btn btn-xs btn-ghost mt-2"
          onClick={() => {
            setSearchTerm('')
            onSearch('')
          }}
        >
          Effacer
        </button>
      )}
    </div>
  )
}
