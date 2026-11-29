"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquareWarning, RefreshCw, Trash2 } from "lucide-react";
import type { ComplaintCategory, ComplaintSeverity, OrganizationRecord } from "@/lib/types";
import { formatDate } from "./RegistryClient";

/** Single source of truth for complaint category labels — every
 *  complaint UI must use this map (previously two copies drifted:
 *  "Data harvesting" here vs "Excessive data collection" elsewhere). */
export const CATEGORY_LABELS: Record<ComplaintCategory, string> = {
  UPFRONT_FEE: "Upfront fee demand",
  UNPAID_STIPEND: "Unpaid stipend",
  FAKE_OFFER: "Fake offer letter",
  DATA_HARVESTING: "Data harvesting",
  CERTIFICATE_MILL: "Certificate mill",
  GHOSTING: "Process ghosting",
};

const CATEGORIES: { value: ComplaintCategory; label: string }[] = (
  Object.keys(CATEGORY_LABELS) as ComplaintCategory[]
).map((value) => ({ value, label: CATEGORY_LABELS[value] }));

const SEVERITY_COLOR: Record<ComplaintSeverity, string> = {
  LOW: "text-[var(--ink-muted)] border-[var(--hairline)]",
  MEDIUM: "text-[#b45309] border-[#b45309]/30 bg-[#fffbeb]",
  HIGH: "text-[#dc2626] border-[#dc2626]/30 bg-[#fef2f2]",
  CRITICAL: "text-[#7f1d1d] border-[#dc2626] bg-[#fef2f2] font-bold",
};

/** Severity as a coloured left-edge tab on the case-file row. */
const SEVERITY_TAB: Record<ComplaintSeverity, string> = {
  LOW: "border-l-[var(--ink-muted)]",
  MEDIUM: "border-l-[#b45309]",
  HIGH: "border-l-[#dc2626]",
  CRITICAL: "border-l-[#7f1d1d] bg-[#fef2f2]",
};

/**
 * Dossier actions — rendered on the organization detail page.
 * Re-run re-scores the org from its current inputs (PATCH);
 * Delete removes the dossier after confirmation (DELETE).
 * NOTE: these endpoints are owned by the API team; if either returns
 * 404/405 the error is surfaced here instead of failing silently.
 */
export function DossierActions({ organizationId, name }: { organizationId: number; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"reevaluate" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleReevaluate() {
    setBusy("reevaluate");
    setError(null);
    try {
      const res = await fetch(`/api/organizations/${organizationId}`, {
        method: "PATCH",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error || "Re-evaluation failed — please try again.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error while re-evaluating.");
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setBusy("delete");
    setError(null);
    try {
      const res = await fetch(`/api/organizations/${organizationId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error || "Delete failed — please try again.");
        setConfirmDelete(false);
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Network error while deleting.");
      setConfirmDelete(false);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="nb-card p-5 shadow-[2px_2px_0_var(--ink-primary)]">
      <h2 className="text-[14px] font-semibold">Dossier actions</h2>
      <p className="mt-1 text-[12px] leading-relaxed text-[var(--ink-muted)]">
        Re-run the verification against the org&apos;s current inputs, or
        remove this dossier entirely.
      </p>
      {confirmDelete && (
        <p role="alert" className="mt-3 rounded-md border border-[#dc2626]/30 bg-[#fef2f2] px-3 py-2 text-[12px] text-[#dc2626]">
          This will permanently delete the dossier for “{name}”. This cannot
          be undone.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 rounded-md border border-[#dc2626]/30 bg-[#fef2f2] px-3 py-2 text-[12px] text-[#dc2626]">
          {error}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleReevaluate}
          disabled={busy !== null}
          className="nb-button-secondary inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium disabled:opacity-55"
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />
          {busy === "reevaluate" ? "Re-evaluating…" : "Re-run evaluation"}
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={busy !== null}
          className={`inline-flex items-center gap-1.5 rounded-lg border-[1.5px] px-3 py-2 text-[13px] font-medium transition-colors disabled:opacity-55 ${
            confirmDelete
              ? "border-[#dc2626] bg-[#dc2626] text-white"
              : "border-[#dc2626] bg-[#fef2f2] text-[#dc2626] hover:bg-[#fee2e2]"
          }`}
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          {busy === "delete"
            ? "Deleting…"
            : confirmDelete
              ? "Click again to confirm delete"
              : "Delete dossier"}
        </button>
        {confirmDelete && busy !== "delete" && (
          <button
            type="button"
            onClick={() => setConfirmDelete(false)}
            className="px-2 py-2 text-[12px] font-medium text-[var(--ink-muted)] hover:underline"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}

export function ComplaintSection({ organization }: { organization: OrganizationRecord }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState<ComplaintCategory>("UPFRONT_FEE");
  const [severity, setSeverity] = useState<ComplaintSeverity>("MEDIUM");
  const [reporterRole, setReporterRole] = useState("");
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
      setReporterRole("");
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
          aria-expanded={showForm}
          className="nb-button-secondary px-3 py-1.5 text-[12px] font-medium"
        >
          {showForm ? "Close" : "Log complaint"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-3 border-b border-[var(--hairline)] bg-[var(--bg-page)] p-4">
          <p className="text-[12px] leading-relaxed text-[var(--ink-muted)]">
            Complaints are logged as pending review and the dossier is
            re-scored immediately; duplicates are rejected and a single
            CRITICAL report alone does not flag an organization. See{" "}
            <a href="/methodology" className="text-[var(--accent)] hover:underline">
              how scoring works
            </a>
            .
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="complaint-category" className="mb-1 block text-[12px] font-medium">Category</label>
              <select
                id="complaint-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                className="nb-input nb-input-sm"
              >
                {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="complaint-severity" className="mb-1 block text-[12px] font-medium">Severity</label>
              <select
                id="complaint-severity"
                value={severity}
                onChange={(e) => setSeverity(e.target.value as ComplaintSeverity)}
                className="nb-input nb-input-sm"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="complaint-role" className="mb-1 block text-[12px] font-medium">Your role</label>
            <input
              id="complaint-role"
              required
              value={reporterRole}
              onChange={(e) => setReporterRole(e.target.value)}
              placeholder="e.g. Summer 2026 Applicant"
              className="nb-input nb-input-sm"
            />
          </div>
          <div>
            <label htmlFor="complaint-summary" className="mb-1 block text-[12px] font-medium">Evidence summary</label>
            <textarea
              id="complaint-summary"
              required
              rows={3}
              minLength={10}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Describe the incident with specific details"
              className="nb-input nb-input-sm"
            />
          </div>
          {error && <p role="alert" className="text-[12px] text-[#dc2626]">{error}</p>}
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
            <article
              key={c.id}
              className={`border-l-4 px-5 py-4 ${SEVERITY_TAB[c.severity]}`}
            >
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold">
                  <span className="font-mono-tabular mr-2 text-[11px] text-[var(--ink-muted)]">
                    #C-{c.id}
                  </span>
                  {CATEGORY_LABELS[c.category] ?? c.category}
                </span>
                <span className={`font-mono-tabular rounded border px-1.5 py-0.5 text-[11px] ${SEVERITY_COLOR[c.severity]}`}>
                  {c.severity}
                </span>
              </div>
              <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">{c.summary}</p>
              <p className="font-mono-tabular mt-2 text-[11px] text-[var(--ink-muted)]">
                {c.reporterRole} · {formatDate(c.createdAt)}
              </p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
