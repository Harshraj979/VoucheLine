"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Shield, ArrowLeft } from "lucide-react";
import type { OrganizationInput, RegistrationStatus } from "@/lib/types";

export default function NewOrgPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [jurisdiction, setJurisdiction] = useState("");
  const [incorporationYear, setIncorporationYear] = useState("2021");
  const [registrationStatus, setRegistrationStatus] = useState<RegistrationStatus>("ACTIVE");
  const [contactEmail, setContactEmail] = useState("");
  const [internshipTitle, setInternshipTitle] = useState("");
  const [internshipDescription, setInternshipDescription] = useState("");
  const [stipendMonthly, setStipendMonthly] = useState("");
  const [durationWeeks, setDurationWeeks] = useState("12");
  const [officeAddress, setOfficeAddress] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const body: Partial<OrganizationInput> = {
        name, websiteUrl, registrationNumber, jurisdiction,
        incorporationYear: incorporationYear ? Number(incorporationYear) : undefined,
        registrationStatus, contactEmail, internshipTitle, internshipDescription,
        stipendMonthly: stipendMonthly || "Undisclosed",
        durationWeeks: durationWeeks ? Number(durationWeeks) : undefined,
        officeAddress, linkedinUrl,
      };

      const res = await fetch("/api/organizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) { setError(data.error || "Evaluation failed"); setSubmitting(false); return; }

      router.push(`/organizations/${data.organization.id}`);
    } catch {
      setError("Network error while evaluating");
      setSubmitting(false);
    }
  }

  const inputCls = "w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2.5 text-[14px] outline-none focus:border-[var(--accent)]";
  const monoInputCls = `${inputCls} font-mono-tabular text-[13px]`;

  return (
    <div className="min-h-screen bg-[var(--bg-page)]">
      <header className="sticky top-0 z-30 border-b-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-card)]">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-[6px] border-[1.5px] border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#fdfbf7]">
              <Shield className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <span className="font-display text-[18px] font-extrabold tracking-tight">Vouchline</span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-raised)] px-3 py-1.5 text-[13px] font-medium hover:bg-[#e6dfd2]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            Registry
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[800px] px-6 py-10">
        <div className="mb-8">
          <p className="font-mono-tabular mb-2 text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
            New evaluation
          </p>
          <h1 className="font-display text-[32px] font-extrabold leading-none tracking-[-0.025em]">
            Evaluate organization
          </h1>
          <p className="mt-3 text-[15px] text-[var(--ink-secondary)]">
            Run a 5-pillar verification audit. The engine scores registration
            status, live website signals, role description terms, and existing complaint history.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Company identity */}
          <fieldset className="nb-card overflow-hidden shadow-[2px_2px_0_var(--ink-primary)]">
            <div className="border-b-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-raised)] px-5 py-4">
              <legend className="text-[14px] font-semibold">Company identity</legend>
            </div>
            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[13px] font-medium">Organization name</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Kestrel Ledger Systems" className={inputCls} />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium">Website URL</label>
                <input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="https://example.com" className={inputCls} />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium">Recruiter email</label>
                <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="talent@company.com" className={inputCls} />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium">Registration ID</label>
                <input value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)} placeholder="U72900KA2019PTC124812" className={monoInputCls} />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium">Jurisdiction</label>
                <input value={jurisdiction} onChange={(e) => setJurisdiction(e.target.value)} placeholder="Delaware / MCA India / UK" className={inputCls} />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium">Registration status</label>
                <select value={registrationStatus} onChange={(e) => setRegistrationStatus(e.target.value as RegistrationStatus)} className={inputCls}>
                  <option value="ACTIVE">Active</option>
                  <option value="PENDING">Pending</option>
                  <option value="UNVERIFIED">Unverified</option>
                  <option value="STRUCK_OFF">Struck off</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium">Incorporation year</label>
                <input type="number" value={incorporationYear} onChange={(e) => setIncorporationYear(e.target.value)} placeholder="2021" className={monoInputCls} />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[13px] font-medium">Office address</label>
                <input value={officeAddress} onChange={(e) => setOfficeAddress(e.target.value)} placeholder="Street, city, postal code" className={inputCls} />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[13px] font-medium">LinkedIn company URL</label>
                <input value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/company/..." className={inputCls} />
              </div>
            </div>
          </fieldset>

          {/* Role details */}
          <fieldset className="nb-card overflow-hidden shadow-[2px_2px_0_var(--ink-primary)]">
            <div className="border-b-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-raised)] px-5 py-4">
              <legend className="text-[14px] font-semibold">Internship role</legend>
            </div>
            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[13px] font-medium">Role title</label>
                <input required value={internshipTitle} onChange={(e) => setInternshipTitle(e.target.value)} placeholder="Backend Engineering Intern" className={inputCls} />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium">Monthly stipend</label>
                <input value={stipendMonthly} onChange={(e) => setStipendMonthly(e.target.value)} placeholder="$1,500 / mo or Unpaid" className={monoInputCls} />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium">Duration (weeks)</label>
                <input type="number" value={durationWeeks} onChange={(e) => setDurationWeeks(e.target.value)} placeholder="12" className={monoInputCls} />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[13px] font-medium">Full role description</label>
                <p className="mb-2 text-[12px] text-[var(--ink-muted)]">Paste the complete job listing including application instructions and compensation terms</p>
                <textarea required rows={6} value={internshipDescription} onChange={(e) => setInternshipDescription(e.target.value)} placeholder="Describe the role, stack, deliverables, mentorship, and any application requirements..." className={`${inputCls} resize-none`} />
              </div>
            </div>
          </fieldset>

          {error && (
            <p className="rounded-lg border border-[#dc2626]/30 bg-[#fef2f2] px-4 py-3 text-[13px] text-[#dc2626]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3">
            <Link href="/" className="nb-button-secondary px-5 py-2.5 text-[14px] font-medium">
              Cancel
            </Link>
            <button type="submit" disabled={submitting} className="nb-button-primary px-6 py-2.5 text-[14px] font-medium">
              {submitting ? "Running verification..." : "Run verification"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
