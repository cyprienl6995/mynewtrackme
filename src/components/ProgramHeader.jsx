import { BookOpen } from 'lucide-react'

/**
 * En-tête hero de la page Programmes.
 *
 * @param {Object} props
 * @param {string} [props.title] - Titre affiché (défaut 'Mes programmes')
 * @param {string} [props.subtitle] - Sous-titre
 */
export default function ProgramHeader({ title = 'Mes programmes', subtitle }) {
  return (
    <div className="bg-primary text-primary-content rounded-2xl p-8 mb-8 shadow-lg">
      <div className="max-w-2xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 bg-primary-content/10 rounded-full px-4 py-2 mb-4">
          <BookOpen className="w-4 h-4" />
          <span className="text-sm font-medium">Programmes</span>
        </div>
        <h1 className="text-3xl font-bold mb-3">{title}</h1>
        {subtitle && <p className="text-lg opacity-90">{subtitle}</p>}
      </div>
    </div>
  )
}
