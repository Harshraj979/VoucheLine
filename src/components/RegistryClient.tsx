"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { OrganizationRecord, Verdict } from "@/lib/types";
import { VerdictStamp } from "./VerdictStamp";
import { EvaluateModal } from "./EvaluateModal";
import { useRouter } from "next/navigation";

const VERDICT_FILTERS = ["ALL", "VERIFIED", "CAUTION", "FLAGGED"] as const;

export function RegistryClient({ organizations: initial }: { organizations: OrganizationRecord[] }) {
  const router = useRouter();
  const [organizations, setOrganizations] = useState(initial);
  const [query, setQuery] = useState("");
  const [verdict, setVerdict] = useState<"ALL" | Verdict>("ALL");
  const [modalOpen, setModalOpen] = useState(false);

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

  function handleCreated(org: OrganizationRecord) {
    setOrganizations((prev) => [org, ...prev]);
    setModalOpen(false);
    router.push(`/organizations/${org.id}`);
  }

  return (
    <>
      <div className="nb-card overflow-hidden shadow-[3px_3px_0_var(--ink-primary)]">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-raised)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-xs flex-1">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
              fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0Z" />
            </svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search organizations"
              className="w-full rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-card)] py-1.5 pl-8 pr-3 text-[13px] outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="flex items-center gap-1">
            {VERDICT_FILTERS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setVerdict(tab)}
                className={`rounded px-2.5 py-1 text-[12px] font-medium transition-colors ${
                  verdict === tab
                    ? "bg-[var(--ink-primary)] text-[#fdfbf7]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-card)]"
                }`}
              >
                {tab === "ALL" ? "All" : tab.charAt(0) + tab.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--bg-page)]">
                {["Organization", "Role", "Reg. number", "Score", "Cases", "Verdict", ""].map((h) => (
                  <th key={h} className="px-5 py-3 text-[11px] font-medium uppercase tracking-wide text-[var(--ink-muted)]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-[13px] text-[var(--ink-muted)]">
                    No organizations match the current filter
                  </td>
                </tr>
              ) : (
                filtered.map((org) => (
                  <tr
                    key={org.id}
                    className="group transition-colors hover:bg-[var(--bg-raised)]"
                  >
                    <td className="px-5 py-4">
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
                      {org.registrationNumber}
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
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--ink-primary)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] opacity-0 transition-opacity group-hover:opacity-100 hover:bg-[var(--bg-raised)]"
                      >
                        View
                        <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                        </svg>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[var(--hairline)] bg-[var(--bg-page)] px-5 py-3">
          <p className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
            {filtered.length} of {organizations.length} organizations
          </p>
        </div>
      </div>

      <EvaluateModal open={modalOpen} onClose={() => setModalOpen(false)} onCreated={handleCreated} />
    </>
  );
}
