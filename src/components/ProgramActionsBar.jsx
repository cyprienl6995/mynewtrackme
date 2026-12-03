import { Edit, Archive, ArchiveRestore, Play, Plus } from 'lucide-react'

/**
 * Barre d'actions du programme (responsive).
 * - Mobile : grille 2 colonnes, action principale ("Lancer une séance") sur
 *   toute la largeur.
 * - Desktop : rangée centrée.
 */
export default function ProgramActionsBar({
  isArchived,
  onLaunch,
  onEdit,
  onArchive,
  onUnarchive,
  onCreate,
}) {
  return (
    <div className="rounded-2xl bg-base-200/50 border border-base-content/5 p-3">
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-center">
        {!isArchived && (
          <button
            type="button"
            className="btn btn-secondary btn-sm gap-1.5 col-span-2 sm:col-span-1 w-full sm:w-auto whitespace-nowrap"
            onClick={onLaunch}
          >
            <Play className="w-4 h-4" />
            Lancer une séance
          </button>
        )}
        <button
          type="button"
          className="btn btn-ghost btn-sm gap-1.5 w-full sm:w-auto whitespace-nowrap"
          onClick={onEdit}
        >
          <Edit className="w-4 h-4" />
          Modifier
        </button>
        {isArchived ? (
          <button
            type="button"
            className="btn btn-ghost btn-sm gap-1.5 w-full sm:w-auto whitespace-nowrap"
            onClick={onUnarchive}
          >
            <ArchiveRestore className="w-4 h-4 text-success" />
            Désarchiver
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-ghost btn-sm gap-1.5 w-full sm:w-auto whitespace-nowrap"
            onClick={onArchive}
          >
            <Archive className="w-4 h-4 text-warning" />
            Archiver
          </button>
        )}
        <button
          type="button"
          className="btn btn-primary btn-sm gap-1.5 col-span-2 sm:col-span-1 w-full sm:w-auto whitespace-nowrap"
          onClick={onCreate}
        >
          <Plus className="w-4 h-4" />
          Nouveau programme
        </button>
      </div>
    </div>
  )
}
