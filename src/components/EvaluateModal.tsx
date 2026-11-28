"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { OrganizationRecord, RegistrationStatus } from "@/lib/types";

interface EvaluateModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (org: OrganizationRecord) => void;
}

export function EvaluateModal({
  open,
  onClose,
  onCreated,
}: EvaluateModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [jurisdiction, setJurisdiction] = useState("");
  const [incorporationYear, setIncorporationYear] = useState("2021");
  const [registrationStatus, setRegistrationStatus] =
    useState<RegistrationStatus>("ACTIVE");
  const [contactEmail, setContactEmail] = useState("");
  const [internshipTitle, setInternshipTitle] = useState("");
  const [internshipDescription, setInternshipDescription] = useState("");
  const [stipendMonthly, setStipendMonthly] = useState("");
  const [durationWeeks, setDurationWeeks] = useState("12");
  const [officeAddress, setOfficeAddress] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/organizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          websiteUrl,
          registrationNumber,
          jurisdiction,
          incorporationYear: incorporationYear ? Number(incorporationYear) : null,
          registrationStatus,
          contactEmail,
          internshipTitle,
          internshipDescription,
          stipendMonthly: stipendMonthly || "Undisclosed",
          durationWeeks: durationWeeks ? Number(durationWeeks) : null,
          officeAddress,
          linkedinUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Evaluation failed");
        setSubmitting(false);
        return;
      }

      onCreated(data.organization);
      setName("");
      setWebsiteUrl("");
      setRegistrationNumber("");
      setJurisdiction("");
      setContactEmail("");
      setInternshipTitle("");
      setInternshipDescription("");
      setStipendMonthly("");
      setOfficeAddress("");
      setLinkedinUrl("");
      onClose();
    } catch {
      setError("Network error while evaluating organization");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f1b16]/45 p-4">
      <div className="nb-card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6 shadow-[4px_4px_0_#1f1b16]">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--hairline)] pb-4">
          <div>
            <h2 className="font-display text-[22px] font-bold leading-tight">
              Evaluate organization
            </h2>
            <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
              Run a 5-pillar verification audit across corporate registration,
              live website signals, and role description terms
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="nb-button-secondary p-2"
            aria-label="Close evaluation dialog"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium">
                Organization name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Kestrel Ledger Systems"
                className="w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium">
                Website URL
              </label>
              <input
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium">
                Registration ID (CIN / EIN / Co. No)
              </label>
              <input
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                placeholder="U72900KA2019PTC124812"
                className="font-mono-tabular w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2 text-[13px] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium">
                Registration status
              </label>
              <select
                value={registrationStatus}
                onChange={(e) =>
                  setRegistrationStatus(e.target.value as RegistrationStatus)
                }
                className="w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]"
              >
                <option value="ACTIVE">Active</option>
                <option value="PENDING">Pending</option>
                <option value="UNVERIFIED">Unverified</option>
                <option value="STRUCK_OFF">Struck off</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium">
                Jurisdiction
              </label>
              <input
                value={jurisdiction}
                onChange={(e) => setJurisdiction(e.target.value)}
                placeholder="Delaware / MCA India / UK"
                className="w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium">
                  Incorp. year
                </label>
                <input
                  type="number"
                  value={incorporationYear}
                  onChange={(e) => setIncorporationYear(e.target.value)}
                  placeholder="2021"
                  className="font-mono-tabular w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium">
                  Weeks
                </label>
                <input
                  type="number"
                  value={durationWeeks}
                  onChange={(e) => setDurationWeeks(e.target.value)}
                  placeholder="12"
                  className="font-mono-tabular w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium">
                Recruiter email
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="talent@company.com"
                className="w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium">
                Monthly stipend
              </label>
              <input
                value={stipendMonthly}
                onChange={(e) => setStipendMonthly(e.target.value)}
                placeholder="$1,500 / mo or Unpaid"
                className="w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium">
              Internship role title
            </label>
            <input
              required
              value={internshipTitle}
              onChange={(e) => setInternshipTitle(e.target.value)}
              placeholder="Backend Engineering Intern"
              className="w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium">
              Internship description text
            </label>
            <textarea
              required
              rows={3}
              value={internshipDescription}
              onChange={(e) => setInternshipDescription(e.target.value)}
              placeholder="Paste the full role description, compensation terms, and application instructions"
              className="w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium">
                Office address
              </label>
              <input
                value={officeAddress}
                onChange={(e) => setOfficeAddress(e.target.value)}
                placeholder="Street, city, postal code"
                className="w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium">
                LinkedIn company URL
              </label>
              <input
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/company/..."
                className="w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2 text-[14px] outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-[#dc2626] bg-[#fef2f2] px-3 py-2 text-[13px] text-[#dc2626]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-[var(--hairline)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="nb-button-secondary px-4 py-2 text-[14px] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="nb-button-primary px-5 py-2 text-[14px] font-medium disabled:opacity-60"
            >
              {submitting ? "Evaluating signals..." : "Run verification"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
