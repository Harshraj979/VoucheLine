"use client";

<<<<<<< HEAD
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
=======
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
import type { OrganizationRecord, Verdict } from "@/lib/types";
import { VerdictStamp } from "./VerdictStamp";

const VERDICT_FILTERS = ["ALL", "VERIFIED", "CAUTION", "FLAGGED"] as const;
type SortKey = "score" | "newest" | "name" | "cases";

<<<<<<< HEAD
function OrgAvatar({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  // Simple color from name hash
  const hues = [180, 200, 220, 160, 240, 170];
  const hue = hues[name.charCodeAt(0) % hues.length];
  const bg = `hsl(${hue}, 55%, 90%)`;
  const color = `hsl(${hue}, 55%, 32%)`;

  return (
    <div
      className="org-avatar"
      style={{ background: bg, color, borderColor: `hsl(${hue}, 40%, 82%)` }}
    >
      {initials}
    </div>
  );
}

export function RegistryClient({
  organizations,
}: {
  organizations: OrganizationRecord[];
=======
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
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
<<<<<<< HEAD
  const [verdict, setVerdict] = useState<"ALL" | Verdict>("ALL");
=======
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
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354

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

<<<<<<< HEAD
  return (
    <>
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-[var(--hairline)] bg-[var(--bg-raised)] px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-72 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
            strokeWidth={2}
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search organizations..."
            aria-label="Search organizations"
            className="input py-1.5 pl-9 text-[13px]"
          />
        </div>

        <div className="flex items-center gap-1">
          <SlidersHorizontal className="mr-1 h-3.5 w-3.5 text-[var(--ink-muted)]" strokeWidth={1.75} />
          {VERDICT_FILTERS.map((tab) => {
            const active = verdict === tab;
            const label =
              tab === "ALL"
                ? "All"
                : tab.charAt(0) + tab.slice(1).toLowerCase();
            const activeColor =
              tab === "VERIFIED"
                ? "bg-[#ecfdf5] text-[#059669] border border-[#a7f3d0]"
                : tab === "CAUTION"
                  ? "bg-[#fffbeb] text-[#d97706] border border-[#fde68a]"
                  : tab === "FLAGGED"
                    ? "bg-[#fef2f2] text-[#dc2626] border border-[#fecaca]"
                    : "bg-[var(--accent)] text-white border border-transparent";
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setVerdict(tab)}
                className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-all ${
                  active
                    ? activeColor
                    : "text-[var(--ink-secondary)] hover:bg-[var(--hairline)]"
=======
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

  return (
    <div className="nb-card overflow-hidden shadow-[3px_3px_0_var(--ink-primary)]">
      {/* Toolbar — sticky under the header so filters stay reachable. */}
      <div className="sticky top-14 z-20 flex flex-col gap-3 border-b-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-raised)] px-5 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="relative max-w-xs flex-1">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
            fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0Z" />
          </svg>
          <label htmlFor="registry-search" className="sr-only">
            Search organizations
          </label>
          <input
            id="registry-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search organizations"
            aria-label="Search organizations"
            className="nb-input nb-input-sm nb-input-search"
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
            className="nb-input nb-input-sm nb-input-auto"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1" role="group" aria-label="Filter by verdict">
            {VERDICT_FILTERS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => applyVerdict(tab)}
                aria-pressed={verdict === tab}
                className={`rounded px-2.5 py-1 text-[12px] font-medium transition-colors ${
                  verdict === tab
                    ? "bg-[var(--ink-primary)] text-[#fdfbf7] underline decoration-[var(--accent)] decoration-2 underline-offset-4"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-card)]"
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
                }`}
              >
                {label}
              </button>
<<<<<<< HEAD
            );
          })}
=======
            ))}
          </div>
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
<<<<<<< HEAD
        <table className="data-table">
          <thead>
            <tr>
              <th>Organization</th>
              <th>Role</th>
              <th className="text-right">Score</th>
              <th className="text-right">Complaints</th>
              <th>Verdict</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-14 text-center text-[13px] text-[var(--ink-muted)]"
                >
=======
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--hairline)] bg-[var(--bg-page)]">
              <th className="sticky left-0 z-10 bg-[var(--bg-page)] px-5 py-3 text-[11px] font-medium uppercase tracking-wide text-[var(--ink-muted)]">
                Organization
              </th>
              <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wide text-[var(--ink-muted)]">
                Role
              </th>
              <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wide text-[var(--ink-muted)]">
                Reg. number
              </th>
              <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wide text-[var(--ink-muted)]">
                Score
              </th>
              <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wide text-[var(--ink-muted)]">
                Cases
              </th>
              <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wide text-[var(--ink-muted)]">
                Verdict
              </th>
              <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wide text-[var(--ink-muted)]">
                <span className="sr-only">Actions</span>
              </th>
              <th className="px-5 py-3 text-[11px] font-medium uppercase tracking-wide text-[var(--ink-muted)]">
                Evaluated
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--hairline)]">
            {isEmptyRegistry ? (
              <tr>
                <td colSpan={8} className="px-5 py-14 text-center">
                  <p className="font-display text-[20px] font-bold">No dossiers yet</p>
                  <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-[var(--ink-muted)]">
                    The registry is empty — run your first evaluation to
                    start building the audit ledger.
                  </p>
                  <Link
                    href="/organizations/new"
                    className="nb-button-primary mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium"
                  >
                    Evaluate first organization
                  </Link>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-12 text-center text-[13px] text-[var(--ink-muted)]">
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
                  No organizations match the current filter
                </td>
              </tr>
            ) : (
<<<<<<< HEAD
              filtered.map((org) => (
                <tr
                  key={org.id}
                  onClick={() => router.push(`/organizations/${org.id}`)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      router.push(`/organizations/${org.id}`);
                    }
                  }}
                  className="focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[var(--accent)]"
                >
                  <td>
                    <div className="flex items-center gap-3">
                      <OrgAvatar name={org.name} />
                      <div>
                        <div className="text-[13px] font-semibold text-[var(--ink-primary)]">
                          {org.name}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--ink-muted)]">
                          {org.registrationNumber}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="max-w-[200px]">
                    <span className="block truncate text-[12px]">
                      {org.internshipTitle}
                    </span>
                  </td>
                  <td className="text-right">
                    <span
                      className={`font-mono text-[14px] font-semibold ${
                        org.verdict === "VERIFIED"
                          ? "text-[var(--positive)]"
                          : org.verdict === "CAUTION"
                            ? "text-[var(--warn)]"
                            : "text-[var(--negative)]"
                      }`}
                    >
                      {org.overallScore}
                    </span>
                  </td>
                  <td className="text-right">
                    <span className="font-mono text-[13px]">
                      {org.complaintCount}
                    </span>
                  </td>
                  <td>
                    <VerdictStamp verdict={org.verdict} />
                  </td>
=======
              pageRows.map((org, i) => (
                <tr
                  key={org.id}
                  className="nb-fade-up transition-colors hover:bg-[var(--bg-raised)]"
                  style={{ animationDelay: `${Math.min(i, 8) * 25}ms` }}
                >
                  <td className="sticky left-0 z-10 bg-[var(--bg-card)] px-5 py-4">
                    <div className="text-[14px] font-semibold leading-tight">{org.name}</div>
                    <div className="font-mono-tabular mt-0.5 text-[12px] text-[var(--ink-muted)]">
                      {org.domain || "No domain"}
                    </div>
                  </td>
                  <td className="max-w-[200px] px-5 py-4">
                    <div className="truncate text-[13px] text-[var(--ink-secondary)]">
                      {org.internshipTitle}
                    </div>
                  </td>
                  <td className="font-mono-tabular px-5 py-4 text-[12px] text-[var(--ink-secondary)]">
                    {org.registrationNumber &&
                    org.registrationNumber !== "UNVERIFIED"
                      ? org.registrationNumber
                      : "—"}
                  </td>
                  <td className="px-5 py-4">
                    <div className="inline-flex flex-col items-center gap-1">
                      <span className="font-mono-tabular text-[18px] font-semibold leading-none">
                        {org.overallScore}
                      </span>
                      <div className="h-1 w-10 overflow-hidden rounded-sm bg-[var(--bg-raised)]">
                        <div
                          className={`h-full ${
                            org.verdict === "VERIFIED" ? "bg-[#15803d]" :
                            org.verdict === "CAUTION" ? "bg-[#b45309]" : "bg-[#dc2626]"
                          }`}
                          style={{ width: `${org.overallScore}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="font-mono-tabular px-5 py-4 text-[13px] text-[var(--ink-secondary)]">
                    {org.complaintCount}
                  </td>
                  <td className="px-5 py-4">
                    <VerdictStamp verdict={org.verdict} />
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/organizations/${org.id}`}
                      aria-label={`View ${org.name} dossier`}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--ink-primary)] bg-[var(--bg-card)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-raised)] focus-visible:outline-2"
                    >
                      View
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                      </svg>
                    </Link>
                  </td>
                  <td className="font-mono-tabular whitespace-nowrap px-5 py-4 text-[12px] text-[var(--ink-muted)]">
                    {formatDate(org.evaluatedAt)}
                  </td>
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

<<<<<<< HEAD
      {/* Footer */}
      <div className="border-t border-[var(--hairline)] bg-[var(--bg-raised)] px-5 py-3">
        <p className="font-mono text-[11px] text-[var(--ink-muted)]">
          {filtered.length} of {organizations.length} organizations
        </p>
      </div>
    </>
=======
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] bg-[var(--bg-page)] px-5 py-3">
        <p className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
          {filtered.length === 0
            ? "0 organizations"
            : `${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(safePage * PAGE_SIZE, filtered.length)} of ${filtered.length} organizations`}
          {organizations.length !== filtered.length &&
            ` · ${organizations.length} total`}
        </p>
        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="nb-button-secondary px-3 py-1 text-[12px] font-medium disabled:opacity-50"
            >
              ← Prev
            </button>
            <span className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="nb-button-secondary px-3 py-1 text-[12px] font-medium disabled:opacity-50"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
  );
}
