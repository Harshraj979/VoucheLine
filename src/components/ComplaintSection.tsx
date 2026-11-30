"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Trash2 } from "lucide-react";
import type {
  ComplaintCategory,
  ComplaintSeverity,
  OrganizationRecord,
} from "@/lib/types";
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

/** Severity is a mono word in the verdict colour — no chips or boxes. */
const SEVERITY_COLOR: Record<ComplaintSeverity, string> = {
  LOW: "var(--ink-muted)",
  MEDIUM: "var(--warn)",
  HIGH: "var(--negative)",
  CRITICAL: "var(--negative)",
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
    <section className="border-t border-[var(--hairline)] pt-6">
      <h2 className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
        Dossier actions
      </h2>
      <p className="mt-2 text-[12px] leading-relaxed text-[var(--ink-muted)]">
        Re-run the verification against the org&apos;s current inputs, or
        remove this dossier entirely.
      </p>
      {confirmDelete && (
        <p role="alert" className="mt-3 text-[12px] leading-relaxed text-[var(--negative)]">
          This will permanently delete the dossier for “{name}”. This cannot
          be undone.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-[12px] leading-relaxed text-[var(--negative)]">
          {error}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={handleReevaluate}
          disabled={busy !== null}
          className="btn-primary inline-flex items-center gap-1.5 disabled:opacity-55"
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />
          {busy === "reevaluate" ? "Re-evaluating…" : "Re-run evaluation"}
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={busy !== null}
          className="text-[13px] font-medium text-[var(--negative)] hover:underline disabled:opacity-55"
        >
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
            className="text-[12px] font-medium text-[var(--ink-muted)] hover:underline"
          >
            Cancel
          </button>
        )}
      </div>
    </section>
  );
}

export function ComplaintSection({
  organization,
}: {
  organization: OrganizationRecord;
}) {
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
    <section className="border-t border-[var(--hairline)] pt-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          Complaint log
          <span className="ml-2 normal-case tracking-normal">
            {complaints.length === 0
              ? "— none on record"
              : `— ${complaints.length} ${complaints.length === 1 ? "report" : "reports"}`}
          </span>
        </h2>
        <button
          type="button"
          onClick={() => setShowForm((p) => !p)}
          aria-expanded={showForm}
          className="btn-ghost py-1.5 text-[12px]"
        >
          {showForm ? "Cancel" : "Log complaint"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 space-y-4 border-t border-[var(--hairline)] pt-5"
        >
          <p className="text-[12px] leading-relaxed text-[var(--ink-muted)]">
            Complaints are logged as pending review and the dossier is
            re-scored immediately; duplicates are rejected and a single
            CRITICAL report alone does not flag an organization. See{" "}
            <a href="/methodology" className="text-[var(--accent)] hover:underline">
              how scoring works
            </a>
            .
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="complaint-category" className="font-mono-tabular mb-1.5 block text-[11px] uppercase tracking-[0.08em] text-[var(--ink-secondary)]">
                Category
              </label>
              <select
                id="complaint-category"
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
              <label htmlFor="complaint-severity" className="font-mono-tabular mb-1.5 block text-[11px] uppercase tracking-[0.08em] text-[var(--ink-secondary)]">
                Severity
              </label>
              <select
                id="complaint-severity"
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
            <label htmlFor="complaint-role" className="font-mono-tabular mb-1.5 block text-[11px] uppercase tracking-[0.08em] text-[var(--ink-secondary)]">
              Reporter role
            </label>
            <input
              id="complaint-role"
              required
              value={reporterRole}
              onChange={(e) => setReporterRole(e.target.value)}
              placeholder="Summer 2026 Applicant"
              className="input py-1.5 text-[12px]"
            />
          </div>

          <div>
            <label htmlFor="complaint-summary" className="font-mono-tabular mb-1.5 block text-[11px] uppercase tracking-[0.08em] text-[var(--ink-secondary)]">
              Summary
            </label>
            <textarea
              id="complaint-summary"
              required
              rows={3}
              minLength={10}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Describe the incident or discrepancy"
              className="input resize-none py-1.5 text-[12px]"
            />
          </div>

          {error && (
            <p role="alert" className="text-[12px] text-[var(--negative)]">{error}</p>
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

      <div className="mt-2 divide-y divide-[var(--hairline)]">
        {complaints.length === 0 ? (
          <p className="py-8 text-center text-[13px] text-[var(--ink-muted)]">
            No complaints on record
          </p>
        ) : (
          complaints.map((c) => (
            <article key={c.id} className="py-4 first:pt-2 last:pb-0">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[13px] font-semibold text-[var(--ink-primary)]">
                  <span className="font-mono-tabular mr-2 text-[11px] text-[var(--ink-muted)]">
                    #C-{c.id}
                  </span>
                  {CATEGORY_LABELS[c.category] ?? c.category}
                </p>
                <span
                  className="font-mono-tabular shrink-0 text-[11px] uppercase tracking-[0.08em]"
                  style={{ color: SEVERITY_COLOR[c.severity] }}
                >
                  {c.severity}
                </span>
              </div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-secondary)]">{c.summary}</p>
              <p className="font-mono-tabular mt-2 text-[11px] text-[var(--ink-muted)]">
                {c.reporterRole} · {formatDate(c.createdAt)}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
