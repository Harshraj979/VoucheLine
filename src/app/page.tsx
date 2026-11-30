import Link from "next/link";
import { cookies } from "next/headers";
import { Plus, LayoutGrid, TrendingUp, AlertTriangle, ShieldOff } from "lucide-react";
import { listOrganizations } from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import type { OrganizationRecord } from "@/lib/types";
import { RegistryClient } from "@/components/RegistryClient";
import { Sidebar } from "@/components/Sidebar";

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
  } catch {
    // Middleware handles session validation
  }

  try {
    organizations = await listOrganizations();
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Database error";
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

  return (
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
    </div>
  );
}
