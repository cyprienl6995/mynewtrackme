/**
 * Squelettes de chargement.
 * Ils reprennent la silhouette de chaque ecran pour que la page
 * paraisse deja structuree pendant l'attente des donnees.
 */

function Block({ className = '' }) {
  return <div className={`animate-pulse rounded-md bg-base-300/70 ${className}`} />
}

function ScreenReaderStatus({ label }) {
  return (
    <span className="sr-only" role="status" aria-live="polite">
      {label}
    </span>
  )
}

export function AppSkeleton() {
  return (
    <div className="min-h-screen bg-base-200" aria-busy="true">
      <ScreenReaderStatus label="Chargement de l'application" />
      <div className="border-b border-base-content/10 bg-base-100">
        <div className="container mx-auto flex items-center justify-between px-4 py-3">
          <Block className="h-7 w-32" />
          <div className="flex gap-3">
            <Block className="h-9 w-24" />
            <Block className="h-9 w-24" />
            <Block className="h-9 w-9 rounded-full" />
          </div>
        </div>
      </div>
      <div className="container mx-auto space-y-6 px-4 py-8">
        <Block className="h-40 w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Block key={i} className="h-24" />
          ))}
        </div>
        <Block className="h-64 w-full rounded-2xl" />
      </div>
    </div>
  )
}

export function HomeSkeleton() {
  return (
    <div className="container mx-auto space-y-10 px-4 py-8" aria-busy="true">
      <ScreenReaderStatus label="Chargement du tableau de bord" />
      <section>
        <Block className="mb-4 h-6 w-48" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Block className="h-44 rounded-2xl" />
          <Block className="h-44 rounded-2xl" />
        </div>
      </section>

      <section>
        <Block className="mb-4 h-6 w-40" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="card border border-base-content/10 bg-base-100 p-4 text-center shadow-sm"
            >
              <Block className="mx-auto mb-2 h-8 w-16" />
              <Block className="mx-auto h-3 w-20" />
            </div>
          ))}
        </div>
      </section>

      <section className="card border border-base-content/10 bg-base-100 shadow-sm">
        <div className="card-body p-4">
          <Block className="mb-4 h-6 w-52" />
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Block key={i} className="h-9 w-full" />
            ))}
          </div>
        </div>
      </section>

      <section className="card border border-base-content/10 bg-base-100 shadow-sm">
        <div className="card-body p-4">
          <Block className="mb-4 h-6 w-56" />
          <Block className="h-56 w-full rounded-xl" />
        </div>
      </section>
    </div>
  )
}

export function ExerciseGridSkeleton() {
  return (
    <div aria-busy="true">
      <ScreenReaderStatus label="Chargement des exercices" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="card border border-base-content/10 bg-base-100 p-5 shadow-sm"
          >
            <Block className="mb-3 h-5 w-3/4" />
            <Block className="mb-4 h-3 w-1/2" />
            <div className="flex gap-2">
              <Block className="h-6 w-16 rounded-full" />
              <Block className="h-6 w-16 rounded-full" />
            </div>
            <Block className="mt-6 h-3 w-full" />
            <Block className="mt-2 h-3 w-2/3" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function ProgramSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <ScreenReaderStatus label="Chargement du programme" />
      <div className="flex items-center justify-between gap-4">
        <Block className="h-10 w-10 rounded-full" />
        <div className="flex-1 text-center">
          <Block className="mx-auto mb-2 h-8 w-64" />
          <Block className="mx-auto h-3 w-40" />
        </div>
        <Block className="h-10 w-10 rounded-full" />
      </div>

      <div className="flex justify-center gap-2">
        <Block className="h-8 w-28" />
        <Block className="h-8 w-28" />
        <Block className="h-8 w-28" />
      </div>

      <div className="card border border-base-content/10 bg-base-100 shadow-sm">
        <div className="card-body p-4">
          <div className="mb-4 flex items-center justify-between">
            <Block className="h-6 w-52" />
            <Block className="h-8 w-24" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Block key={i} className="h-12 w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function EntryRowsSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3" aria-busy="true">
      <ScreenReaderStatus label="Chargement des entrees" />
      {Array.from({ length: rows }).map((_, i) => (
        <Block key={i} className="h-12 w-full" />
      ))}
    </div>
  )
}

export function SessionSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8" aria-busy="true">
      <ScreenReaderStatus label="Chargement de la seance" />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Block className="h-8 w-20" />
          <Block className="h-8 w-56" />
        </div>
        <div className="flex gap-2">
          <Block className="h-8 w-40" />
          <Block className="h-8 w-36" />
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card border border-base-content/10 bg-base-100 p-4">
            <Block className="mb-2 h-6 w-16" />
            <Block className="h-3 w-20" />
          </div>
        ))}
      </div>

      <div className="card border border-base-content/10 bg-base-100 shadow-sm">
        <div className="card-body p-4">
          <div className="mb-4 flex items-center justify-between">
            <Block className="h-6 w-56" />
            <Block className="h-8 w-24" />
          </div>
          <div className="space-y-6">
            {Array.from({ length: 2 }).map((_, group) => (
              <div key={group}>
                <Block className="mb-3 h-4 w-32" />
                <div className="space-y-2">
                  {Array.from({ length: 3 }).map((_, row) => (
                    <Block key={row} className="h-14 w-full" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function LoginSkeleton() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-base-content/5 px-4"
      aria-busy="true"
    >
      <ScreenReaderStatus label="Verification de la session" />
      <div className="w-full max-w-md rounded-2xl border border-base-content/10 bg-base-100 p-8 shadow-sm">
        <Block className="mx-auto mb-3 h-8 w-40" />
        <Block className="mx-auto mb-8 h-3 w-64" />
        <Block className="mb-2 h-4 w-16" />
        <Block className="mb-5 h-12 w-full" />
        <Block className="mb-2 h-4 w-24" />
        <Block className="mb-6 h-12 w-full" />
        <Block className="h-12 w-full" />
      </div>
    </div>
  )
}

export function SessionsSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <ScreenReaderStatus label="Chargement des seances" />
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="card border border-base-content/10 bg-base-100 shadow-sm"
        >
          <div className="card-body flex flex-row items-center justify-between p-4">
            <div className="w-full">
              <Block className="mb-2 h-5 w-48" />
              <Block className="h-3 w-24" />
            </div>
            <Block className="h-5 w-5 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function HistorySkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2" aria-busy="true">
      <ScreenReaderStatus label="Chargement de l'historique" />
      {Array.from({ length: 2 }).map((_, column) => (
        <div
          key={column}
          className="card border border-base-content/10 bg-base-100 shadow-sm"
        >
          <div className="card-body p-4">
            <Block className="mb-4 h-6 w-40" />
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, row) => (
                <Block key={row} className="h-9 w-full" />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
