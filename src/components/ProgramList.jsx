import {
  Archive,
  ArchiveRestore,
  Edit,
  BookOpen,
  Calendar,
} from 'lucide-react'

/**
 * Affiche la liste des programmes avec statut d'archivage
 */
export default function ProgramList({ programs, onEdit, onArchive, onUnarchive, onSelect, activeProgramId }) {
  if (!programs || programs.length === 0) {
    return (
      <div className="card bg-base-100 text-center py-16 shadow-sm border border-base-content/10">
        <div className="card-body">
          <BookOpen className="mx-auto mb-4 text-primary/30" size={80} />
          <h3 className="text-xl font-semibold mb-2">Aucun programme trouvé</h3>
          <p className="text-neutral-content/70 mb-6">Commencez par créer votre premier programme.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {programs.map((program) => (
        <div
          key={program.id}
          className={`card bg-base-100 shadow-sm border transition-all cursor-pointer ${
            program.id === activeProgramId
              ? 'border-primary shadow-md'
              : 'border-base-content/10 hover:shadow-md hover:border-primary/30'
          }`}
          onClick={() => {
            if (onSelect) {
              onSelect(program)
            }
          }}
        >
          <div className="card-body p-4">
            <div className="flex justify-between items-start gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-lg truncate">{program.name}</h3>
                  {program.archive && (
                    <span className="badge badge-warning badge-sm">
                      <Archive className="w-3 h-3 mr-1" />
                      Archivé
                    </span>
                  )}
                </div>
                {program.description && (
                  <p className="text-sm text-base-content/70 line-clamp-2 mb-2">
                    {program.description}
                  </p>
                )}
                <div className="flex items-center gap-4 text-xs text-base-content/60">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(program.created_at).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                {program.archive ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-xs"
                    onClick={() => onUnarchive(program)}
                    title="Désarchiver"
                  >
                    <ArchiveRestore className="w-4 h-4 text-success" />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-ghost btn-xs"
                    onClick={() => onArchive(program)}
                    title="Archiver"
                  >
                    <Archive className="w-4 h-4 text-warning" />
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary btn-sm gap-1"
                  onClick={() => onEdit(program)}
                  title="Modifier"
                >
                  <Edit className="w-4 h-4" />
                  Modifier
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
