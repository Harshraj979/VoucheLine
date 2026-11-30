import type { Metadata } from "next";
import Link from "next/link";
import { Shield, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Methodology — How Vouchline scores organizations | Vouchline",
  description:
    "The five verification pillars, their weights, and the verdict bands used to evaluate organizations offering internships.",
};

const FRAUNCES = {
  fontFamily: "var(--font-fraunces), Georgia, 'Times New Roman', serif",
} as const;

const PILLARS: {
  num: string;
  name: string;
  weight: string;
  checks: string[];
  note: string;
}[] = [
  {
    num: "01",
    name: "Company registration",
    weight: "25 pts",
    checks: [
      "Registration number is present and well-formed for its jurisdiction.",
      "Status is ACTIVE (full credit), PENDING (partial), or STRUCK_OFF / UNVERIFIED (no credit, and struck-off is a critical flag).",
      "Incorporation age: older, established entities score higher; entities incorporated this year score lowest.",
    ],
    note: "A registration number alone is never proof — it is a signal that must agree with the other pillars.",
  },
  {
    num: "02",
    name: "Website & domain signals",
    weight: "20 pts",
    checks: [
      "The site is reachable and served over HTTPS.",
      "The recruiter's email domain matches the company's domain (free webmail scores nothing and is flagged).",
      "Domain age: long-lived domains score higher; recently registered domains are flagged.",
    ],
    note: "Website signals are probed live by the server at evaluation time — they are never taken from the submitter's word.",
  },
  {
    num: "03",
    name: "Role brief & offer audit",
    weight: "25 pts",
    checks: [
      "Red flags: upfront fees, security deposits, guaranteed-placement claims, messaging-app-only screening, commission-only / referral schemes.",
      "An explicitly unpaid role is penalised unless academic credit is disclosed.",
      "Positive signals: structured mentorship, named tools and deliverables, disclosed stipend, and a realistic duration.",
    ],
    note: "The brief is audited as written — including the title — so paraphrasing a fee demand does not hide it.",
  },
  {
    num: "04",
    name: "Complaint patterns",
    weight: "20 pts",
    checks: [
      "Verified complaints deduct points by severity: LOW −1, MEDIUM −3, HIGH −6, CRITICAL −9.",
      "A repeated complaint category is flagged as a recurring pattern and deducts extra points.",
      "Two CRITICAL complaints flag the organization outright — a single one alone does not.",
    ],
    note: "Complaints are logged as pending review and the dossier is re-scored immediately. Duplicate reports of the same incident are rejected.",
  },
  {
    num: "05",
    name: "Physical & digital presence",
    weight: "10 pts",
    checks: [
      "A plausible office address is listed.",
      "A LinkedIn company profile is provided (host must be linkedin.com, company path).",
    ],
    note: "Presence is the weakest pillar by design — an address and a profile are easy to claim, so they can only add 10 points.",
  },
];

const VERDICT_BANDS: { label: string; range: string; color: string }[] = [
  { label: "Verified", range: "75–100", color: "var(--positive)" },
  { label: "Caution", range: "45–74", color: "var(--warn)" },
  { label: "Flagged", range: "Below 45", color: "var(--negative)" },
];

export default function MethodologyPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-page)]">
      <header className="border-b border-[var(--hairline)] bg-[var(--bg-card)]">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-[var(--ink-primary)]" strokeWidth={1.75} />
            <span
              className="text-[18px] font-semibold"
              style={{ ...FRAUNCES, letterSpacing: "-0.02em" }}
            >
              Vouchline
            </span>
          </div>
          <Link href="/" className="btn-ghost">
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            Registry
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[800px] px-6 py-12">
        <p className="font-mono-tabular mb-3 text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          Methodology
        </p>
        <h1
          className="text-[36px] font-semibold leading-none"
          style={{ ...FRAUNCES, letterSpacing: "-0.02em" }}
        >
          How an organization gets its verdict
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
          Every evaluation runs the same five-pillar audit. The pillars add
          up to 100 points, and the total maps to a verdict — but a critical
          red flag can flag an organization no matter how high it scores.
          Nothing here is a legal determination; it is a risk signal built
          from the evidence available at evaluation time.
        </p>

        {/* Verdict bands — words in the verdict colours, hairline dividers */}
        <section
          aria-label="Verdict bands"
          className="mt-10 grid grid-cols-1 gap-6 border-y border-[var(--hairline)] py-6 sm:grid-cols-3 sm:divide-x sm:divide-[var(--hairline)]"
        >
          {VERDICT_BANDS.map((b) => (
            <div key={b.label} className="sm:px-6 sm:first:pl-0 sm:last:pr-0">
              <p
                className="text-[22px] font-semibold leading-none"
                style={{ ...FRAUNCES, letterSpacing: "-0.02em", color: b.color }}
              >
                {b.label}
              </p>
              <p className="font-mono-tabular mt-2 text-[12px] text-[var(--ink-muted)]">
                {b.range} points
              </p>
            </div>
          ))}
        </section>
        <p className="mt-4 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
          A critical flag — a struck-off registration, an upfront-fee demand,
          a commission-only referral scheme, or a verified CRITICAL complaint —
          sets the verdict to <strong>Flagged</strong> even if the total is
          above 45.
        </p>

        {/* Pillars — numbered sections, hairline dividers */}
        <div className="mt-12">
          {PILLARS.map((p) => (
            <section key={p.num} aria-label={p.name} className="border-t border-[var(--hairline)] py-8 first:border-t-0 first:pt-0">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-mono-tabular text-[13px] font-semibold text-[var(--accent)]">
                  {p.num}
                </span>
                <h2
                  className="text-[20px] font-semibold"
                  style={{ ...FRAUNCES, letterSpacing: "-0.02em" }}
                >
                  {p.name}
                </h2>
                <span className="font-mono-tabular ml-auto text-[12px] text-[var(--ink-muted)]">
                  {p.weight}
                </span>
              </div>
              <ul className="mt-4 space-y-2">
                {p.checks.map((c) => (
                  <li key={c} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--ink-primary)]" aria-hidden="true" />
                    {c}
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-[var(--hairline)] pt-3 text-[12px] leading-relaxed text-[var(--ink-muted)]">
                {p.note}
              </p>
            </section>
          ))}
        </div>

        {/* Complaint moderation + limits */}
        <section aria-label="Complaints and limits" className="border-t border-[var(--hairline)] py-8">
          <h2
            className="text-[20px] font-semibold"
            style={{ ...FRAUNCES, letterSpacing: "-0.02em" }}
          >
            Complaints, re-evaluation &amp; limits
          </h2>
          <ul className="mt-4 space-y-2 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--ink-primary)]" aria-hidden="true" />
              Complaints are logged as pending review and the dossier is re-scored immediately. Duplicate reports of the same incident are rejected, and a repeated category counts as a recurring pattern.
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--ink-primary)]" aria-hidden="true" />
              Scores are a snapshot at evaluation time. Use “Re-run evaluation” on a dossier to re-probe the website and re-score from the org&apos;s current inputs.
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--ink-primary)]" aria-hidden="true" />
              Vouchline checks public signals — registration records, website behaviour, the role brief, and reported complaints. It cannot confirm private facts such as bank accounts or employment contracts.
            </li>
          </ul>
        </section>

        <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--hairline)] pt-8">
          <Link href="/organizations/new" className="btn-primary">
            Evaluate an organization
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-[var(--hairline)] bg-transparent px-5 py-2.5 text-[14px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-raised)]"
          >
            Back to registry
          </Link>
        </div>
      </main>
    </div>
  );
}
