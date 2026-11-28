import Link from "next/link";
import { cookies } from "next/headers";
import { listOrganizations } from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import type { OrganizationRecord } from "@/lib/types";
import { RegistryClient } from "@/components/RegistryClient";
import { Shield } from "lucide-react";
import { LogoutButton } from "@/components/LogoutButton";

export const dynamic = "force-dynamic";

export default async function RegistryPage() {
  let organizations: OrganizationRecord[] = [];
  let dbError: string | null = null;
  let userName = "Admin";

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (token) {
      const payload = await verifyToken(token);
      userName = payload.name;
    }
  } catch { /* middleware already guarded */ }

  try {
    organizations = await listOrganizations();
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Database error";
  }

  const stats = {
    total: organizations.length,
    verified: organizations.filter((o) => o.verdict === "VERIFIED").length,
    caution: organizations.filter((o) => o.verdict === "CAUTION").length,
    flagged: organizations.filter((o) => o.verdict === "FLAGGED").length,
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-card)]">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-[6px] border-[1.5px] border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#fdfbf7]">
              <Shield className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <span className="font-display text-[18px] font-extrabold tracking-tight">
              Vouchline
            </span>
            <span className="hidden items-center gap-1.5 rounded border border-[var(--hairline)] bg-[var(--bg-page)] px-2 py-0.5 text-[12px] text-[var(--ink-secondary)] sm:inline-flex">
              <span className={`h-1.5 w-1.5 rounded-full ${dbError ? "bg-[#dc2626]" : "bg-[#15803d]"}`} />
              <span className="font-mono-tabular">{dbError ? "db offline" : "PostgreSQL"}</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/organizations/new"
              className="nb-button-primary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium"
            >
              <span className="text-[16px] leading-none">+</span>
              <span>Evaluate</span>
            </Link>
            <LogoutButton name={userName} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 py-10">
        {/* Page heading */}
        <div className="mb-8 border-b border-[var(--hairline)] pb-8">
          <p className="font-mono-tabular mb-2 text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
            Verification Registry
          </p>
          <h1 className="font-display text-[40px] font-extrabold leading-none tracking-[-0.025em]">
            Internship audit ledger
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[var(--ink-secondary)]">
            Organizations evaluated against corporate registration records,
            live website signals, role descriptions, and complaint patterns.
          </p>
        </div>

        {dbError && (
          <div className="mb-6 rounded-lg border border-[#dc2626] bg-[#fef2f2] px-4 py-3 text-[13px]">
            <span className="font-semibold text-[#dc2626]">PostgreSQL unavailable — </span>
            <span className="text-[#7f1d1d]">set <code className="font-mono-tabular">DATABASE_URL</code> in <code className="font-mono-tabular">.env</code></span>
          </div>
        )}

        {/* Stat row */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Total audited", value: stats.total, color: "text-[var(--ink-primary)]", border: "border-[var(--ink-primary)]" },
            { label: "Verified", value: stats.verified, color: "text-[#15803d]", border: "border-[#15803d]" },
            { label: "Caution", value: stats.caution, color: "text-[#b45309]", border: "border-[#b45309]" },
            { label: "Flagged", value: stats.flagged, color: "text-[#dc2626]", border: "border-[#dc2626]" },
          ].map(({ label, value, color, border }) => (
            <div
              key={label}
              className={`rounded-xl border-[1.5px] ${border} bg-[var(--bg-card)] p-5 shadow-[2px_2px_0_var(--ink-primary)]`}
            >
              <p className="text-[12px] text-[var(--ink-muted)]">{label}</p>
              <p className={`font-mono-tabular mt-2 text-[44px] font-semibold leading-none ${color}`}>
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Registry table */}
        <RegistryClient organizations={organizations} />
      </main>
    </div>
  );
}
