"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Building2, Briefcase } from "lucide-react";
import type { OrganizationInput, RegistrationStatus } from "@/lib/types";

export function NewOrgForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [jurisdiction, setJurisdiction] = useState("");
  const [incorporationYear, setIncorporationYear] = useState("");
  const [registrationStatus, setRegistrationStatus] =
    useState<RegistrationStatus>("ACTIVE");
  const [contactEmail, setContactEmail] = useState("");
  const [internshipTitle, setInternshipTitle] = useState("");
  const [internshipDescription, setInternshipDescription] = useState("");
  const [stipendMonthly, setStipendMonthly] = useState("");
  const [durationWeeks, setDurationWeeks] = useState("");
  const [officeAddress, setOfficeAddress] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const body: Partial<OrganizationInput> = {
        name,
        websiteUrl,
        registrationNumber,
        jurisdiction,
        incorporationYear: incorporationYear
          ? Number(incorporationYear)
          : undefined,
        registrationStatus,
        contactEmail,
        internshipTitle,
        internshipDescription,
        stipendMonthly: stipendMonthly || "Undisclosed",
        durationWeeks: durationWeeks ? Number(durationWeeks) : undefined,
        officeAddress,
        linkedinUrl,
      };

      const res = await fetch("/api/organizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Evaluation failed");
        setSubmitting(false);
        return;
      }

      router.push(`/organizations/${data.organization.id}`);
    } catch {
      setError("Network error while evaluating organization");
      setSubmitting(false);
    }
  }

  return (
    <div className="content-area">
      {/* Top bar */}
      <header className="top-bar">
        <Link href="/" className="btn-ghost text-[13px]">
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
          Registry
        </Link>
        <div className="mx-3 h-4 w-px bg-[var(--hairline)]" />
        <span className="text-[13px] font-medium text-[var(--ink-primary)]">
          New Audit
        </span>
      </header>

      <div className="page-content" style={{ maxWidth: 800 }}>
        <div className="mb-7">
          <h1
            className="text-[22px] font-semibold text-[var(--ink-primary)]"
            style={{ letterSpacing: "-0.01em" }}
          >
            Evaluate organization
          </h1>
          <p className="mt-1.5 text-[13px] text-[var(--ink-muted)]">
            Run a 5-pillar verification audit: corporate registration, website
            signals, role quality, complaint history, and stipend disclosure.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Company identity */}
          <div className="card overflow-hidden">
            <div className="flex items-center gap-2.5 border-b border-[var(--hairline)] bg-[var(--bg-raised)] px-6 py-4">
              <Building2
                className="h-4 w-4"
                style={{ color: "var(--accent)" }}
                strokeWidth={1.75}
              />
              <h2 className="text-[13px] font-semibold text-[var(--ink-primary)]">
                Company Identity
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="org-name" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Organization name{" "}
                  <span style={{ color: "var(--negative)" }}>*</span>
                </label>
                <input id="org-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Kestrel Ledger Systems"
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="website-url" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Website URL
                </label>
                <input id="website-url" type="url" required
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Recruiter email
                </label>
                <input id="contact-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="talent@company.com"
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="registration-number" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Registration ID
                </label>
                <input id="registration-number"
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  placeholder="U72900KA2019PTC124812"
                  className="input font-mono"
                />
              </div>
              <div>
                <label htmlFor="jurisdiction" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Jurisdiction
                </label>
                <input id="jurisdiction"
                  value={jurisdiction}
                  onChange={(e) => setJurisdiction(e.target.value)}
                  placeholder="Delaware / MCA India / UK"
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="registration-status" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Registration status
                </label>
                <select id="registration-status"
                  value={registrationStatus}
                  onChange={(e) =>
                    setRegistrationStatus(e.target.value as RegistrationStatus)
                  }
                  className="input"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="PENDING">Pending</option>
                  <option value="UNVERIFIED">Unverified</option>
                  <option value="STRUCK_OFF">Struck off</option>
                </select>
              </div>
              <div>
                <label htmlFor="incorporation-year" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Incorporation year
                </label>
                <input id="incorporation-year"
                  type="number"
                  min={1900}
                  max={new Date().getFullYear()}
                  value={incorporationYear}
                  onChange={(e) => setIncorporationYear(e.target.value)}
                  placeholder="2021"
                  className="input font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="office-address" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Office address
                </label>
                <input id="office-address"
                  value={officeAddress}
                  onChange={(e) => setOfficeAddress(e.target.value)}
                  placeholder="Street, city, postal code"
                  className="input"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="linkedin-url" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  LinkedIn company URL
                </label>
                <input id="linkedin-url" type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/company/..."
                  className="input"
                />
              </div>
            </div>
          </div>

          {/* Internship role */}
          <div className="card overflow-hidden">
            <div className="flex items-center gap-2.5 border-b border-[var(--hairline)] bg-[var(--bg-raised)] px-6 py-4">
              <Briefcase
                className="h-4 w-4"
                style={{ color: "var(--accent)" }}
                strokeWidth={1.75}
              />
              <h2 className="text-[13px] font-semibold text-[var(--ink-primary)]">
                Internship Role
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="internship-title" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Role title{" "}
                  <span style={{ color: "var(--negative)" }}>*</span>
                </label>
                <input id="internship-title"
                  required
                  value={internshipTitle}
                  onChange={(e) => setInternshipTitle(e.target.value)}
                  placeholder="Backend Engineering Intern"
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="stipend-monthly" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Monthly stipend
                </label>
                <input id="stipend-monthly"
                  value={stipendMonthly}
                  onChange={(e) => setStipendMonthly(e.target.value)}
                  placeholder="₹15,000 / mo or Unpaid"
                  className="input font-mono"
                />
              </div>
              <div>
                <label htmlFor="duration-weeks" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Duration (weeks)
                </label>
                <input id="duration-weeks"
                  type="number"
                  min={1}
                  max={52}
                  value={durationWeeks}
                  onChange={(e) => setDurationWeeks(e.target.value)}
                  placeholder="12"
                  className="input font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="internship-description" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Role description{" "}
                  <span style={{ color: "var(--negative)" }}>*</span>
                </label>
                <textarea id="internship-description"
                  required
                  rows={5}
                  value={internshipDescription}
                  onChange={(e) => setInternshipDescription(e.target.value)}
                  placeholder="Paste the complete listing, compensation terms, and application instructions"
                  className="input resize-none"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-[var(--negative-border)] bg-[var(--negative-bg)] px-4 py-3 text-[13px] text-[var(--negative)]">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pb-4">
            <Link href="/" className="btn-ghost">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
            >
              {submitting ? "Evaluating..." : "Run Verification"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
