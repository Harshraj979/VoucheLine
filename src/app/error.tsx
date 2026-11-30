"use client";

import Link from "next/link";
import { Shield } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[var(--bg-page)]">
      <header className="sticky top-0 z-30 border-b-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-card)]">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-[6px] border-[1.5px] border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#f5f0e6]">
              <Shield className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <span className="font-display text-[18px] font-extrabold tracking-tight">
              Vouchline
            </span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-raised)] px-3 py-1.5 text-[13px] font-medium hover:bg-[#e9e4d3]"
          >
            Registry
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1400px] justify-center px-6 py-16">
        <div className="nb-card w-full max-w-md p-8 text-center shadow-[3px_3px_0_var(--ink-primary)]">
          <p className="font-mono-tabular text-[12px] uppercase tracking-widest text-[var(--ink-muted)]">
            Something went wrong
          </p>
          <h1 className="font-display mt-2 text-[24px] font-bold">
            This page couldn&apos;t load
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
            An unexpected error stopped this page from loading. It&apos;s
            usually temporary — try again, or head back to the registry.
          </p>
          {error?.digest && (
            <p className="font-mono-tabular mt-3 text-[11px] text-[var(--ink-muted)]">
              Error ref: {error.digest}
            </p>
          )}
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="nb-button-primary px-4 py-2 text-[13px] font-medium"
            >
              Try again
            </button>
            <Link
              href="/"
              className="nb-button-secondary px-4 py-2 text-[13px] font-medium"
            >
              Back to registry
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
