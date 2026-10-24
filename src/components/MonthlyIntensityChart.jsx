import { useState, useMemo } from 'react'

/**
 * Graphique combiné : histogramme du tonnage mensuel + courbe de l'intensité mensuelle.
 * Composant présentationnel pur : reçoit des données déjà agrégées.
 *
 * @param {Array<{ key: string, label: string, intensity: number, tonnage?: number, reps?: number }>} data
 *        Données triées par ordre chronologique (croissant).
 */
export default function MonthlyIntensityChart({ data, averages }) {
  const [activeIndex, setActiveIndex] = useState(null)

  const chart = useMemo(() => {
    if (!data || data.length === 0) return null

    const width = 640
    const height = 280
    const margin = { top: 24, right: 52, bottom: 44, left: 52 }
    const innerW = width - margin.left - margin.right
    const innerH = height - margin.top - margin.bottom

    const maxIntensity = Math.max(...data.map((d) => d.intensity || 0), 0)
    const yIntMax = maxIntensity > 0 ? maxIntensity * 1.15 : 1

    const maxTonnage = Math.max(...data.map((d) => d.tonnage || 0), 0)
    const yTonMax = maxTonnage > 0 ? maxTonnage * 1.15 : 1

    const n = data.length
    const xStep = n > 1 ? innerW / n : innerW
    const barWidth = Math.max(4, xStep * 0.55)

    const points = data.map((d, i) => {
      const cx = margin.left + xStep * i + xStep / 2
      const yInt = margin.top + innerH - ((d.intensity || 0) / yIntMax) * innerH
      const barH = ((d.tonnage || 0) / yTonMax) * innerH
      const barY = margin.top + innerH - barH
      const barX = cx - barWidth / 2
      return { x: cx, y: yInt, barX, barY, barH, barWidth, ...d }
    })

    const pathD = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ')

    const yIntTicks = [0, yIntMax / 2, yIntMax].map((v) => ({
      value: v,
      y: margin.top + innerH - (v / yIntMax) * innerH,
    }))

    const yTonTicks = [0, yTonMax / 2, yTonMax].map((v) => ({
      value: v,
      y: margin.top + innerH - (v / yTonMax) * innerH,
    }))

    return { width, height, margin, innerW, innerH, points, pathD, yIntTicks, yTonTicks, yIntMax, yTonMax, barWidth }
  }, [data])

  if (!chart) {
    return (
      <div className="text-center py-8 text-base-content/50 text-sm">
        Aucune donnée pour afficher le graphique.
      </div>
    )
  }

  const { width, height, margin, points, pathD, yIntTicks, yTonTicks } = chart

  const fmt = (n) => (n || 0).toLocaleString('fr-FR', { maximumFractionDigits: 2 })
  const fmtInt = (n) => (n || 0).toLocaleString('fr-FR', { maximumFractionDigits: 1 })

  return (
    <div className="w-full">
      {/* Légende */}
      <div className="flex items-center justify-center gap-6 mb-2 text-xs text-base-content/70">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-sm bg-primary/40 border border-primary/60" />
          Tonnage (kg)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 h-0.5 bg-secondary" />
          Intensité (kg/rep)
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        role="img"
        aria-label="Histogramme du tonnage mensuel et courbe de l'intensité"
      >
        {/* Grille horizontale */}
        {yIntTicks.map((t, i) => (
          <line
            key={`grid-${i}`}
            x1={margin.left}
            x2={width - margin.right}
            y1={t.y}
            y2={t.y}
            className="stroke-base-content/10"
            strokeWidth={1}
          />
        ))}

        {/* Axe Y gauche (intensité) */}
        {yIntTicks.map((t, i) => (
          <text
            key={`yint-${i}`}
            x={margin.left - 6}
            y={t.y + 3}
            textAnchor="end"
            className="fill-secondary"
            style={{ fontSize: 9 }}
          >
            {fmtInt(t.value)}
          </text>
        ))}
        <text
          x={10}
          y={margin.top + (height - margin.top - margin.bottom) / 2}
          textAnchor="middle"
          className="fill-secondary"
          style={{ fontSize: 9 }}
          transform={`rotate(-90, 10, ${margin.top + (height - margin.top - margin.bottom) / 2})`}
        >
          Intensité
        </text>

        {/* Axe Y droit (tonnage) */}
        {yTonTicks.map((t, i) => (
          <text
            key={`yton-${i}`}
            x={width - margin.right + 6}
            y={t.y + 3}
            textAnchor="start"
            className="fill-primary"
            style={{ fontSize: 9 }}
          >
            {fmt(t.value)}
          </text>
        ))}
        <text
          x={width - 10}
          y={margin.top + (height - margin.top - margin.bottom) / 2}
          textAnchor="middle"
          className="fill-primary"
          style={{ fontSize: 9 }}
          transform={`rotate(90, ${width - 10}, ${margin.top + (height - margin.top - margin.bottom) / 2})`}
        >
          Tonnage
        </text>

        {/* Axe X */}
        <line
          x1={margin.left}
          x2={width - margin.right}
          y1={height - margin.bottom}
          y2={height - margin.bottom}
          className="stroke-base-content/20"
          strokeWidth={1}
        />

        {/* Histogramme (tonnage) */}
        {points.map((p, i) => (
          <rect
            key={`bar-${p.key}`}
            x={p.barX}
            y={p.barY}
            width={p.barWidth}
            height={Math.max(0, p.barH)}
            rx={2}
            className="fill-primary/35 stroke-primary/60"
            strokeWidth={1}
            onMouseEnter={() => setActiveIndex(i)}
            onMouseLeave={() => setActiveIndex(null)}
            onFocus={() => setActiveIndex(i)}
            onBlur={() => setActiveIndex(null)}
            tabIndex={0}
            role="button"
            aria-label={`${p.label} : ${fmt(p.tonnage)} kg de tonnage`}
          >
            <title>{`${p.label} — ${fmt(p.tonnage)} kg de tonnage · ${fmt(p.intensity)} kg/rep`}</title>
          </rect>
        ))}

        {/* Courbe intensité */}
        <path
          d={pathD}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          className="text-secondary"
        />

        {/* Points intensité */}
        {points.map((p, i) => (
          <circle
            key={`pt-${p.key}`}
            cx={p.x}
            cy={p.y}
            r={activeIndex === i ? 5 : 3.5}
            fill="currentColor"
            className="text-secondary cursor-pointer"
            onMouseEnter={() => setActiveIndex(i)}
            onMouseLeave={() => setActiveIndex(null)}
            onFocus={() => setActiveIndex(i)}
            onBlur={() => setActiveIndex(null)}
          >
            <title>{`${p.label} — ${fmt(p.intensity)} kg/rep`}</title>
          </circle>
        ))}

        {/* Labels X */}
        {points.map((p, i) => {
          const show = points.length <= 8 || i % 2 === 0 || i === points.length - 1
          if (!show) return null
          return (
            <text
              key={`lbl-${p.key}`}
              x={p.x}
              y={height - margin.bottom + 14}
              textAnchor="middle"
              className="fill-base-content/60"
              style={{ fontSize: 10 }}
            >
              {p.label}
            </text>
          )
        })}
      </svg>

      {/* Tooltip texte */}
      {activeIndex !== null && points[activeIndex] && (
        <div className="mt-2 text-center text-sm text-base-content/70">
          <span className="font-semibold text-base-content">{points[activeIndex].label}</span>
          {' — '}
          <span className="text-primary font-medium">{fmt(points[activeIndex].tonnage)} kg</span>
          {' · '}
          <span className="text-secondary font-medium">{fmt(points[activeIndex].intensity)} kg/rep</span>
          {points[activeIndex].reps != null && (
            <span className="text-base-content/50"> ({fmt(points[activeIndex].reps)} reps)</span>
          )}
        </div>
      )}

      {/* Moyennes */}
      {averages && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-base-200 rounded-xl p-3 text-center border border-base-content/5">
            <div className="text-xs font-semibold text-base-content/70 mb-1">Tonnage / séance (moy.)</div>
            <div className="text-xl font-bold text-primary">
              {fmt(averages.tonnagePerSession)} kg
            </div>
          </div>
          <div className="bg-base-200 rounded-xl p-3 text-center border border-base-content/5">
            <div className="text-xs font-semibold text-base-content/70 mb-1">Répétitions / séance (moy.)</div>
            <div className="text-xl font-bold text-primary">
              {fmt(averages.repsPerSession)}
            </div>
          </div>
          <div className="bg-base-200 rounded-xl p-3 text-center border border-base-content/5">
            <div className="text-xs font-semibold text-base-content/70 mb-1">Intensité / séance (moy.)</div>
            <div className="text-xl font-bold text-secondary">
              {fmt(averages.intensityPerSession)} kg/rep
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
