import Link from "next/link";
import { Shield } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--bg-page)]">
      {/* Registry header chrome (my side) */}
      <header className="sticky top-0 z-30 border-b-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-card)]">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-[6px] border-[1.5px] border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#fdfbf7]">
              <Shield className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <span className="font-display text-[18px] font-extrabold tracking-tight">
              Vouchline
            </span>
          </div>
          <Link
            href="/"
            className="nb-button-primary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium"
          >
            Registry
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1400px] justify-center px-6 py-16">
        <div className="text-center">
          {/* Harsh's dark shield mark */}
          <div
            className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl"
            style={{ background: "#0f172a" }}
          >
            <Shield className="h-6 w-6 text-white" strokeWidth={2} />
          </div>
          <p className="font-mono-tabular text-[12px] uppercase tracking-widest text-[var(--ink-muted)]">404</p>
          <h1 className="font-display mt-2 text-[32px] font-extrabold">Page not found</h1>
          <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-[var(--ink-secondary)]">
            The organization or page you&apos;re looking for doesn&apos;t
            exist, or the dossier was deleted. Check the address, or start a
            new evaluation.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/" className="nb-button-primary px-5 py-2.5 text-[14px] font-medium">
              Back to registry
            </Link>
            <Link href="/organizations/new" className="nb-button-secondary px-5 py-2.5 text-[14px] font-medium">
              Evaluate an organization
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
