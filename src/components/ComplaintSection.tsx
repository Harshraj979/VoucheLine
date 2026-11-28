"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquareWarning } from "lucide-react";
import type { ComplaintCategory, ComplaintSeverity, OrganizationRecord } from "@/lib/types";

const CATEGORIES: { value: ComplaintCategory; label: string }[] = [
  { value: "UPFRONT_FEE", label: "Upfront fee demand" },
  { value: "UNPAID_STIPEND", label: "Unpaid stipend" },
  { value: "FAKE_OFFER", label: "Fake offer letter" },
  { value: "DATA_HARVESTING", label: "Data harvesting" },
  { value: "CERTIFICATE_MILL", label: "Certificate mill" },
  { value: "GHOSTING", label: "Process ghosting" },
];

const SEVERITY_COLOR: Record<ComplaintSeverity, string> = {
  LOW: "text-[var(--ink-muted)] border-[var(--hairline)]",
  MEDIUM: "text-[#b45309] border-[#b45309]/30 bg-[#fffbeb]",
  HIGH: "text-[#dc2626] border-[#dc2626]/30 bg-[#fef2f2]",
  CRITICAL: "text-[#7f1d1d] border-[#dc2626] bg-[#fef2f2] font-bold",
};

export function ComplaintSection({ organization }: { organization: OrganizationRecord }) {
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
      const res = await fetch(`/api/organizations/${organization.id}/complaints`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, severity, reporterRole, summary }),
      });

      const data = await res.json();
      if (!res.ok) { setError(data.error || "Failed to submit"); setSubmitting(false); return; }

      setSummary("");
      setShowForm(false);
      router.refresh();
    } catch {
      setError("Network error");
    } finally {
      setSubmitting(false);
    }
  }

  const complaints = organization.complaints ?? [];

  return (
    <div className="nb-card overflow-hidden shadow-[2px_2px_0_var(--ink-primary)]">
      <div className="flex items-center justify-between border-b-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-raised)] px-5 py-4">
        <div className="flex items-center gap-2">
          <MessageSquareWarning className="h-4 w-4 text-[var(--ink-secondary)]" strokeWidth={1.5} />
          <h2 className="text-[14px] font-semibold">
            Complaint log
          </h2>
          {complaints.length > 0 && (
            <span className="font-mono-tabular rounded border border-[var(--hairline)] px-1.5 py-0.5 text-[11px] text-[var(--ink-muted)]">
              {complaints.length}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowForm((p) => !p)}
          className="nb-button-secondary px-3 py-1.5 text-[12px] font-medium"
        >
          {showForm ? "Close" : "Log complaint"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="border-b border-[var(--hairline)] bg-[var(--bg-page)] p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[12px] font-medium">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                className="w-full rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[13px] outline-none focus:border-[var(--accent)]"
              >
                {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as ComplaintSeverity)}
                className="w-full rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[13px] outline-none focus:border-[var(--accent)]"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-medium">Your role</label>
            <input
              value={reporterRole}
              onChange={(e) => setReporterRole(e.target.value)}
              placeholder="e.g. Summer 2026 Applicant"
              className="w-full rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[13px] outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-medium">Evidence summary</label>
            <textarea
              required rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Describe the incident with specific details"
              className="w-full rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[13px] outline-none focus:border-[var(--accent)]"
            />
          </div>
          {error && <p className="text-[12px] text-[#dc2626]">{error}</p>}
          <div className="flex justify-end">
            <button type="submit" disabled={submitting} className="nb-button-primary px-4 py-2 text-[13px] font-medium">
              {submitting ? "Submitting..." : "Submit & re-evaluate"}
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[var(--hairline)]">
        {complaints.length === 0 ? (
          <p className="px-5 py-6 text-center text-[13px] text-[var(--ink-muted)]">
            No complaints on record
          </p>
        ) : (
          complaints.map((c) => (
            <div key={c.id} className="px-5 py-4">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold">
                  {CATEGORIES.find((x) => x.value === c.category)?.label ?? c.category}
                </span>
                <span className={`font-mono-tabular rounded border px-1.5 py-0.5 text-[11px] ${SEVERITY_COLOR[c.severity]}`}>
                  {c.severity}
                </span>
              </div>
              <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">{c.summary}</p>
              <p className="font-mono-tabular mt-2 text-[11px] text-[var(--ink-muted)]">{c.reporterRole}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
