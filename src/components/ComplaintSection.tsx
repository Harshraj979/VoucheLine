"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquareWarning } from "lucide-react";
import type {
  ComplaintCategory,
  ComplaintSeverity,
  OrganizationRecord,
} from "@/lib/types";

const CATEGORIES: { value: ComplaintCategory; label: string }[] = [
  { value: "UPFRONT_FEE", label: "Upfront fee demand" },
  { value: "UNPAID_STIPEND", label: "Unpaid stipend" },
  { value: "FAKE_OFFER", label: "Fake offer letter" },
  { value: "DATA_HARVESTING", label: "Data harvesting" },
  { value: "CERTIFICATE_MILL", label: "Certificate mill" },
  { value: "GHOSTING", label: "Process ghosting" },
];

const SEVERITY_STYLE: Record<ComplaintSeverity, string> = {
  LOW: "border-[var(--hairline)] bg-[var(--bg-raised)] text-[var(--ink-muted)]",
  MEDIUM: "border-[#fde68a] bg-[#fffbeb] text-[#d97706]",
  HIGH: "border-[#fecaca] bg-[#fef2f2] text-[#dc2626]",
  CRITICAL: "border-[#fca5a5] bg-[#fef2f2] text-[#991b1b] font-semibold",
};

export function ComplaintSection({
  organization,
}: {
  organization: OrganizationRecord;
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState<ComplaintCategory>("UPFRONT_FEE");
  const [severity, setSeverity] = useState<ComplaintSeverity>("HIGH");
  const [reporterRole, setReporterRole] = useState("Student Applicant");
  const [summary, setSummary] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/organizations/${organization.id}/complaints`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ category, severity, reporterRole, summary }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit complaint");
        setSubmitting(false);
        return;
      }

      setSummary("");
      setShowForm(false);
      router.refresh();
    } catch {
      setError("Network error while logging complaint");
    } finally {
      setSubmitting(false);
    }
  }

  const complaints = organization.complaints ?? [];

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-[var(--hairline)] px-6 py-4">
        <div className="flex items-center gap-2">
          <MessageSquareWarning
            className="h-4 w-4 text-[var(--warn)]"
            strokeWidth={1.75}
          />
          <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
            Complaint Log
          </h2>
          <span className="font-mono inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--bg-raised)] text-[11px] font-semibold text-[var(--ink-muted)]">
            {complaints.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((p) => !p)}
          className="btn-ghost py-1.5 text-[12px]"
        >
          {showForm ? "Cancel" : "Log complaint"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-3 border-b border-[var(--hairline)] bg-[var(--bg-raised)] p-5"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--ink-secondary)]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ComplaintCategory)
                }
                className="input py-1.5 text-[12px]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--ink-secondary)]">
                Severity
              </label>
              <select
                value={severity}
                onChange={(e) =>
                  setSeverity(e.target.value as ComplaintSeverity)
                }
                className="input py-1.5 text-[12px]"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-[var(--ink-secondary)]">
              Reporter role
            </label>
            <input
              value={reporterRole}
              onChange={(e) => setReporterRole(e.target.value)}
              placeholder="Summer 2026 Applicant"
              className="input py-1.5 text-[12px]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-[var(--ink-secondary)]">
              Summary
            </label>
            <textarea
              required
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Describe the incident or discrepancy"
              className="input resize-none py-1.5 text-[12px]"
            />
          </div>

          {error && (
            <p className="text-[12px] text-[var(--negative)]">{error}</p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary py-1.5 text-[12px]"
            >
              {submitting ? "Re-scoring..." : "Submit & re-evaluate"}
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[var(--hairline)]">
        {complaints.length === 0 ? (
          <p className="px-6 py-10 text-center text-[13px] text-[var(--ink-muted)]">
            No complaints on record
          </p>
        ) : (
          complaints.map((c) => (
            <div key={c.id} className="px-6 py-4">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-[var(--ink-primary)]">
                  {CATEGORIES.find((x) => x.value === c.category)?.label ??
                    c.category}
                </span>
                <span
                  className={`font-mono rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${SEVERITY_STYLE[c.severity]}`}
                >
                  {c.severity}
                </span>
              </div>
              <p className="text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                {c.summary}
              </p>
              <p className="font-mono mt-1.5 text-[11px] text-[var(--ink-muted)]">
                {c.reporterRole}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
