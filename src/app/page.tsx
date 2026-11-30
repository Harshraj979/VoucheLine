import Link from "next/link";
import { cookies } from "next/headers";
import { Plus, LayoutGrid, TrendingUp, AlertTriangle, ShieldOff } from "lucide-react";
import { listOrganizations } from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import type { OrganizationRecord, Verdict } from "@/lib/types";
import { RegistryClient } from "@/components/RegistryClient";
import { Sidebar } from "@/components/Sidebar";

export const dynamic = "force-dynamic";

const VERDICT_VALUES: Verdict[] = ["VERIFIED", "CAUTION", "FLAGGED"];

export default async function RegistryPage({
  searchParams,
}: {
  searchParams?: Promise<{ verdict?: string }>;
}) {
  const params = searchParams ? await searchParams : {};
  const activeVerdict: "ALL" | Verdict =
    params.verdict && VERDICT_VALUES.includes(params.verdict as Verdict)
      ? (params.verdict as Verdict)
      : "ALL";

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
  } catch {
    // Middleware handles session validation
  }

  try {
    organizations = await listOrganizations();
  } catch {
    // Never leak deployment internals (connection strings, env names)
    // to end users — the generic message below is all they see.
    dbError = "unavailable";
  }

  const verified = organizations.filter((o) => o.verdict === "VERIFIED").length;
  const caution = organizations.filter((o) => o.verdict === "CAUTION").length;
  const flagged = organizations.filter((o) => o.verdict === "FLAGGED").length;

  const stats = [
    {
      label: "Total Audited",
      value: organizations.length,
      icon: LayoutGrid,
      iconBg: "#f0fdf4",
      iconColor: "#059669",
      delta: null,
    },
    {
      label: "Verified",
      value: verified,
      icon: TrendingUp,
      iconBg: "#ecfdf5",
      iconColor: "#059669",
      delta: null,
    },
    {
      label: "Caution",
      value: caution,
      icon: AlertTriangle,
      iconBg: "#fffbeb",
      iconColor: "#d97706",
      delta: null,
    },
    {
      label: "Flagged",
      value: flagged,
      icon: ShieldOff,
      iconBg: "#fef2f2",
      iconColor: "#dc2626",
      delta: null,
    },
  ];

  const statItems: {
    label: string;
    value: number;
    verdict: "ALL" | Verdict;
    color: string;
  }[] = [
    { label: "Total audited", value: stats.total, verdict: "ALL", color: "text-[var(--ink-primary)]" },
    { label: "Verified", value: stats.verified, verdict: "VERIFIED", color: "text-[#15803d]" },
    { label: "Caution", value: stats.caution, verdict: "CAUTION", color: "text-[#b45309]" },
    { label: "Flagged", value: stats.flagged, verdict: "FLAGGED", color: "text-[#dc2626]" },
  ];

  return (
<<<<<<< HEAD
    <div className="app-shell">
      <Sidebar userName={userName} />

      <div className="content-area">
        {/* Top bar */}
        <header className="top-bar">
          <div className="flex flex-1 items-center justify-between">
            <div>
              <h1 className="text-[15px] font-semibold text-[var(--ink-primary)]">
                Internship Registry
              </h1>
              <p className="text-[12px] text-[var(--ink-muted)]">
                Organization verification dashboard
              </p>
            </div>
            <Link
              href="/organizations/new"
              className="btn-primary text-[13px]"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              New Audit
            </Link>
          </div>
        </header>

        {/* Page content */}
        <div className="page-content">
          {dbError && (
            <div className="mb-6 rounded-lg border border-[var(--negative-border)] bg-[var(--negative-bg)] px-4 py-3 text-[13px] text-[var(--negative)]">
              PostgreSQL unavailable — check{" "}
              <code className="font-mono">DATABASE_URL</code> ({dbError})
            </div>
          )}

          {/* Stat cards */}
          <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map(({ label, value, icon: Icon, iconBg, iconColor }) => (
              <div key={label} className="stat-card">
                <div
                  className="stat-icon"
                  style={{ background: iconBg }}
                >
                  <Icon className="h-5 w-5" style={{ color: iconColor }} strokeWidth={1.75} />
                </div>
                <div>
                  <p className="text-[12px] font-medium text-[var(--ink-muted)]">
                    {label}
                  </p>
                  <p className="font-mono mt-0.5 text-[26px] font-semibold leading-none text-[var(--ink-primary)]">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Registry table */}
          <div className="card overflow-hidden">
            <div className="border-b border-[var(--hairline)] px-6 py-4">
              <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
                Organizations
              </h2>
              <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
                Click a row to view full verification dossier
              </p>
            </div>
            <RegistryClient organizations={organizations} />
          </div>
        </div>
      </div>
=======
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
          <nav className="flex items-center gap-3" aria-label="Primary">
            <Link
              href="/methodology"
              className="hidden text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:underline sm:inline"
            >
              Methodology
            </Link>
            <Link
              href="/organizations/new"
              className="nb-button-primary inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium"
            >
              <span className="text-[16px] leading-none" aria-hidden="true">+</span>
              <span>Evaluate</span>
            </Link>
            <LogoutButton name={userName} />
          </nav>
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

        {dbError ? (
          <div className="mb-6 rounded-lg border border-[#dc2626] bg-[#fef2f2] px-4 py-4 text-[13px]">
            <p className="font-semibold text-[#dc2626]">
              Registry unavailable — please try again
            </p>
            <p className="mt-1 text-[#7f1d1d]">
              We couldn&apos;t load the audit ledger just now. Your data is
              safe — this is usually temporary.
            </p>
            <Link
              href="/"
              className="nb-button-primary mt-3 inline-flex px-4 py-2 text-[13px] font-medium"
            >
              Retry
            </Link>
          </div>
        ) : (
          <>
            {/* Stat strip — one continuous bordered strip; each stat
                filters the registry by its verdict. */}
            <div
              className="mb-3 grid grid-cols-2 overflow-hidden rounded-xl border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-card)] shadow-[2px_2px_0_var(--ink-primary)] lg:grid-cols-4"
              role="group"
              aria-label="Registry totals — select one to filter"
            >
              {statItems.map(({ label, value, verdict, color }) => {
                const href =
                  verdict === "ALL" ? "/" : `/?verdict=${verdict}`;
                const isActive = activeVerdict === verdict;
                return (
                  <Link
                    key={label}
                    href={href}
                    aria-current={isActive ? "true" : undefined}
                    className={`block border-[var(--hairline)] p-5 transition-colors hover:bg-[var(--bg-raised)] ${
                      isActive ? "bg-[var(--bg-raised)]" : ""
                    } [&:nth-child(odd)]:border-r lg:[&:nth-child(-n+3)]:border-r ${
                      isActive
                        ? "underline decoration-[var(--accent)] decoration-2 underline-offset-8"
                        : ""
                    }`}
                  >
                    <p className="text-[12px] text-[var(--ink-muted)]">{label}</p>
                    <p className={`font-mono-tabular mt-2 text-[44px] font-semibold leading-none ${color}`}>
                      {value}
                    </p>
                  </Link>
                );
              })}
            </div>
            <p className="font-mono-tabular mb-8 text-[12px] text-[var(--ink-muted)]">
              Score bands — 75+ Verified · 45–74 Caution · below 45 Flagged ·{" "}
              <Link href="/methodology" className="text-[var(--accent)] hover:underline">
                How scoring works
              </Link>
            </p>

            {/* Registry table */}
            <RegistryClient
              organizations={organizations}
              initialVerdict={activeVerdict}
            />
          </>
        )}
      </main>
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
    </div>
  );
}
