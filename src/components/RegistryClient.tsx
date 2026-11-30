"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import type { OrganizationRecord, Verdict } from "@/lib/types";
import { VerdictStamp } from "./VerdictStamp";

const VERDICT_FILTERS = ["ALL", "VERIFIED", "CAUTION", "FLAGGED"] as const;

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
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [verdict, setVerdict] = useState<"ALL" | Verdict>("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return organizations.filter((o) => {
      if (verdict !== "ALL" && o.verdict !== verdict) return false;
      if (!q) return true;
      return (
        o.name.toLowerCase().includes(q) ||
        o.domain.toLowerCase().includes(q) ||
        o.registrationNumber.toLowerCase().includes(q) ||
        o.internshipTitle.toLowerCase().includes(q)
      );
    });
  }, [organizations, query, verdict]);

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
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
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
                  No organizations match the current filter
                </td>
              </tr>
            ) : (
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
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="border-t border-[var(--hairline)] bg-[var(--bg-raised)] px-5 py-3">
        <p className="font-mono text-[11px] text-[var(--ink-muted)]">
          {filtered.length} of {organizations.length} organizations
        </p>
      </div>
    </>
  );
}
