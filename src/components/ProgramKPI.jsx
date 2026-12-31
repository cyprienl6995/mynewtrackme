import { Layers, Repeat, Weight, BarChart3, Activity } from 'lucide-react'

/**
 * Grille des 5 indicateurs KPI d'un programme ou d'une séance.
 *
 * @param {Object} props
 * @param {Object} props.indicators - { entryCount, totalSeries, totalRepetitions, totalWeight, intensity }
 * @param {string} [props.labelPrefix] - Préfixe optionnel pour les labels d'accessibilité
 */
export default function ProgramKPI({ indicators }) {
  const {
    entryCount = 0,
    totalSeries = 0,
    totalRepetitions = 0,
    totalWeight = 0,
    intensity = 0,
  } = indicators || {}

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
      <div className="bg-base-200 rounded-xl p-4 text-center border border-base-content/5">
        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-base-content/70 mb-2">
          <Layers className="w-4 h-4 text-primary" />
          Entrées
        </div>
        <div className="text-2xl font-bold text-primary">{entryCount}</div>
      </div>
      <div className="bg-base-200 rounded-xl p-4 text-center border border-base-content/5">
        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-base-content/70 mb-2">
          <Repeat className="w-4 h-4 text-primary" />
          Séries
        </div>
        <div className="text-2xl font-bold text-primary">
          {(totalSeries || 0).toLocaleString('fr-FR')}
        </div>
      </div>
      <div className="bg-base-200 rounded-xl p-4 text-center border border-base-content/5">
        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-base-content/70 mb-2">
          <Weight className="w-4 h-4 text-primary" />
          Répétitions
        </div>
        <div className="text-2xl font-bold text-primary">
          {(totalRepetitions || 0).toLocaleString('fr-FR')}
        </div>
      </div>
      <div className="bg-base-200 rounded-xl p-4 text-center border border-base-content/5">
        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-base-content/70 mb-2">
          <BarChart3 className="w-4 h-4 text-primary" />
          Charge (kg)
        </div>
        <div className="text-2xl font-bold text-primary">
          {(totalWeight || 0).toLocaleString('fr-FR')}
        </div>
      </div>
      <div className="bg-base-200 rounded-xl p-4 text-center border border-base-content/5">
        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-base-content/70 mb-2">
          <Activity className="w-4 h-4 text-primary" />
          Intensité (kg/rep)
        </div>
        <div className="text-2xl font-bold text-primary">
          {(intensity || 0).toLocaleString('fr-FR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </div>
      </div>
    </div>
  )
}
