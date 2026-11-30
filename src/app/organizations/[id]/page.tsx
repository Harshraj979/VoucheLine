import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getOrganizationById } from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { VerdictStamp } from "@/components/VerdictStamp";
import { ComplaintSection, DossierActions } from "@/components/ComplaintSection";
import { Sidebar } from "@/components/Sidebar";
import type { VerificationSignal } from "@/lib/types";

const FRAUNCES = {
  fontFamily: "var(--font-fraunces), Georgia, 'Times New Roman', serif",
} as const;

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Harsh's page imported `safeHttpUrl` from `@/lib/verifier`, but the
 * merged verifier does not export it — so the same http(s)-only check
 * lives here instead. Only http/https links are ever rendered.
 */
function safeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export const dynamic = "force-dynamic";

const PILLAR_NUMBERS: Record<string, string> = {
  registration: "01",
  website: "02",
  description: "03",
  complaints: "04",
  presence: "05",
};

const STATUS_COLOR: Record<string, string> = {
  pass: "var(--positive)",
  warn: "var(--warn)",
  fail: "var(--negative)",
};

function SignalRow({ sig, index }: { sig: VerificationSignal; index: number }) {
  const pct = Math.round((sig.points / sig.maxPoints) * 100);
  const color = STATUS_COLOR[sig.status] ?? "var(--ink-muted)";
  const statusWord = sig.status === "pass" ? "PASS" : sig.status === "warn" ? "WATCH" : "FAIL";
  const num = PILLAR_NUMBERS[sig.category] ?? String(index + 1).padStart(2, "0");

  return (
    <div className="py-4 first:pt-0 last:pb-0">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[13px] font-semibold text-[var(--ink-primary)]">
          <span className="font-mono-tabular mr-2 text-[11px] text-[var(--ink-muted)]">
            {num}
          </span>
          {sig.label}
        </p>
        <p
          className="font-mono-tabular shrink-0 text-[11px] uppercase tracking-[0.08em]"
          style={{ color }}
        >
          {sig.points}/{sig.maxPoints} · {statusWord}
        </p>
      </div>
      <div className="mt-2.5 h-[3px] w-full bg-[var(--bg-raised)]">
        <div
          className="h-full transition-[width] duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <p className="mt-2 text-[12px] leading-relaxed text-[var(--ink-muted)]">{sig.detail}</p>
    </div>
  );
}

/** Radial score gauge — thin verdict-coloured arc on a hairline track. */
function ScoreGauge({ score, verdict }: { score: number; verdict: string }) {
  const color =
    verdict === "VERIFIED" ? "var(--positive)" :
    verdict === "CAUTION" ? "var(--warn)" : "var(--negative)";
  const r = 52;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.max(0, Math.min(100, score)) / 100);
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[132px] w-[132px]">
        <svg width="132" height="132" viewBox="0 0 132 132" role="img" aria-label={`Score ${score} out of 100`}>
          <circle cx="66" cy="66" r={r} fill="none" stroke="var(--hairline)" strokeWidth="6" />
          <circle
            cx="66" cy="66" r={r} fill="none" stroke={color} strokeWidth="6"
            strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset}
            transform="rotate(-90 66 66)"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-[40px] font-semibold leading-none"
            style={{ ...FRAUNCES, letterSpacing: "-0.02em", color }}
          >
            {score}
          </span>
          <span className="mt-1 text-[11px] text-[var(--ink-muted)]">out of 100</span>
        </div>
      </div>
      <div className="font-mono-tabular mt-2 flex w-full justify-between text-[10px] text-[var(--ink-muted)]">
        <span>0</span>
        <span>45 Flagged</span>
        <span>75 Verified</span>
        <span>100</span>
      </div>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  try {
    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return { title: "Dossier not found | Vouchline" };
    }
    const org = await getOrganizationById(numericId);
    if (!org) return { title: "Dossier not found | Vouchline" };
    return {
      title: `${org.name} — ${org.verdict} · ${org.overallScore}/100 | Vouchline`,
      description: `${org.name}: ${org.internshipTitle}. Verification score ${org.overallScore}/100, verdict ${org.verdict}.`,
    };
  } catch {
    return { title: "Dossier | Vouchline" };
  }
}

export default async function OrgDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();

  let userName = "Admin";
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (token) {
      const payload = await verifyToken(token);
      userName = payload.name;
    }
  } catch {}

  let org;
  try {
    org = await getOrganizationById(numericId);
  } catch {
    org = null;
  }

  if (!org) {
    return (
      <div className="app-shell">
        <Sidebar userName={userName} />
        <div className="content-area">
          <div className="page-content flex items-center justify-center">
            <div className="max-w-md rounded-[10px] border border-[var(--hairline)] bg-[var(--bg-card)] p-8 text-center">
              <p className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                Dossier unavailable
              </p>
              <h1
                className="mt-2 text-[24px] font-semibold"
                style={{ ...FRAUNCES, letterSpacing: "-0.02em" }}
              >
                We couldn&apos;t open this dossier
              </h1>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                It may have been deleted, or the registry is temporarily
                unreachable. Please try again in a moment.
              </p>
              <Link href="/" className="btn-primary mt-5 inline-flex">
                Back to registry
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const hasRegNumber =
    Boolean(org.registrationNumber) && org.registrationNumber !== "UNVERIFIED";
  const registrationLine = [org.registrationStatus, org.jurisdiction]
    .filter(Boolean)
    .join(" · ");
  const safeWebsite = safeHttpUrl(org.websiteUrl);
  const safeLinkedin = safeHttpUrl(org.linkedinUrl);
  const facts = [
    org.incorporationYear ? `Est. ${org.incorporationYear}` : null,
    org.stipendMonthly || null,
    org.durationWeeks ? `${org.durationWeeks} weeks` : null,
  ].filter(Boolean);

  return (
    <div className="app-shell">
      <Sidebar userName={userName} />

      <div className="content-area">
        <header className="top-bar">
          <Link href="/" className="btn-ghost text-[13px]">
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            Registry
          </Link>
          <div className="mx-3 h-4 w-px bg-[var(--hairline)]" />
          <span className="truncate text-[13px] font-medium text-[var(--ink-primary)]">
            {org.name}
          </span>
          <div className="ml-auto">
            <VerdictStamp verdict={org.verdict} />
          </div>
        </header>

        <div className="page-content">
          {/* Dossier hero — editorial: kicker, Fraunces name, thin gauge */}
          <section className="border-b border-[var(--hairline)] pb-8">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                    Dossier · {org.domain}
                  </p>
                  <VerdictStamp verdict={org.verdict} size="lg" />
                </div>
                <h1
                  className="mt-4 text-[32px] font-semibold leading-tight lg:text-[40px]"
                  style={{ ...FRAUNCES, letterSpacing: "-0.02em" }}
                >
                  {org.name}
                </h1>
                <p className="mt-2 text-[14px] text-[var(--ink-secondary)]">
                  {org.internshipTitle}
                </p>
                <p className="font-mono-tabular mt-3 text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Evaluated {formatDate(org.evaluatedAt)} · Created {formatDate(org.createdAt)}
                </p>
                {facts.length > 0 && (
                  <p className="font-mono-tabular mt-3 text-[12px] text-[var(--ink-secondary)]">
                    {facts.join(" · ")}
                  </p>
                )}
                {(safeWebsite || safeLinkedin) && (
                  <div className="mt-4 flex flex-wrap gap-5">
                    {safeWebsite && (
                      <a
                        href={safeWebsite}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent)] hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                        Website
                      </a>
                    )}
                    {safeLinkedin && (
                      <a
                        href={safeLinkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent)] hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                        LinkedIn
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="flex-shrink-0">
                <ScoreGauge score={org.overallScore} verdict={org.verdict} />
                <p className="font-mono-tabular mt-3 text-center text-[11px] text-[var(--ink-muted)]">
                  75+ Verified · 45–74 Caution · &lt;45 Flagged
                </p>
              </div>
            </div>
          </section>

          {/* Two-column layout */}
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left col */}
            <div className="space-y-10 lg:col-span-7">
              {/* Verification signals — numbered list, hairline dividers */}
              <section>
                <h2
                  className="mb-2 text-[20px] font-semibold"
                  style={{ ...FRAUNCES, letterSpacing: "-0.02em" }}
                >
                  Verification signals
                </h2>
                <div className="divide-y divide-[var(--hairline)]">
                  {org.signals.map((sig, i) => (
                    <SignalRow key={sig.category} sig={sig} index={i} />
                  ))}
                </div>
              </section>

              {/* Red flags + positive indicators */}
              {(org.redFlags.length > 0 || org.positiveIndicators.length > 0) && (
                <section className="space-y-8 border-t border-[var(--hairline)] pt-8">
                  {org.redFlags.length > 0 && (
                    <div>
                      <h2 className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--negative)]">
                        Risk indicators
                      </h2>
                      <ul className="mt-3 space-y-2">
                        {org.redFlags.map((flag) => (
                          <li key={flag} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--negative)]" />
                            {flag}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {org.positiveIndicators.length > 0 && (
                    <div>
                      <h2 className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--positive)]">
                        Legitimate indicators
                      </h2>
                      <ul className="mt-3 space-y-2">
                        {org.positiveIndicators.map((ind) => (
                          <li key={ind} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--positive)]" />
                            {ind}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              )}

              {/* Role brief */}
              <section className="border-t border-[var(--hairline)] pt-8">
                <h2 className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Audited role brief
                </h2>
                <p className="mt-3 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                  {org.internshipDescription}
                </p>
              </section>
            </div>

            {/* Right col */}
            <div className="space-y-10 lg:col-span-5">
              {/* Entity record */}
              <section>
                <h2 className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Entity record
                </h2>
                <dl className="mt-2 divide-y divide-[var(--hairline)]">
                  {[
                    { label: "Domain", value: org.domain || "None", mono: true },
                    { label: "Recruiter email", value: org.contactEmail || "Not listed", mono: true },
                    { label: "Stipend", value: org.stipendMonthly || "Undisclosed", mono: true },
                    { label: "Duration", value: org.durationWeeks ? `${org.durationWeeks} weeks` : "Undisclosed", mono: true },
                    { label: "Registration", value: hasRegNumber ? org.registrationNumber : "No registration number on record", mono: true },
                    { label: "Registration status", value: registrationLine || "Not disclosed", mono: false },
                    { label: "Office", value: org.officeAddress || "Not disclosed", mono: false },
                    { label: "SSL", value: org.hasSsl ? "HTTPS enabled" : "No HTTPS", mono: true },
                  ].map(({ label, value, mono }) => (
                    <div key={label} className="flex items-start justify-between gap-4 py-3">
                      <dt className="font-mono-tabular shrink-0 text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">{label}</dt>
                      <dd className={`text-right text-[13px] text-[var(--ink-primary)] ${mono ? "font-mono-tabular" : ""}`}>
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              {/* Dossier actions — re-evaluate / delete */}
              <DossierActions organizationId={org.id} name={org.name} />

              {/* Complaints */}
              <ComplaintSection organization={org} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
