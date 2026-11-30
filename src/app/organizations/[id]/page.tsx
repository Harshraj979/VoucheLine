import Link from "next/link";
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
import { ComplaintSection } from "@/components/ComplaintSection";
import { Sidebar } from "@/components/Sidebar";

export const dynamic = "force-dynamic";

export default async function OrgDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();

  const org = await getOrganizationById(numericId);
  if (!org) notFound();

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
          <div className="mx-3 h-4 w-px bg-[var(--hairline)]" />
          <span className="truncate text-[13px] font-medium text-[var(--ink-primary)]">
            {org.name}
          </span>
          <div className="ml-auto">
            <VerdictStamp verdict={org.verdict} />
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

              {/* Score */}
              <div className="flex flex-col items-end gap-2">
                <div className="font-mono text-right">
                  <span className={`text-[42px] font-bold leading-none ${scoreColor}`}>
                    {org.overallScore}
                  </span>
                  <span className="text-[16px] text-[var(--ink-muted)]">/100</span>
                </div>
                <VerdictStamp verdict={org.verdict} size="md" />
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
          </div>
        </div>
      </div>
    </div>
  );
}
