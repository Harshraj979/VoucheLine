"use client";

import { useState } from "react";
import {
  AlertCircle,
  Building2,
  Check,
  ExternalLink,
  FileText,
  Globe,
  MessageSquareWarning,
  ShieldCheck,
} from "lucide-react";
import type {
  ComplaintCategory,
  ComplaintSeverity,
  OrganizationRecord,
} from "@/lib/types";
import { VerdictStamp } from "./VerdictStamp";

interface DossierPanelProps {
  organization: OrganizationRecord | null;
  loading: boolean;
  onUpdated: (org: OrganizationRecord) => void;
}

const CATEGORY_LABELS: Record<ComplaintCategory, string> = {
  UPFRONT_FEE: "Upfront fee demand",
  UNPAID_STIPEND: "Unpaid stipend",
  FAKE_OFFER: "Fake offer letter",
  DATA_HARVESTING: "Excessive data collection",
  CERTIFICATE_MILL: "Certificate mill",
  GHOSTING: "Process ghosting",
};

export function DossierPanel({
  organization,
  loading,
  onUpdated,
}: DossierPanelProps) {
  const [showComplaintForm, setShowComplaintForm] = useState(false);
  const [category, setCategory] = useState<ComplaintCategory>("UPFRONT_FEE");
  const [severity, setSeverity] = useState<ComplaintSeverity>("HIGH");
  const [reporterRole, setReporterRole] = useState("Student Applicant");
  const [summary, setSummary] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="nb-card p-6">
        <p className="text-[14px] text-[var(--ink-secondary)]">
          Loading dossier...
        </p>
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="nb-card p-6">
        <p className="text-[14px] text-[var(--ink-secondary)]">
          Select an organization from the ledger to inspect its verification
          signals and complaint history
        </p>
      </div>
    );
  }

  async function handleComplaintSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!organization) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/organizations/${organization.id}/complaints`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category,
            severity,
            reporterRole,
            summary,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit complaint");
        setSubmitting(false);
        return;
      }

      onUpdated(data.organization);
      setSummary("");
      setShowComplaintForm(false);
    } catch {
      setError("Network error while logging complaint");
    } finally {
      setSubmitting(false);
    }
  }

  const scoreBarColor =
    organization.verdict === "VERIFIED"
      ? "bg-[#15803d]"
      : organization.verdict === "CAUTION"
        ? "bg-[#b45309]"
        : "bg-[#dc2626]";

  return (
    <aside className="nb-card overflow-hidden">
      <div className="border-b-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-raised)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tabular rounded border border-[var(--hairline)] bg-[var(--bg-card)] px-2 py-0.5 text-[12px] text-[var(--ink-secondary)]">
                {organization.registrationNumber || "UNVERIFIED"}
              </span>
              <span className="text-[12px] text-[var(--ink-muted)]">
                {organization.jurisdiction}
              </span>
            </div>
            <h2 className="font-display mt-2 text-[22px] font-bold leading-tight">
              {organization.name}
            </h2>
            <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
              {organization.internshipTitle}
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <VerdictStamp verdict={organization.verdict} size="md" />
            <div className="font-mono-tabular text-right">
              <span className="text-[28px] font-semibold leading-none">
                {organization.overallScore}
              </span>
              <span className="text-[13px] text-[var(--ink-muted)]">/100</span>
            </div>
          </div>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-card)]">
          <div
            className={`h-full transition-[width] duration-300 ${scoreBarColor}`}
            style={{ width: `${organization.overallScore}%` }}
          />
        </div>
      </div>

      <div className="space-y-6 p-5">
        {/* 5-Pillar Signal Breakdown */}
        <section>
          <h3 className="mb-3 flex items-center gap-2 text-[14px] font-semibold">
            <ShieldCheck
              className="h-4 w-4 text-[var(--ink-secondary)]"
              strokeWidth={1.5}
            />
            <span>Verification signal breakdown</span>
          </h3>

          <div className="space-y-3">
            {organization.signals.map((sig) => {
              const pct = Math.round((sig.points / sig.maxPoints) * 100);
              const barColor =
                sig.status === "pass"
                  ? "bg-[#15803d]"
                  : sig.status === "warn"
                    ? "bg-[#b45309]"
                    : "bg-[#dc2626]";

              return (
                <div
                  key={sig.category}
                  className="rounded-lg border border-[var(--hairline)] bg-[var(--bg-page)] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium">{sig.label}</span>
                    <span className="font-mono-tabular text-[12px] text-[var(--ink-secondary)]">
                      {sig.points}/{sig.maxPoints}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-sm bg-[var(--bg-raised)]">
                    <div
                      className={`h-full ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[12px] text-[var(--ink-muted)]">
                    {sig.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Red Flags & Positive Indicators */}
        <section className="grid grid-cols-1 gap-4 border-t border-[var(--hairline)] pt-5">
          {organization.redFlags.length > 0 && (
            <div>
              <h3 className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-[#dc2626]">
                <AlertCircle className="h-4 w-4" strokeWidth={1.5} />
                <span>Risk indicators ({organization.redFlags.length})</span>
              </h3>
              <ul className="space-y-1.5">
                {organization.redFlags.map((flag) => (
                  <li
                    key={flag}
                    className="rounded border border-[#dc2626]/25 bg-[#fef2f2] px-3 py-2 text-[13px] text-[#7f1d1d]"
                  >
                    {flag}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {organization.positiveIndicators.length > 0 && (
            <div>
              <h3 className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-[#15803d]">
                <Check className="h-4 w-4" strokeWidth={1.5} />
                <span>
                  Legitimate indicators ({organization.positiveIndicators.length})
                </span>
              </h3>
              <ul className="space-y-1.5">
                {organization.positiveIndicators.map((ind) => (
                  <li
                    key={ind}
                    className="rounded border border-[#15803d]/25 bg-[#f0fdf4] px-3 py-2 text-[13px] text-[#14532d]"
                  >
                    {ind}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Organization & Role Metadata */}
        <section className="border-t border-[var(--hairline)] pt-5">
          <h3 className="mb-3 flex items-center gap-2 text-[14px] font-semibold">
            <Building2
              className="h-4 w-4 text-[var(--ink-secondary)]"
              strokeWidth={1.5}
            />
            <span>Entity & role record</span>
          </h3>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
            <div>
              <dt className="text-[12px] text-[var(--ink-muted)]">Domain</dt>
              <dd className="font-mono-tabular mt-0.5 flex items-center gap-1">
                <Globe className="h-3.5 w-3.5 text-[var(--ink-muted)]" strokeWidth={1.5} />
                <span>{organization.domain || "None"}</span>
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--ink-muted)]">Stipend</dt>
              <dd className="font-mono-tabular mt-0.5">
                {organization.stipendMonthly}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--ink-muted)]">
                Recruiter contact
              </dt>
              <dd className="font-mono-tabular mt-0.5 truncate">
                {organization.contactEmail || "Not listed"}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--ink-muted)]">Duration</dt>
              <dd className="font-mono-tabular mt-0.5">
                {organization.durationWeeks
                  ? `${organization.durationWeeks} weeks`
                  : "Undisclosed"}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[12px] text-[var(--ink-muted)]">
                Office address
              </dt>
              <dd className="mt-0.5 text-[var(--ink-secondary)]">
                {organization.officeAddress || "No physical address disclosed"}
              </dd>
            </div>
            {organization.linkedinUrl && (
              <div className="col-span-2">
                <a
                  href={organization.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent)] hover:underline"
                >
                  <span>Inspect LinkedIn organization profile</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>
              </div>
            )}
          </dl>

          <div className="mt-4 rounded-lg border border-[var(--hairline)] bg-[var(--bg-page)] p-3">
            <div className="mb-1 flex items-center gap-1.5 text-[12px] text-[var(--ink-muted)]">
              <FileText className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Audited role brief</span>
            </div>
            <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">
              {organization.internshipDescription}
            </p>
          </div>
        </section>

        {/* Complaint Pattern Log */}
        <section className="border-t border-[var(--hairline)] pt-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-[14px] font-semibold">
              <MessageSquareWarning
                className="h-4 w-4 text-[var(--ink-secondary)]"
                strokeWidth={1.5}
              />
              <span>
                Complaint log ({organization.complaints?.length ?? organization.complaintCount})
              </span>
            </h3>
            <button
              type="button"
              onClick={() => setShowComplaintForm((prev) => !prev)}
              className="nb-button-secondary px-3 py-1.5 text-[12px] font-medium"
            >
              {showComplaintForm ? "Close form" : "Log complaint"}
            </button>
          </div>

          {showComplaintForm && (
            <form
              onSubmit={handleComplaintSubmit}
              className="mb-4 space-y-3 rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] p-3.5"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-medium">
                    Pattern category
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as ComplaintCategory)
                    }
                    className="w-full rounded border border-[var(--ink-primary)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[13px]"
                  >
                    <option value="UPFRONT_FEE">Upfront fee demand</option>
                    <option value="UNPAID_STIPEND">Unpaid stipend</option>
                    <option value="FAKE_OFFER">Fake offer letter</option>
                    <option value="DATA_HARVESTING">Data harvesting</option>
                    <option value="CERTIFICATE_MILL">Certificate mill</option>
                    <option value="GHOSTING">Process ghosting</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium">
                    Severity
                  </label>
                  <select
                    value={severity}
                    onChange={(e) =>
                      setSeverity(e.target.value as ComplaintSeverity)
                    }
                    className="w-full rounded border border-[var(--ink-primary)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[13px]"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium">
                  Reporter role
                </label>
                <input
                  value={reporterRole}
                  onChange={(e) => setReporterRole(e.target.value)}
                  placeholder="Summer 2026 Applicant"
                  className="w-full rounded border border-[var(--ink-primary)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[13px]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium">
                  Evidence summary
                </label>
                <textarea
                  required
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Describe the incident, fee request, or contract discrepancy"
                  className="w-full rounded border border-[var(--ink-primary)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[13px]"
                />
              </div>

              {error && (
                <p className="text-[12px] text-[#dc2626]">{error}</p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="nb-button-primary px-4 py-1.5 text-[13px] font-medium"
                >
                  {submitting ? "Re-scoring..." : "Submit & re-evaluate"}
                </button>
              </div>
            </form>
          )}

          {organization.complaints && organization.complaints.length > 0 ? (
            <div className="space-y-2.5">
              {organization.complaints.map((c) => (
                <div
                  key={c.id}
                  className="rounded-lg border border-[var(--hairline)] bg-[var(--bg-page)] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold">
                      {CATEGORY_LABELS[c.category]}
                    </span>
                    <span className="font-mono-tabular rounded border border-[var(--hairline)] px-1.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">
                      {c.severity}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] text-[var(--ink-secondary)]">
                    {c.summary}
                  </p>
                  <p className="font-mono-tabular mt-1.5 text-[11px] text-[var(--ink-muted)]">
                    {c.reporterRole}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-[var(--hairline)] bg-[var(--bg-page)] px-3 py-2.5 text-[13px] text-[var(--ink-muted)]">
              No complaints recorded for this organization
            </p>
          )}
        </section>
      </div>
    </aside>
  );
}
