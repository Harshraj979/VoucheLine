import Link from "next/link";
import { cookies } from "next/headers";
import { Plus } from "lucide-react";
import { listOrganizations } from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import type { OrganizationRecord, Verdict } from "@/lib/types";
import { RegistryClient } from "@/components/RegistryClient";
import { Sidebar } from "@/components/Sidebar";

export const dynamic = "force-dynamic";

const VERDICT_VALUES: Verdict[] = ["VERIFIED", "CAUTION", "FLAGGED"];

const DISPLAY_FONT = "var(--font-fraunces), Georgia, 'Times New Roman', serif";
const MONO_FONT = "var(--font-ibm-plex-mono), ui-monospace, monospace";

export default async function RegistryPage({
  searchParams,
}: {
  searchParams?: Promise<{ verdict?: string }>;
}) {
  const params = searchParams ? await searchParams : {};
  const activeVerdict: "ALL" | Verdict =
    params.verdict && VERDICT_VALUES.includes(params.verdict as Verdict)
      ? (params.verdict as Verdict)
      : "ALL";

  let organizations: OrganizationRecord[] = [];
  let dbError: string | null = null;
  let userName = "Admin";

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (token) {
      const payload = await verifyToken(token);
      userName = payload.name;
    }
  } catch {
    // Middleware handles session validation
  }

  try {
    organizations = await listOrganizations();
  } catch {
    // Never leak deployment internals (connection strings, env names)
    // to end users — the generic message below is all they see.
    dbError = "unavailable";
  }

  const verified = organizations.filter((o) => o.verdict === "VERIFIED").length;
  const caution = organizations.filter((o) => o.verdict === "CAUTION").length;
  const flagged = organizations.filter((o) => o.verdict === "FLAGGED").length;

  const stats: { label: string; value: number; verdict: "ALL" | Verdict }[] = [
    { label: "Total audited", value: organizations.length, verdict: "ALL" },
    { label: "Verified", value: verified, verdict: "VERIFIED" },
    { label: "Caution", value: caution, verdict: "CAUTION" },
    { label: "Flagged", value: flagged, verdict: "FLAGGED" },
  ];

  return (
    <div className="app-shell">
      <Sidebar userName={userName} />

      <div className="content-area">
        <header className="top-bar">
          <div className="flex flex-1 items-center justify-end gap-4">
            <Link
              href="/methodology"
              className="text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:underline"
            >
              Methodology
            </Link>
            <Link
              href="/organizations/new"
              className="btn-primary text-[13px]"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              New Audit
            </Link>
          </div>
        </header>

        <div className="page-content">
          {dbError ? (
            <div className="border-y border-[var(--hairline)] py-8">
              <p
                className="text-[13px] font-medium text-[var(--negative)]"
                style={{ fontFamily: MONO_FONT, fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase" }}
              >
                Registry unavailable
              </p>
              <p className="mt-2 text-[14px] text-[var(--ink-secondary)]">
                We couldn&apos;t load the audit ledger just now. Your data is
                safe — this is usually temporary.
              </p>
              <Link
                href="/"
                className="mt-3 inline-block text-[13px] font-medium text-[#2b44e7] hover:text-[#1e32b8] hover:underline"
              >
                Retry
              </Link>
            </div>
          ) : (
            <>
              {/* Editorial header */}
              <p
                className="text-[var(--ink-muted)]"
                style={{ fontFamily: MONO_FONT, fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase" }}
              >
                Audit ledger
              </p>
              <h1
                className="mt-2 text-[var(--ink-primary)]"
                style={{ fontFamily: DISPLAY_FONT, fontSize: 40, letterSpacing: "-0.02em", lineHeight: 1.1 }}
              >
                Registry
              </h1>
              <p className="mt-2 text-[13px] text-[var(--ink-secondary)]">
                Independent verification of internship organizations —{" "}
                <Link href="/methodology" className="text-[#2b44e7] hover:text-[#1e32b8] hover:underline">
                  how scoring works
                </Link>
              </p>

              {/* Stats row — one hairline-divided strip; each cell filters. */}
              <div className="mt-8 flex overflow-x-auto border-y border-[var(--hairline)]">
                {stats.map(({ label, value, verdict }) => {
                  const href = verdict === "ALL" ? "/" : `/?verdict=${verdict}`;
                  const isActive = activeVerdict === verdict;
                  return (
                    <Link
                      key={label}
                      href={href}
                      aria-current={isActive ? "true" : undefined}
                      className="min-w-[140px] flex-1 px-5 py-5 first:pl-0 [&:not(:first-child)]:border-l [&:not(:first-child)]:border-[var(--hairline)]"
                    >
                      <span
                        className="block leading-none"
                        style={{
                          fontFamily: DISPLAY_FONT,
                          fontSize: 34,
                          letterSpacing: "-0.02em",
                          color: isActive ? "#2b44e7" : "var(--ink-primary)",
                        }}
                      >
                        {value}
                      </span>
                      <span
                        className="mt-2 block text-[var(--ink-muted)]"
                        style={{ fontFamily: MONO_FONT, fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase" }}
                      >
                        {label}
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-3 block h-[2px] w-8"
                        style={{ background: isActive ? "#2b44e7" : "transparent" }}
                      />
                    </Link>
                  );
                })}
              </div>

              <p
                className="mb-6 mt-4 text-[var(--ink-muted)]"
                style={{ fontFamily: MONO_FONT, fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase" }}
              >
                Score bands — 75+ Verified · 45–74 Caution · below 45 Flagged
              </p>

              <RegistryClient organizations={organizations} initialVerdict={activeVerdict} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
