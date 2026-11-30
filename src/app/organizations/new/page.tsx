import { cookies } from "next/headers";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { NewOrgForm } from "@/components/NewOrgForm";
import { Sidebar } from "@/components/Sidebar";

export const dynamic = "force-dynamic";

<<<<<<< HEAD
export default async function NewOrgPage() {
  let userName = "Admin";
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (token) {
      const payload = await verifyToken(token);
      userName = payload.name;
    }
  } catch {}

  return (
    <div className="app-shell">
      <Sidebar userName={userName} />
      <NewOrgForm />
=======
const CURRENT_YEAR = new Date().getFullYear();

const PILLARS: { num: string; name: string; weight: string; checks: string }[] = [
  { num: "01", name: "Company registration", weight: "25 pts", checks: "Registry number format, active status, incorporation age." },
  { num: "02", name: "Website & domain signals", weight: "20 pts", checks: "HTTPS, corporate email match, domain age, live site." },
  { num: "03", name: "Role brief & offer audit", weight: "25 pts", checks: "Fee demands, guaranteed-job claims, mentorship, stipend disclosure." },
  { num: "04", name: "Complaint patterns", weight: "20 pts", checks: "Verified complaints by severity and recurring patterns." },
  { num: "05", name: "Physical & digital presence", weight: "10 pts", checks: "Office address and LinkedIn company profile." },
];

export default function NewOrgPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [jurisdiction, setJurisdiction] = useState("");
  const [incorporationYear, setIncorporationYear] = useState("");
  const [registrationStatus, setRegistrationStatus] = useState<RegistrationStatus>("ACTIVE");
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

        {/* How scoring works */}
        <section aria-label="How scoring works" className="nb-card mb-8 p-5 shadow-[2px_2px_0_var(--ink-primary)]">
          <h2 className="font-display text-[16px] font-bold">How scoring works</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
            Five pillars add up to 100 points.{" "}
            <span className="font-mono-tabular text-[12px]">
              75+ Verified · 45–74 Caution · below 45 Flagged
            </span>
          </p>
          <ul className="mt-4 space-y-2">
            {PILLARS.map((p) => (
              <li key={p.num} className="flex items-start gap-3 text-[13px]">
                <span className="font-mono-tabular shrink-0 text-[12px] font-semibold text-[var(--accent)]">
                  {p.num}
                </span>
                <span>
                  <strong>{p.name}</strong>{" "}
                  <span className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
                    — {p.weight}
                  </span>
                  <span className="block text-[var(--ink-secondary)]">{p.checks}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12px] text-[var(--ink-muted)]">
            A single critical red flag (for example a struck-off registration
            or an upfront-fee demand) flags the organization regardless of
            its total. Full details:{" "}
            <Link href="/methodology" className="text-[var(--accent)] hover:underline">
              Methodology
            </Link>
          </p>
        </section>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Company identity */}
          <fieldset className="nb-card overflow-hidden shadow-[2px_2px_0_var(--ink-primary)]">
            <div className="border-b-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-raised)] px-5 py-4">
              <legend className="text-[14px] font-semibold">Company identity</legend>
            </div>
            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="org-name" className="mb-1.5 block text-[13px] font-medium">Organization name</label>
                <input id="org-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Kestrel Ledger Systems" className="nb-input" />
              </div>
              <div>
                <label htmlFor="org-website" className="mb-1.5 block text-[13px] font-medium">Website URL</label>
                <input id="org-website" type="url" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="https://example.com" className="nb-input" />
              </div>
              <div>
                <label htmlFor="org-email" className="mb-1.5 block text-[13px] font-medium">Recruiter email</label>
                <input id="org-email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="talent@company.com" className="nb-input" />
              </div>
              <div>
                <label htmlFor="org-reg-number" className="mb-1.5 block text-[13px] font-medium">Registration ID</label>
                <input id="org-reg-number" value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)} placeholder="U72900KA2019PTC124812" className="nb-input nb-input-mono" />
              </div>
              <div>
                <label htmlFor="org-jurisdiction" className="mb-1.5 block text-[13px] font-medium">Jurisdiction</label>
                <input id="org-jurisdiction" value={jurisdiction} onChange={(e) => setJurisdiction(e.target.value)} placeholder="Delaware / MCA India / UK" className="nb-input" />
              </div>
              <div>
                <label htmlFor="org-reg-status" className="mb-1.5 block text-[13px] font-medium">Registration status</label>
                <select id="org-reg-status" value={registrationStatus} onChange={(e) => setRegistrationStatus(e.target.value as RegistrationStatus)} className="nb-input">
                  <option value="ACTIVE">Active</option>
                  <option value="PENDING">Pending</option>
                  <option value="UNVERIFIED">Unverified</option>
                  <option value="STRUCK_OFF">Struck off</option>
                </select>
              </div>
              <div>
                <label htmlFor="org-inc-year" className="mb-1.5 block text-[13px] font-medium">Incorporation year</label>
                <input
                  id="org-inc-year" type="number" required min={1900} max={CURRENT_YEAR}
                  value={incorporationYear} onChange={(e) => setIncorporationYear(e.target.value)}
                  placeholder="2021" className="nb-input nb-input-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="org-address" className="mb-1.5 block text-[13px] font-medium">Office address</label>
                <input id="org-address" value={officeAddress} onChange={(e) => setOfficeAddress(e.target.value)} placeholder="Street, city, postal code" className="nb-input" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="org-linkedin" className="mb-1.5 block text-[13px] font-medium">LinkedIn company URL</label>
                <input id="org-linkedin" type="url" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/company/..." className="nb-input" />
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
                <label htmlFor="org-role-title" className="mb-1.5 block text-[13px] font-medium">Role title</label>
                <input id="org-role-title" required value={internshipTitle} onChange={(e) => setInternshipTitle(e.target.value)} placeholder="Backend Engineering Intern" className="nb-input" />
              </div>
              <div>
                <label htmlFor="org-stipend" className="mb-1.5 block text-[13px] font-medium">Monthly stipend</label>
                <input id="org-stipend" value={stipendMonthly} onChange={(e) => setStipendMonthly(e.target.value)} placeholder="$1,500 / mo or Unpaid" className="nb-input nb-input-mono" />
              </div>
              <div>
                <label htmlFor="org-duration" className="mb-1.5 block text-[13px] font-medium">Duration (weeks)</label>
                <input
                  id="org-duration" type="number" required min={1} max={52}
                  value={durationWeeks} onChange={(e) => setDurationWeeks(e.target.value)}
                  placeholder="12" className="nb-input nb-input-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="org-description" className="mb-1.5 block text-[13px] font-medium">Full role description</label>
                <p className="mb-2 text-[12px] text-[var(--ink-muted)]" id="org-description-hint">Paste the complete job listing including application instructions and compensation terms</p>
                <textarea
                  id="org-description" required rows={6} aria-describedby="org-description-hint"
                  value={internshipDescription} onChange={(e) => setInternshipDescription(e.target.value)}
                  placeholder="Describe the role, stack, deliverables, mentorship, and any application requirements..."
                  className="nb-input resize-none"
                />
              </div>
            </div>
          </fieldset>

          {error && (
            <p role="alert" className="rounded-lg border border-[#dc2626]/30 bg-[#fef2f2] px-4 py-3 text-[13px] text-[#dc2626]">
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
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
    </div>
  );
}
