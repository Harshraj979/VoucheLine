import Link from "next/link";
import { cookies } from "next/headers";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { NewOrgForm } from "@/components/NewOrgForm";
import { Sidebar } from "@/components/Sidebar";

export const dynamic = "force-dynamic";

const FRAUNCES = {
  fontFamily: "var(--font-fraunces), Georgia, 'Times New Roman', serif",
} as const;

const PILLARS: { num: string; name: string; weight: string; checks: string }[] = [
  { num: "01", name: "Company registration", weight: "25 pts", checks: "Registry number format, active status, incorporation age." },
  { num: "02", name: "Website & domain signals", weight: "20 pts", checks: "HTTPS, corporate email match, domain age, live site." },
  { num: "03", name: "Role brief & offer audit", weight: "25 pts", checks: "Fee demands, guaranteed-job claims, mentorship, stipend disclosure." },
  { num: "04", name: "Complaint patterns", weight: "20 pts", checks: "Verified complaints by severity and recurring patterns." },
  { num: "05", name: "Physical & digital presence", weight: "10 pts", checks: "Office address and LinkedIn company profile." },
];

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
    <div className="app-shell" style={{ flexWrap: "wrap" }}>
      <Sidebar userName={userName} />
      {/* How scoring works — stacked above the form. The
          app-shell is a row flex container, so this takes the first row
          (offset for the fixed sidebar) and NewOrgForm's own content-area
          takes the second. */}
      <section
        aria-label="How scoring works"
        className="border-b border-[var(--hairline)] pb-8"
        style={{ marginLeft: 248, marginTop: 28, marginRight: 28, flex: "0 0 calc(100% - 276px)" }}
      >
        <h2
          className="text-[20px] font-semibold"
          style={{ ...FRAUNCES, letterSpacing: "-0.02em" }}
        >
          How scoring works
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
          Five pillars add up to 100 points.{" "}
          <span className="font-mono-tabular text-[12px]">
            75+ Verified · 45–74 Caution · below 45 Flagged
          </span>
        </p>
        <ul className="mt-5 divide-y divide-[var(--hairline)]">
          {PILLARS.map((p) => (
            <li key={p.num} className="flex items-start gap-3 py-3 text-[13px] first:pt-0 last:pb-0">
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
        <p className="mt-5 text-[12px] leading-relaxed text-[var(--ink-muted)]">
          A single critical red flag (for example a struck-off registration
          or an upfront-fee demand) flags the organization regardless of
          its total. Full details:{" "}
          <Link href="/methodology" className="text-[var(--accent)] hover:underline">
            Methodology
          </Link>
        </p>
      </section>
      {/* Harsh's form, wired in as-is */}
      <NewOrgForm />
    </div>
  );
}
