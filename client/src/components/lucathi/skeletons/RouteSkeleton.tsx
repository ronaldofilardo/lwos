export function RouteSkeleton() {
  return (
    <div
      className="mx-auto min-h-screen w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8"
      role="status"
      aria-label="Carregando página"
    >
      <div className="h-9 w-64 rounded-lg bg-lucathi-mist motion-safe:animate-pulse" />
      <div className="h-4 w-96 max-w-full rounded bg-lucathi-mist motion-safe:animate-pulse" />
      <div className="grid gap-4 md:grid-cols-4">
        {[0, 1, 2, 3].map(idx => (
          <div
            key={idx}
            className="h-28 rounded-2xl border border-lucathi-line bg-card p-6 motion-safe:animate-pulse"
          />
        ))}
      </div>
      <div className="h-64 rounded-2xl border border-lucathi-line bg-card motion-safe:animate-pulse" />
      <span className="sr-only">Carregando...</span>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <section className="space-y-8" role="status" aria-label="Carregando dashboard">
      <div className="grid gap-4 md:grid-cols-4">
        {[0, 1, 2, 3].map(idx => (
          <div
            key={idx}
            className="h-[104px] rounded-2xl border border-lucathi-line bg-card p-6 motion-safe:animate-pulse"
          >
            <div className="flex items-center gap-3">
              <div className="size-6 rounded bg-lucathi-mist" />
              <div className="space-y-2">
                <div className="h-3 w-20 rounded bg-lucathi-mist" />
                <div className="h-7 w-14 rounded bg-lucathi-mist" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        {[0, 1].map(idx => (
          <div
            key={idx}
            className="h-80 rounded-2xl border border-lucathi-line bg-card p-6 motion-safe:animate-pulse"
          >
            <div className="h-7 w-40 rounded bg-lucathi-mist" />
            <div className="mt-4 space-y-3">
              {[0, 1, 2].map(row => (
                <div key={row} className="h-16 rounded-xl border border-lucathi-line bg-lucathi-mist/50" />
              ))}
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Carregando dashboard...</span>
    </section>
  );
}

export function WorkspaceSkeleton() {
  return (
    <section className="space-y-6" role="status" aria-label="Carregando caso familiar">
      <div className="h-9 w-44 rounded-lg bg-lucathi-mist motion-safe:animate-pulse" />
      <div className="h-32 rounded-2xl border border-lucathi-line bg-card p-6 motion-safe:animate-pulse" />
      <div className="h-11 w-full rounded-xl border border-lucathi-line/60 bg-lucathi-mist/80 motion-safe:animate-pulse" />
      <TabSkeleton />
      <span className="sr-only">Carregando caso familiar...</span>
    </section>
  );
}

export function TabSkeleton() {
  return (
    <div
      className="h-72 rounded-2xl border border-lucathi-line/80 bg-card p-5 shadow-sm motion-safe:animate-pulse"
      role="status"
      aria-label="Carregando aba"
    >
      <div className="h-6 w-48 rounded bg-lucathi-mist" />
      <div className="mt-4 space-y-3">
        <div className="h-12 rounded-xl bg-lucathi-mist/70" />
        <div className="h-12 rounded-xl bg-lucathi-mist/70" />
        <div className="h-12 rounded-xl bg-lucathi-mist/70" />
      </div>
      <span className="sr-only">Carregando conteúdo...</span>
    </div>
  );
}
