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

  const stats: {
    label: string;
    value: number;
    icon: typeof LayoutGrid;
    iconBg: string;
    iconColor: string;
    verdict: "ALL" | Verdict;
  }[] = [
    { label: "Total Audited", value: organizations.length, icon: LayoutGrid, iconBg: "#e6ebe3", iconColor: "#1e3b2f", verdict: "ALL" },
    { label: "Verified", value: verified, icon: TrendingUp, iconBg: "#e6ebe3", iconColor: "#1e3b2f", verdict: "VERIFIED" },
    { label: "Caution", value: caution, icon: AlertTriangle, iconBg: "#f1ead6", iconColor: "#8a6d3b", verdict: "CAUTION" },
    { label: "Flagged", value: flagged, icon: ShieldOff, iconBg: "#f3e3dc", iconColor: "#8c3a2b", verdict: "FLAGGED" },
  ];

  return (
    <div className="app-shell">
      <Sidebar userName={userName} />

      <div className="content-area">
        {/* Top bar (Harsh) + Methodology link (mine) */}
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
            <div className="flex items-center gap-3">
              <Link
                href="/methodology"
                className="hidden text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:underline sm:inline"
              >
                Methodology
              </Link>
              <Link
                href="/organizations/new"
                className="btn-primary text-[13px]"
              >
                <Plus className="h-4 w-4" strokeWidth={2} />
                New Audit
              </Link>
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="page-content">
          {dbError ? (
            <div className="mb-6 rounded-lg border border-[var(--negative-border)] bg-[var(--negative-bg)] px-4 py-4 text-[13px] text-[var(--negative)]">
              <p className="font-semibold">Registry unavailable — please try again</p>
              <p className="mt-1">
                We couldn&apos;t load the audit ledger just now. Your data is
                safe — this is usually temporary.
              </p>
              <Link href="/" className="btn-primary mt-3 inline-flex text-[13px]">
                Retry
              </Link>
            </div>
          ) : (
            <>
              {/* Stat cards (Harsh's icons) — each one filters the
                  registry by its verdict (mine), with an active state. */}
              <div className="mb-3 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {stats.map(({ label, value, icon: Icon, iconBg, iconColor, verdict }) => {
                  const href = verdict === "ALL" ? "/" : `/?verdict=${verdict}`;
                  const isActive = activeVerdict === verdict;
                  return (
                    <Link
                      key={label}
                      href={href}
                      aria-current={isActive ? "true" : undefined}
                      className={`stat-card transition-shadow hover:shadow-[3px_3px_0_var(--ink-primary)] ${
                        isActive ? "shadow-[3px_3px_0_var(--accent)] outline outline-2 outline-[var(--accent)]" : ""
                      }`}
                    >
                      <div className="stat-icon" style={{ background: iconBg }}>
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
              <div className="card overflow-hidden">
                <div className="border-b border-[var(--hairline)] px-6 py-4">
                  <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
                    Organizations
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
                    Click a row to view full verification dossier
                  </p>
                </div>
                <RegistryClient organizations={organizations} initialVerdict={activeVerdict} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
