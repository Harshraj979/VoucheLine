"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
<<<<<<< HEAD
import { MessageSquareWarning } from "lucide-react";
import type {
  ComplaintCategory,
  ComplaintSeverity,
  OrganizationRecord,
} from "@/lib/types";
=======
import { MessageSquareWarning, RefreshCw, Trash2 } from "lucide-react";
import type { ComplaintCategory, ComplaintSeverity, OrganizationRecord } from "@/lib/types";
import { formatDate } from "./RegistryClient";
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354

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

const SEVERITY_STYLE: Record<ComplaintSeverity, string> = {
  LOW: "border-[var(--hairline)] bg-[var(--bg-raised)] text-[var(--ink-muted)]",
  MEDIUM: "border-[#fde68a] bg-[#fffbeb] text-[#d97706]",
  HIGH: "border-[#fecaca] bg-[#fef2f2] text-[#dc2626]",
  CRITICAL: "border-[#fca5a5] bg-[#fef2f2] text-[#991b1b] font-semibold",
};

<<<<<<< HEAD
export function ComplaintSection({
  organization,
}: {
  organization: OrganizationRecord;
}) {
=======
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
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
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
      setReporterRole("");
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
<<<<<<< HEAD
          className="btn-ghost py-1.5 text-[12px]"
=======
          aria-expanded={showForm}
          className="nb-button-secondary px-3 py-1.5 text-[12px] font-medium"
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
        >
          {showForm ? "Cancel" : "Log complaint"}
        </button>
      </div>

      {showForm && (
<<<<<<< HEAD
        <form
          onSubmit={handleSubmit}
          className="space-y-3 border-b border-[var(--hairline)] bg-[var(--bg-raised)] p-5"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--ink-secondary)]">
                Category
              </label>
=======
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
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
              <select
                id="complaint-category"
                value={category}
<<<<<<< HEAD
                onChange={(e) =>
                  setCategory(e.target.value as ComplaintCategory)
                }
                className="input py-1.5 text-[12px]"
=======
                onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                className="nb-input nb-input-sm"
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
<<<<<<< HEAD
              <label className="mb-1 block text-[11px] font-medium text-[var(--ink-secondary)]">
                Severity
              </label>
=======
              <label htmlFor="complaint-severity" className="mb-1 block text-[12px] font-medium">Severity</label>
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
              <select
                id="complaint-severity"
                value={severity}
<<<<<<< HEAD
                onChange={(e) =>
                  setSeverity(e.target.value as ComplaintSeverity)
                }
                className="input py-1.5 text-[12px]"
=======
                onChange={(e) => setSeverity(e.target.value as ComplaintSeverity)}
                className="nb-input nb-input-sm"
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
          </div>

          <div>
<<<<<<< HEAD
            <label className="mb-1 block text-[11px] font-medium text-[var(--ink-secondary)]">
              Reporter role
            </label>
=======
            <label htmlFor="complaint-role" className="mb-1 block text-[12px] font-medium">Your role</label>
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
            <input
              id="complaint-role"
              required
              value={reporterRole}
              onChange={(e) => setReporterRole(e.target.value)}
<<<<<<< HEAD
              placeholder="Summer 2026 Applicant"
              className="input py-1.5 text-[12px]"
=======
              placeholder="e.g. Summer 2026 Applicant"
              className="nb-input nb-input-sm"
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
            />
          </div>

          <div>
<<<<<<< HEAD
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

=======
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
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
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
<<<<<<< HEAD
            <div key={c.id} className="px-6 py-4">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-[var(--ink-primary)]">
                  {CATEGORIES.find((x) => x.value === c.category)?.label ??
                    c.category}
=======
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
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
                </span>
                <span
                  className={`font-mono rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${SEVERITY_STYLE[c.severity]}`}
                >
                  {c.severity}
                </span>
              </div>
<<<<<<< HEAD
              <p className="text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                {c.summary}
              </p>
              <p className="font-mono mt-1.5 text-[11px] text-[var(--ink-muted)]">
                {c.reporterRole}
              </p>
            </div>
=======
              <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">{c.summary}</p>
              <p className="font-mono-tabular mt-2 text-[11px] text-[var(--ink-muted)]">
                {c.reporterRole} · {formatDate(c.createdAt)}
              </p>
            </article>
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
          ))
        )}
      </div>
    </div>
  );
}
