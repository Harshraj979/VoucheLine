"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import type { OrganizationRecord, Verdict } from "@/lib/types";
import { VerdictStamp } from "./VerdictStamp";

const VERDICT_FILTERS = ["ALL", "VERIFIED", "CAUTION", "FLAGGED"] as const;
type SortKey = "score" | "newest" | "name" | "cases";

const MONO_FONT = "var(--font-ibm-plex-mono), ui-monospace, monospace";

/* Verdict colours from the brief — muted, data only. */
const VERDICT_ACTIVE: Record<Verdict, { bg: string; border: string; text: string }> = {
  VERIFIED: { bg: "#e3efe7", border: "#bfd8c6", text: "#1f7a4d" },
  CAUTION: { bg: "#f3ead3", border: "#e0d2a8", text: "#9a6a00" },
  FLAGGED: { bg: "#f6e3df", border: "#e5b8b0", text: "#c22e1f" },
};

function OrgAvatar({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="org-avatar" aria-hidden="true">
      {initials}
    </div>
  );
}

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "score", label: "Score ↓" },
  { value: "newest", label: "Newest" },
  { value: "name", label: "Name A–Z" },
  { value: "cases", label: "Most cases" },
];

const PAGE_SIZE = 20;

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function RegistryClient({
  organizations: initial,
  initialVerdict = "ALL",
}: {
  organizations: OrganizationRecord[];
  initialVerdict?: "ALL" | Verdict;
}) {
  const router = useRouter();
  const [organizations, setOrganizations] = useState(initial);
  const [query, setQuery] = useState("");
  const [verdict, setVerdict] = useState<"ALL" | Verdict>(initialVerdict);
  const [sort, setSort] = useState<SortKey>("score");
  const [page, setPage] = useState(1);

  // Sync when the server prop changes (e.g. after a complaint re-scores
  // an org on the detail page and the user navigates back).
  useEffect(() => {
    setOrganizations(initial);
  }, [initial]);

  useEffect(() => {
    setVerdict(initialVerdict);
  }, [initialVerdict]);

  // Reset to the first page whenever the filter changes.
  useEffect(() => {
    setPage(1);
  }, [query, verdict, sort]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = organizations.filter((o) => {
      if (verdict !== "ALL" && o.verdict !== verdict) return false;
      if (!q) return true;
      return (
        o.name.toLowerCase().includes(q) ||
        o.domain.toLowerCase().includes(q) ||
        (o.registrationNumber ?? "").toLowerCase().includes(q) ||
        o.internshipTitle.toLowerCase().includes(q)
      );
    });
    const sorted = [...rows];
    switch (sort) {
      case "score":
        sorted.sort((a, b) => b.overallScore - a.overallScore || b.id - a.id);
        break;
      case "newest":
        sorted.sort(
          (a, b) =>
            new Date(b.evaluatedAt).getTime() - new Date(a.evaluatedAt).getTime()
        );
        break;
      case "name":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "cases":
        sorted.sort((a, b) => b.complaintCount - a.complaintCount || b.id - a.id);
        break;
    }
    return sorted;
  }, [organizations, query, verdict, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  function applyVerdict(next: "ALL" | Verdict) {
    setVerdict(next);
    // Keep the URL in sync so the stat strip on the registry page and
    // the filter agree, and a filtered view is shareable / refresh-safe.
    router.replace(next === "ALL" ? "/" : `/?verdict=${next}`, { scroll: false });
  }

  const isEmptyRegistry = organizations.length === 0;

  const thStyle: React.CSSProperties = {
    fontFamily: MONO_FONT,
    fontSize: 11,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  };

  return (
    <div>
      {/* Toolbar — minimal: search + sort + verdict filter, hairline only. */}
      <div className="flex flex-col gap-3 border-b border-[var(--hairline)] pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="relative max-w-72 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
            strokeWidth={2}
          />
          <label htmlFor="registry-search" className="sr-only">
            Search organizations
          </label>
          <input
            id="registry-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search organizations..."
            aria-label="Search organizations"
            className="input py-1.5 pl-9 text-[13px]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="registry-sort" className="sr-only">
            Sort organizations
          </label>
          <select
            id="registry-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sort organizations"
            className="input w-auto py-1.5 text-[12px]"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1" role="group" aria-label="Filter by verdict">
            {VERDICT_FILTERS.map((tab) => {
              const active = verdict === tab;
              const label =
                tab === "ALL"
                  ? "All"
                  : tab.charAt(0) + tab.slice(1).toLowerCase();
              const colors = tab === "ALL" ? null : VERDICT_ACTIVE[tab];
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => applyVerdict(tab)}
                  aria-pressed={active}
                  className="rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors"
                  style={
                    active
                      ? colors
                        ? {
                            background: colors.bg,
                            border: `1px solid ${colors.border}`,
                            color: colors.text,
                          }
                        : {
                            background: "var(--ink-primary)",
                            border: "1px solid var(--ink-primary)",
                            color: "var(--bg-page)",
                          }
                      : {
                          border: "1px solid transparent",
                          color: "var(--ink-secondary)",
                        }
                  }
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Table — hairline rows only, no boxed chrome. */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--hairline)]">
              <th className="px-4 py-3 font-medium text-[var(--ink-muted)]" style={thStyle}>
                Organization
              </th>
              <th className="px-4 py-3 font-medium text-[var(--ink-muted)]" style={thStyle}>
                Role
              </th>
              <th className="px-4 py-3 font-medium text-[var(--ink-muted)]" style={thStyle}>
                Reg. number
              </th>
              <th className="px-4 py-3 font-medium text-[var(--ink-muted)]" style={thStyle}>
                Score
              </th>
              <th className="px-4 py-3 font-medium text-[var(--ink-muted)]" style={thStyle}>
                Cases
              </th>
              <th className="px-4 py-3 font-medium text-[var(--ink-muted)]" style={thStyle}>
                Verdict
              </th>
              <th className="px-4 py-3">
                <span className="sr-only">Actions</span>
              </th>
              <th className="px-4 py-3 font-medium text-[var(--ink-muted)]" style={thStyle}>
                Evaluated
              </th>
            </tr>
          </thead>
          <tbody>
            {isEmptyRegistry ? (
              <tr>
                <td colSpan={8} className="px-4 py-16 text-center">
                  <p className="text-[14px] font-medium text-[var(--ink-primary)]">
                    No dossiers yet
                  </p>
                  <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-[var(--ink-muted)]">
                    The registry is empty — run your first evaluation to
                    start building the audit ledger.
                  </p>
                  <Link
                    href="/organizations/new"
                    className="mt-4 inline-block text-[13px] font-medium text-[#2b44e7] hover:text-[#1e32b8] hover:underline"
                  >
                    Evaluate first organization →
                  </Link>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-[13px] text-[var(--ink-muted)]">
                  No organizations match the current filter
                </td>
              </tr>
            ) : (
              pageRows.map((org) => (
                <tr key={org.id} className="border-b border-[var(--hairline)]">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <OrgAvatar name={org.name} />
                      <div>
                        <div className="text-[14px] font-semibold leading-tight text-[var(--ink-primary)]">{org.name}</div>
                        <div className="mt-0.5 text-[12px] text-[var(--ink-muted)]" style={{ fontFamily: MONO_FONT }}>
                          {org.domain || "No domain"}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="max-w-[200px] px-4 py-4">
                    <div className="truncate text-[13px] text-[var(--ink-secondary)]">
                      {org.internshipTitle}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-[12px] text-[var(--ink-secondary)]" style={{ fontFamily: MONO_FONT }}>
                    {org.registrationNumber &&
                    org.registrationNumber !== "UNVERIFIED"
                      ? org.registrationNumber
                      : "—"}
                  </td>
                  <td className="px-4 py-4">
                    <div className="inline-flex flex-col items-start gap-1.5">
                      <span className="text-[18px] font-semibold leading-none text-[var(--ink-primary)]" style={{ fontFamily: MONO_FONT, fontVariantNumeric: "tabular-nums" }}>
                        {org.overallScore}
                      </span>
                      <div className="h-[3px] w-10 overflow-hidden rounded-sm bg-[var(--bg-raised)]">
                        <div
                          className="h-full"
                          style={{
                            width: `${org.overallScore}%`,
                            background:
                              org.verdict === "VERIFIED" ? "var(--positive)" :
                              org.verdict === "CAUTION" ? "var(--warn)" : "var(--negative)",
                          }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-[13px] text-[var(--ink-secondary)]" style={{ fontFamily: MONO_FONT, fontVariantNumeric: "tabular-nums" }}>
                    {org.complaintCount}
                  </td>
                  <td className="px-4 py-4">
                    <VerdictStamp verdict={org.verdict} />
                  </td>
                  <td className="px-4 py-4">
                    <Link
                      href={`/organizations/${org.id}`}
                      aria-label={`View ${org.name} dossier`}
                      className="text-[13px] font-medium text-[#2b44e7] hover:text-[#1e32b8] hover:underline"
                    >
                      View →
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-[12px] text-[var(--ink-muted)]" style={{ fontFamily: MONO_FONT }}>
                    {formatDate(org.evaluatedAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        <p className="text-[12px] text-[var(--ink-muted)]" style={{ fontFamily: MONO_FONT }}>
          {filtered.length === 0
            ? "0 organizations"
            : `${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(safePage * PAGE_SIZE, filtered.length)} of ${filtered.length} organizations`}
          {organizations.length !== filtered.length &&
            ` · ${organizations.length} total`}
        </p>
        {totalPages > 1 && (
          <div className="flex items-center gap-4">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-40"
            >
              ← Previous
            </button>
            <span className="text-[12px] text-[var(--ink-muted)]" style={{ fontFamily: MONO_FONT }}>
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
