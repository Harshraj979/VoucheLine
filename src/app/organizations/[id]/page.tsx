import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { getOrganizationById } from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { safeHttpUrl } from "@/lib/verifier";
import { VerdictStamp } from "@/components/VerdictStamp";
<<<<<<< HEAD
import { ComplaintSection } from "@/components/ComplaintSection";
import { Sidebar } from "@/components/Sidebar";
=======
import { ComplaintSection, DossierActions } from "@/components/ComplaintSection";
import type { VerificationSignal } from "@/lib/types";
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export const dynamic = "force-dynamic";

<<<<<<< HEAD
=======
const SIGNAL_ICONS: Record<string, string> = {
  registration: "M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z",
  website: "M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418",
  description: "M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504.504 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z",
  complaints: "M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z",
  presence: "M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z",
};

const PILLAR_NUMBERS: Record<string, string> = {
  registration: "01",
  website: "02",
  description: "03",
  complaints: "04",
  presence: "05",
};

function SignalBar({ sig, index }: { sig: VerificationSignal; index: number }) {
  const pct = Math.round((sig.points / sig.maxPoints) * 100);
  const barColor = sig.status === "pass" ? "bg-[#15803d]" : sig.status === "warn" ? "bg-[#b45309]" : "bg-[#dc2626]";
  const textColor = sig.status === "pass" ? "text-[#15803d]" : sig.status === "warn" ? "text-[#b45309]" : "text-[#dc2626]";
  const statusWord = sig.status === "pass" ? "PASS" : sig.status === "warn" ? "WATCH" : "FAIL";
  const path = SIGNAL_ICONS[sig.category];
  const num = PILLAR_NUMBERS[sig.category] ?? String(index + 1).padStart(2, "0");

  return (
    <div className="rounded-xl border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-card)] p-4 transition-shadow hover:shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--hairline)] bg-[var(--bg-raised)]">
            <svg className="h-4 w-4 text-[var(--ink-secondary)]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d={path} />
            </svg>
          </div>
          <span className="text-[13px] font-semibold">
            <span className="font-mono-tabular mr-1.5 text-[11px] text-[var(--ink-muted)]">
              {num} ·
            </span>
            {sig.label} — {sig.maxPoints} pts
          </span>
        </div>
        <span className={`font-mono-tabular text-[13px] font-semibold ${textColor}`}>
          {sig.points}/{sig.maxPoints} · {statusWord}
        </span>
      </div>
      <div className="mb-2 h-2 w-full overflow-hidden rounded-sm border border-[var(--hairline)] bg-[var(--bg-raised)]">
        <div className={`h-full transition-[width] duration-500 ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-[12px] leading-relaxed text-[var(--ink-muted)]">{sig.detail}</p>
    </div>
  );
}

/** Radial score gauge — thick verdict-coloured arc on an ink track. */
function ScoreGauge({ score, verdict }: { score: number; verdict: string }) {
  const color =
    verdict === "VERIFIED" ? "#15803d" :
    verdict === "CAUTION" ? "#b45309" : "#dc2626";
  const r = 52;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.max(0, Math.min(100, score)) / 100);
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[132px] w-[132px]">
        <svg width="132" height="132" viewBox="0 0 132 132" role="img" aria-label={`Score ${score} out of 100`}>
          <circle cx="66" cy="66" r={r} fill="none" stroke="var(--bg-raised)" strokeWidth="10" />
          <circle
            cx="66" cy="66" r={r} fill="none" stroke={color} strokeWidth="10"
            strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset}
            transform="rotate(-90 66 66)"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono-tabular text-[40px] font-semibold leading-none" style={{ color }}>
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

>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
export default async function OrgDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();

  let org;
  try {
    org = await getOrganizationById(numericId);
  } catch {
    org = null;
  }

  if (!org) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-page)] px-4">
        <div className="nb-card max-w-md p-8 text-center shadow-[3px_3px_0_var(--ink-primary)]">
          <p className="font-mono-tabular text-[12px] uppercase tracking-widest text-[var(--ink-muted)]">
            Dossier unavailable
          </p>
          <h1 className="font-display mt-2 text-[24px] font-bold">
            We couldn&apos;t open this dossier
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
            It may have been deleted, or the registry is temporarily
            unreachable. Please try again in a moment.
          </p>
          <Link href="/" className="nb-button-primary mt-5 inline-flex px-4 py-2 text-[13px] font-medium">
            Back to registry
          </Link>
        </div>
      </div>
    );
  }

<<<<<<< HEAD
  let userName = "Admin";
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (token) {
      const payload = await verifyToken(token);
      userName = payload.name;
    }
  } catch {}

  const safeWebsite = safeHttpUrl(org.websiteUrl);
  const safeLinkedin = safeHttpUrl(org.linkedinUrl);

  const scoreColor =
    org.verdict === "VERIFIED"
      ? "text-[var(--positive)]"
      : org.verdict === "CAUTION"
        ? "text-[var(--warn)]"
        : "text-[var(--negative)]";

  const barColor =
    org.verdict === "VERIFIED"
      ? "bg-[var(--positive)]"
      : org.verdict === "CAUTION"
        ? "bg-[var(--warn)]"
        : "bg-[var(--negative)]";
=======
  const verdictBg =
    org.verdict === "VERIFIED" ? "bg-[#f0fdf4] border-[#15803d]" :
    org.verdict === "CAUTION" ? "bg-[#fffbeb] border-[#b45309]" :
    "bg-[#fef2f2] border-[#dc2626]";
  const hasRegNumber =
    Boolean(org.registrationNumber) && org.registrationNumber !== "UNVERIFIED";
  const registrationLine = [org.registrationStatus, org.jurisdiction]
    .filter(Boolean)
    .join(" · ");
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354

  return (
    <div className="app-shell">
      <Sidebar userName={userName} />

      <div className="content-area">
        {/* Top bar */}
        <header className="top-bar">
          <Link
            href="/"
            className="btn-ghost text-[13px]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            Registry
          </Link>
<<<<<<< HEAD
          <div className="mx-3 h-4 w-px bg-[var(--hairline)]" />
          <span className="truncate text-[13px] font-medium text-[var(--ink-primary)]">
            {org.name}
          </span>
          <div className="ml-auto">
            <VerdictStamp verdict={org.verdict} />
=======
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 py-10">
        {/* Hero section */}
        <div className={`relative mb-8 rounded-2xl border-[1.5px] p-8 ${verdictBg}`}>
          {/* Rubber-stamp verdict, overlapping the score card corner. */}
          <div className="absolute -top-3 right-6 -rotate-2 rounded-lg border-[3px] border-double bg-[var(--bg-card)] px-3 py-1.5 shadow-[2px_2px_0_var(--ink-primary)]"
          >
            <VerdictStamp verdict={org.verdict} size="lg" />
          </div>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            {/* Left: identity */}
            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                {hasRegNumber ? (
                  <span className="font-mono-tabular rounded border border-[var(--hairline)] bg-white/70 px-2 py-0.5 text-[12px] text-[var(--ink-secondary)]">
                    {org.registrationNumber}
                  </span>
                ) : (
                  <span className="rounded border border-[var(--hairline)] bg-white/70 px-2 py-0.5 text-[12px] text-[var(--ink-muted)]">
                    No registration number on record
                  </span>
                )}
                <span className="text-[12px] text-[var(--ink-muted)]">{org.jurisdiction}</span>
              </div>
              <h1 className="font-display text-[32px] font-extrabold leading-tight tracking-[-0.02em] lg:text-[38px]">
                {org.name}
              </h1>
              <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">{org.internshipTitle}</p>
              <p className="font-mono-tabular mt-3 text-[12px] text-[var(--ink-muted)]">
                Evaluated {formatDate(org.evaluatedAt)} · Created {formatDate(org.createdAt)}
              </p>

              <div className="mt-5 flex flex-wrap gap-3 text-[13px]">
                {org.incorporationYear && (
                  <span className="rounded-md border border-[var(--hairline)] bg-white/60 px-2.5 py-1 text-[var(--ink-secondary)]">
                    Est. {org.incorporationYear}
                  </span>
                )}
                {org.stipendMonthly && (
                  <span className="font-mono-tabular rounded-md border border-[var(--hairline)] bg-white/60 px-2.5 py-1 text-[var(--ink-secondary)]">
                    {org.stipendMonthly}
                  </span>
                )}
                {org.durationWeeks && (
                  <span className="rounded-md border border-[var(--hairline)] bg-white/60 px-2.5 py-1 text-[var(--ink-secondary)]">
                    {org.durationWeeks} weeks
                  </span>
                )}
              </div>
            </div>

            {/* Right: score gauge */}
            <div className={`flex-shrink-0 rounded-xl border-[2px] p-6 ${verdictBg} shadow-[3px_3px_0_var(--ink-primary)]`}>
              <ScoreGauge score={org.overallScore} verdict={org.verdict} />
              <p className="font-mono-tabular mt-3 text-center text-[11px] text-[var(--ink-muted)]">
                75+ Verified · 45–74 Caution · &lt;45 Flagged
              </p>
            </div>
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
          </div>
        </header>

        {/* Page content */}
        <div className="page-content">
          {/* Dossier header card */}
          <div className="card mb-6 p-6">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono inline-flex items-center rounded-md border border-[var(--hairline)] bg-[var(--bg-raised)] px-2.5 py-1 text-[11px] text-[var(--ink-secondary)]">
                    {org.registrationNumber}
                  </span>
                  <span className="text-[12px] text-[var(--ink-muted)]">
                    {org.jurisdiction}
                  </span>
                </div>
                <h1
                  className="mt-3 text-[24px] font-semibold text-[var(--ink-primary)]"
                  style={{ letterSpacing: "-0.01em" }}
                >
                  {org.name}
                </h1>
                <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
                  {org.internshipTitle}
                </p>

                {(safeWebsite || safeLinkedin) && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    {safeWebsite && (
                      <a
                        href={safeWebsite}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md border border-[var(--hairline)] bg-[var(--bg-raised)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--hairline)]"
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
                        className="inline-flex items-center gap-1.5 rounded-md border border-[var(--hairline)] bg-[var(--bg-raised)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--hairline)]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                        LinkedIn
                      </a>
                    )}
                  </div>
                )}
              </div>

<<<<<<< HEAD
              {/* Score */}
              <div className="flex flex-col items-end gap-2">
                <div className="font-mono text-right">
                  <span className={`text-[42px] font-bold leading-none ${scoreColor}`}>
                    {org.overallScore}
                  </span>
                  <span className="text-[16px] text-[var(--ink-muted)]">/100</span>
                </div>
                <VerdictStamp verdict={org.verdict} size="md" />
=======
            {/* Signal breakdown */}
            <div>
              <h2 className="font-display mb-4 text-[18px] font-bold">Verification signals</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {org.signals.map((sig, i) => (
                  <SignalBar key={sig.category} sig={sig} index={i} />
                ))}
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
              </div>
            </div>

            {/* Score bar */}
            <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-raised)]">
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${barColor}`}
                style={{ width: `${org.overallScore}%` }}
              />
            </div>
          </div>

<<<<<<< HEAD
          {/* Two-column layout */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left col */}
            <div className="space-y-6 lg:col-span-7">
              {/* Signals */}
              <div className="card overflow-hidden">
                <div className="border-b border-[var(--hairline)] px-6 py-4">
                  <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
                    Verification Signals
                  </h2>
                </div>
                <div className="divide-y divide-[var(--hairline)]">
                  {org.signals.map((sig) => {
                    const pct = Math.round((sig.points / sig.maxPoints) * 100);
                    const fill =
                      sig.status === "pass"
                        ? "bg-[var(--positive)]"
                        : sig.status === "warn"
                          ? "bg-[var(--warn)]"
                          : "bg-[var(--negative)]";
                    const textColor =
                      sig.status === "pass"
                        ? "text-[var(--positive)]"
                        : sig.status === "warn"
                          ? "text-[var(--warn)]"
                          : "text-[var(--negative)]";
=======
          {/* Right column: entity record + actions + complaints */}
          <div className="space-y-6 lg:col-span-5">
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354

                    return (
                      <div key={sig.category} className="px-6 py-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-medium text-[var(--ink-primary)]">
                            {sig.label}
                          </span>
                          <span className={`font-mono text-[12px] font-semibold ${textColor}`}>
                            {sig.points}/{sig.maxPoints}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-raised)]">
                          <div
                            className={`h-full rounded-full ${fill}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="mt-1.5 text-[12px] text-[var(--ink-muted)]">
                          {sig.detail}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
<<<<<<< HEAD

              {/* Red flags + positive indicators */}
              {(org.redFlags.length > 0 || org.positiveIndicators.length > 0) && (
                <div className="card space-y-5 p-6">
                  {org.redFlags.length > 0 && (
                    <div>
                      <h2 className="mb-3 flex items-center gap-2 text-[13px] font-semibold text-[var(--negative)]">
                        <AlertCircle className="h-4 w-4" strokeWidth={1.75} />
                        Risk Indicators
                      </h2>
                      <ul className="space-y-2">
                        {org.redFlags.map((flag) => (
                          <li
                            key={flag}
                            className="rounded-lg border border-[var(--negative-border)] bg-[var(--negative-bg)] px-3.5 py-2.5 text-[12px] text-[var(--negative)]"
                          >
                            {flag}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {org.positiveIndicators.length > 0 && (
                    <div>
                      <h2 className="mb-3 flex items-center gap-2 text-[13px] font-semibold text-[var(--positive)]">
                        <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                        Legitimate Indicators
                      </h2>
                      <ul className="space-y-2">
                        {org.positiveIndicators.map((ind) => (
                          <li
                            key={ind}
                            className="rounded-lg border border-[var(--positive-border)] bg-[var(--positive-bg)] px-3.5 py-2.5 text-[12px] text-[var(--positive)]"
                          >
                            {ind}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Role brief */}
              <div className="card p-6">
                <h2 className="mb-3 text-[14px] font-semibold text-[var(--ink-primary)]">
                  Audited Role Brief
                </h2>
                <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                  {org.internshipDescription}
                </p>
              </div>
            </div>

            {/* Right col */}
            <div className="space-y-6 lg:col-span-5">
              {/* Entity record */}
              <div className="card overflow-hidden">
                <div className="border-b border-[var(--hairline)] px-6 py-4">
                  <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
                    Entity Record
                  </h2>
                </div>
                <dl className="divide-y divide-[var(--hairline)]">
                  {[
                    { label: "Domain", value: org.domain || "None", mono: true },
                    {
                      label: "Recruiter email",
                      value: org.contactEmail || "Not listed",
                      mono: true,
                    },
                    {
                      label: "Stipend",
                      value: org.stipendMonthly || "Undisclosed",
                      mono: true,
                    },
                    {
                      label: "Duration",
                      value: org.durationWeeks
                        ? `${org.durationWeeks} weeks`
                        : "Undisclosed",
                      mono: true,
                    },
                    {
                      label: "Registration",
                      value: `${org.registrationStatus} · ${org.jurisdiction}`,
                      mono: false,
                    },
                    {
                      label: "Office",
                      value: org.officeAddress || "Not disclosed",
                      mono: false,
                    },
                    {
                      label: "HTTPS",
                      value: org.hasSsl ? "Enabled" : "Not enabled",
                      mono: true,
                    },
                  ].map(({ label, value, mono }) => (
                    <div
                      key={label}
                      className="flex items-start justify-between gap-4 px-6 py-3"
                    >
                      <dt className="shrink-0 text-[12px] text-[var(--ink-muted)]">
                        {label}
                      </dt>
                      <dd
                        className={`text-right text-[12px] text-[var(--ink-primary)] ${
                          mono ? "font-mono" : ""
                        }`}
                      >
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Complaints */}
              <ComplaintSection organization={org} />
            </div>
=======
              <dl className="divide-y divide-[var(--hairline)]">
                {[
                  { label: "Domain", value: org.domain || "None", mono: true },
                  { label: "Recruiter email", value: org.contactEmail || "Not listed", mono: true },
                  { label: "Registration", value: registrationLine || "Not disclosed", mono: false },
                  { label: "Office address", value: org.officeAddress || "Not disclosed", mono: false },
                  { label: "SSL", value: org.hasSsl ? "HTTPS enabled" : "No HTTPS", mono: true },
                ].map(({ label, value, mono }) => (
                  <div key={label} className="flex items-start justify-between gap-3 px-5 py-3">
                    <dt className="shrink-0 text-[12px] text-[var(--ink-muted)]">{label}</dt>
                    <dd className={`text-right text-[13px] text-[var(--ink-secondary)] ${mono ? "font-mono-tabular" : ""}`}>
                      {value}
                    </dd>
                  </div>
                ))}
                {org.websiteUrl && (
                  <div className="px-5 py-3">
                    <a
                      href={org.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent)] hover:underline"
                    >
                      <Globe className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Visit website
                      <ExternalLink className="h-3 w-3" strokeWidth={1.5} />
                    </a>
                  </div>
                )}
                {org.linkedinUrl && (
                  <div className="px-5 py-3">
                    <a
                      href={org.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent)] hover:underline"
                    >
                      LinkedIn profile
                      <ExternalLink className="h-3 w-3" strokeWidth={1.5} />
                    </a>
                  </div>
                )}
              </dl>
            </div>

            {/* Dossier actions */}
            <DossierActions organizationId={org.id} name={org.name} />

            {/* Complaints */}
            <ComplaintSection organization={org} />
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
          </div>
        </div>
      </div>
    </div>
  );
}
