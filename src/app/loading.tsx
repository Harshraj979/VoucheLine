import { Shield } from "lucide-react";

function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 border-b border-[var(--hairline)] px-5 py-4">
      <div className="nb-shimmer h-4 w-40 rounded" />
      <div className="nb-shimmer hidden h-4 w-48 rounded sm:block" />
      <div className="nb-shimmer ml-auto h-6 w-16 rounded" />
    </div>
  );
}

export default function Loading() {
  return (
    <div className="min-h-screen bg-[var(--bg-page)]" aria-busy="true" aria-label="Loading registry">
      <header className="sticky top-0 z-30 border-b border-[var(--hairline)] bg-[var(--bg-card)]">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--ink-primary)] text-[var(--bg-card)]">
              <Shield className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <span className="font-display text-[18px] font-semibold">
              Vouchline
            </span>
          </div>
          <div className="nb-shimmer h-8 w-24 rounded-md" />
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 py-10">
        <div className="nb-shimmer mb-3 h-3 w-40 rounded" />
        <div className="nb-shimmer mb-8 h-10 w-96 max-w-full rounded" />
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="py-2">
              <div className="nb-shimmer h-3 w-20 rounded" />
              <div className="nb-shimmer mt-3 h-11 w-16 rounded" />
            </div>
          ))}
        </div>
        <div className="nb-card overflow-hidden">
          <div className="border-b border-[var(--hairline)] bg-[var(--bg-raised)] px-5 py-4">
            <div className="nb-shimmer h-8 w-64 max-w-full rounded-md" />
          </div>
          {[0, 1, 2, 3, 4].map((i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      </main>
    </div>
  );
}
