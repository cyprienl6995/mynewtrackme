// import { ChevronLeft, ChevronRight } from 'lucide-react'

/**
 * Liste des programmes avec onglets Actifs / Archivés et navigation par flèches.
 *
 * @param {Object} props
 * @param {Array} props.programs - Liste des programmes à afficher
 * @param {string} props.viewMode - 'active' | 'archived'
 * @param {number} props.currentIndex - Index du programme sélectionné
 * @param {number} props.programsLength - Nombre total de programmes
 * @param {Function} props.onViewModeChange - Appelé lors du changement d'onglet
 * @param {Function} props.onGoPrevious - Appelé pour aller au programme précédent
 * @param {Function} props.onGoNext - Appelé pour aller au programme suivant
 */
export default function ProgramList({
  viewMode,
  // currentIndex,
  // programsLength,
  onViewModeChange,
  // onGoPrevious,
  // onGoNext,
}) {
  return (
    <>
      {/* Onglets Actifs / Archivés */}
      <div className="tabs tabs-boxed mb-6 justify-center">
        <button
          type="button"
          className={`tab ${viewMode === 'active' ? 'tab-active' : ''}`}
          onClick={() => onViewModeChange('active')}
          aria-pressed={viewMode === 'active'}
        >
          Programmes actifs
        </button>
        <button
          type="button"
          className={`tab ${viewMode === 'archived' ? 'tab-active' : ''}`}
          onClick={() => onViewModeChange('archived')}
          aria-pressed={viewMode === 'archived'}
        >
          Programmes archivés
        </button>
      </div>

      {/* {programsLength > 0 && (
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            className="btn btn-ghost btn-circle"
            onClick={onGoPrevious}
            disabled={currentIndex === 0}
            aria-label="Programme précédent"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div className="flex-1 text-center">
            <span className="text-sm text-base-content/50">
              {currentIndex + 1} / {programsLength}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-circle"
            onClick={onGoNext}
            disabled={currentIndex === programsLength - 1}
            aria-label="Programme suivant"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )} */}
    </>
  )
}
