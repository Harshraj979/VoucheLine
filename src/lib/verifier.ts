import dns from "dns/promises";
import net from "net";
import type {
  ComplaintRecord,
  EvaluationResult,
  OrganizationInput,
  VerificationSignal,
  Verdict,
} from "./types";

/** Verdict bands — single source of truth (was magic 75 / 45 in one place). */
export const VERIFIED_MIN_SCORE = 75;
export const FLAGGED_MAX_SCORE = 44;

export const PILLAR_WEIGHTS = {
  registration: 25,
  website: 20,
  description: 25,
  complaints: 20,
  presence: 10,
} as const;

/** Pillar pass/warn cut-offs (previously undocumented inline literals). */
export const PILLAR_THRESHOLDS = {
  registration: { pass: 20, warn: 10 },
  website: { pass: 15, warn: 9 },
  description: { pass: 18, warn: 10 },
  complaints: { pass: 20, warn: 12 },
  presence: { pass: 8, warn: 4 },
} as const;

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "ymail.com",
  "outlook.com",
  "outlook.co.uk",
  "hotmail.com",
  "proton.me",
  "protonmail.com",
  "icloud.com",
  "aol.com",
  "mail.com",
  "gmx.com",
  "yandex.com",
  "zoho.com",
  "mail.ru",
]);

const PLACEHOLDER_REG_NUMS = new Set([
  "UNVERIFIED",
  "UNKNOWN",
  "PENDING",
  "NONE",
  "NA",
  "N/A",
  "TBD",
  "NOT DISCLOSED",
]);

const DESCRIPTION_RED_FLAGS: Array<{
  pattern: RegExp;
  label: string;
  penalty: number;
  critical?: boolean;
}> = [
    {
      pattern:
        /\b(registration fee|training fee|security deposit|pay to join|certification fee|refundable deposit|processing fee)\b/i,
      label: "Requests upfront registration, training, or certificate fee",
      penalty: 18,
      critical: true,
    },
    {
      pattern:
        /\b(guaranteed job|100% placement|assured package|instant offer without interview)\b/i,
      label: "Uses unrealistic guaranteed-placement claims",
      penalty: 8,
    },
    {
      pattern:
        /\b(whatsapp only|dm on telegram|send resume on whatsapp|telegram hr)\b/i,
      label: "Routes candidate screening exclusively through messaging apps",
      penalty: 7,
    },
    {
      pattern:
        /\b(sell courses|refer friends|commission only|bring 5 candidates|network marketing)\b/i,
      label: "Exhibits multi-level referral or unpaid commission-only structure",
      penalty: 12,
      critical: true,
    },
    {
      pattern: /\b(unpaid|no stipend|zero compensation|exposure only)\b/i,
      label: "Explicitly unpaid role without disclosed academic credit",
      penalty: 4,
    },
  ];

const DESCRIPTION_POSITIVE_SIGNALS: Array<{
  pattern: RegExp;
  label: string;
  bonus: number;
}> = [
    {
      pattern:
        /\b(mentor|code review|weekly 1:1|engineering team|product team|sprint|onboarding)\b/i,
      label: "Specifies structured mentorship or team workflow",
      bonus: 5,
    },
    {
      pattern:
        /\b(typescript|react|python|postgres|sql|figma|research|deliverable|api|testing|design system)\b/i,
      label: "Defines concrete tools, stack, or deliverables",
      bonus: 4,
    },
    {
      pattern: /\b(stipend|per month|hourly|paid internship|compensation)\b/i,
      label: "Discloses compensation terms in the role brief",
      bonus: 4,
    },
  ];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 169 && b === 254)
    );
  }
  const lower = ip.toLowerCase();
  return (
    lower === "::1" ||
    lower.startsWith("fe8") ||
    lower.startsWith("fe9") ||
    lower.startsWith("fea") ||
    lower.startsWith("feb") ||
    lower.startsWith("fc") ||
    lower.startsWith("fd")
  );
}

async function hostResolvesToPrivate(hostname: string): Promise<boolean> {
  try {
    const addrs = await dns.lookup(hostname, { all: true });
    return addrs.some((a) => isPrivateIp(a.address));
  } catch {
    return false; // unresolvable host: the fetch below will fail anyway
  }
}

/** Validate a URL for probing: http(s) only, no localhost/private/link-local
 *  hosts. Returns the normalized URL or null. Exported for pages that render
 *  external links (they must not link to javascript:/internal URLs either). */
export function safeHttpUrl(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost")) return null;
  if (net.isIP(host) && isPrivateIp(host)) return null;
  return url.href;
}

export async function probeWebsiteSignals(websiteUrl: string): Promise<{
  hasSsl: boolean;
  liveHttpStatus: number | null;
  reachable: boolean;
}> {
  const unreachable = { hasSsl: false, liveHttpStatus: null, reachable: false };
  let current = safeHttpUrl(websiteUrl);
  if (!current) return unreachable;
  // Follow at most 3 redirects manually, re-validating every hop so an
  // external URL cannot bounce the probe onto an internal service.
  for (let hop = 0; hop <= 3; hop++) {
    const url = new URL(current);
    if (!net.isIP(url.hostname) && (await hostResolvesToPrivate(url.hostname))) {
      return unreachable;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const res = await fetch(current, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: { "User-Agent": "Vouchline-Verifier/1.0" },
      });
      const location = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && location && hop < 3) {
        const next = safeHttpUrl(new URL(location, current).href);
        if (!next) return unreachable;
        current = next;
        continue;
      }
      // Only credit HTTPS when the fetch itself succeeded over https.
      return {
        hasSsl: current.startsWith("https://"),
        liveHttpStatus: res.status,
        reachable: res.status >= 200 && res.status < 400,
      };
    } catch {
      return unreachable;
    } finally {
      clearTimeout(timer);
    }
  }
  return unreachable;
}

export function evaluateOrganization(
  input: OrganizationInput,
  complaints: Pick<ComplaintRecord, "category" | "severity" | "summary">[] = []
): EvaluationResult {
  const signals: VerificationSignal[] = [];
  const redFlags: string[] = [];
  const positiveIndicators: string[] = [];
  let hasCriticalFlag = false;

  // 1. Company Registration (max 25)
  let regPoints = 0;
  const regNum = (input.registrationNumber ?? "").trim();
  const hasValidRegFormat =
    /^[A-Z0-9-]{6,25}$/i.test(regNum) &&
    !PLACEHOLDER_REG_NUMS.has(regNum.toUpperCase());

  if (input.registrationStatus === "ACTIVE" && hasValidRegFormat) {
    regPoints += 16;
    positiveIndicators.push(
      `Active corporate registration (${regNum}) in ${input.jurisdiction || "registry"}`
    );
  } else if (input.registrationStatus === "PENDING") {
    if (hasValidRegFormat) {
      regPoints += 8;
    } else {
      redFlags.push("Registration pending but no valid registration number provided");
    }
  } else if (input.registrationStatus === "STRUCK_OFF") {
    hasCriticalFlag = true;
    redFlags.push("Corporate registration is struck off or dissolved");
  } else {
    redFlags.push("No verifiable corporate registration number provided");
  }

  const currentYear = new Date().getFullYear();
  const futureYear =
    input.incorporationYear !== null &&
    input.incorporationYear !== undefined &&
    input.incorporationYear > currentYear;
  if (futureYear) {
    redFlags.push("Incorporation year is in the future");
  }
  // Age points are meaningless without a verifiable registration: a struck-off
  // or unverified entity earns 0 age points, however old it claims to be.
  const ageEligible =
    !futureYear &&
    input.registrationStatus !== "STRUCK_OFF" &&
    input.registrationStatus !== "UNVERIFIED";
  const companyAge =
    input.incorporationYear && input.incorporationYear <= currentYear
      ? currentYear - input.incorporationYear
      : null;

  if (ageEligible && companyAge !== null && companyAge >= 2) {
    regPoints += 9;
    positiveIndicators.push(
      `Incorporated ${companyAge} years ago (${input.incorporationYear})`
    );
  } else if (ageEligible && companyAge !== null && companyAge >= 0) {
    regPoints += 4;
    if (companyAge === 0) {
      redFlags.push("Entity incorporated within the current calendar year");
    }
  }

  const registrationScore = clamp(regPoints, 0, PILLAR_WEIGHTS.registration);
  signals.push({
    category: "registration",
    label: "Company registration",
    status:
      registrationScore >= PILLAR_THRESHOLDS.registration.pass
        ? "pass"
        : registrationScore >= PILLAR_THRESHOLDS.registration.warn
          ? "warn"
          : "fail",
    detail: hasValidRegFormat
      ? `${input.registrationStatus} · ${regNum} (${input.jurisdiction || "Jurisdiction unlisted"})`
      : "Missing or unverified registration identifier",
    points: registrationScore,
    maxPoints: PILLAR_WEIGHTS.registration,
  });

  // 2. Website & Domain Signals (max 20)
  // SSL 6 + email 7 + domain age (max 5) + liveness (max 2, or 7 when age
  // is unknown) = 20. Age and liveness are scored independently, capped.
  let webPoints = 0;
  const domain = input.domain.trim().toLowerCase();
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.contactEmail.trim());
  const emailDomain = emailValid
    ? input.contactEmail.split("@")[1]?.trim().toLowerCase() || ""
    : "";
  const isFreeEmail = emailDomain ? FREE_EMAIL_DOMAINS.has(emailDomain) : false;
  const emailMatchesDomain =
    Boolean(domain) &&
    Boolean(emailDomain) &&
    (emailDomain === domain || emailDomain.endsWith(`.${domain}`));

  // SSL credit only for probe-confirmed HTTPS: the route only ever passes the
  // probe value for hasSsl, and it must agree with an https:// URL.
  const hasSsl = Boolean(input.hasSsl) && input.websiteUrl.startsWith("https://");
  if (hasSsl) {
    webPoints += 6;
  } else {
    redFlags.push("Website lacks HTTPS encryption");
  }

  if (!emailValid) {
    redFlags.push("No valid recruiter email provided");
  } else if (emailMatchesDomain && !isFreeEmail) {
    webPoints += 7;
    positiveIndicators.push(`Official recruiter email matches ${domain}`);
  } else if (isFreeEmail) {
    webPoints += 0;
    redFlags.push(`Uses free webmail (${emailDomain}) instead of corporate domain`);
  } else {
    webPoints += 2;
    redFlags.push(`Recruiter domain (${emailDomain}) differs from ${domain || "site"}`);
  }

  const ageDays = input.domainAgeDays ?? null;
  let agePoints = 0;
  if (ageDays !== null && ageDays >= 365) {
    agePoints = 5;
    positiveIndicators.push(`Domain active for ${Math.floor(ageDays / 365)}+ years`);
  } else if (ageDays !== null && ageDays >= 90) {
    agePoints = 3;
  } else if (ageDays !== null && ageDays >= 30) {
    agePoints = 1;
  } else if (ageDays !== null) {
    redFlags.push(`Domain registered recently (${ageDays} days old)`);
  }
  webPoints += agePoints;

  const isLive = input.liveHttpStatus !== null && input.liveHttpStatus !== undefined && input.liveHttpStatus < 400;
  // Liveness is worth more when no age signal exists (7), less when age
  // already contributes (2) — either way the pillar caps at 20.
  webPoints += isLive ? (ageDays !== null ? 2 : 7) : 0;

  const websiteScore = clamp(webPoints, 0, PILLAR_WEIGHTS.website);
  signals.push({
    category: "website",
    label: "Website & domain signals",
    status:
      websiteScore >= PILLAR_THRESHOLDS.website.pass
        ? "pass"
        : websiteScore >= PILLAR_THRESHOLDS.website.warn
          ? "warn"
          : "fail",
    detail: domain
      ? `${domain} · ${hasSsl ? "HTTPS" : "No SSL"} · ${emailMatchesDomain ? "Domain-matched email" : isFreeEmail ? "Free webmail" : "Unverified email"
      }`
      : "No corporate domain supplied",
    points: websiteScore,
    maxPoints: PILLAR_WEIGHTS.website,
  });

  // Structured stipend / jurisdiction fields are scored, not just stored.
  if (/unpaid|performance-based/i.test(input.stipendMonthly ?? "")) {
    redFlags.push("Stipend field reports unpaid or performance-based pay");
  }
  const jurisdiction = (input.jurisdiction ?? "").trim();
  if (
    !jurisdiction ||
    ["not disclosed", "unverified registry"].includes(jurisdiction.toLowerCase())
  ) {
    redFlags.push("Jurisdiction not disclosed");
  }

  // 3. Internship Description Audit (max 25)
  // Base 10 + positives (max 13) + duration 2 = 25 exactly, no silent clamp.
  let descPoints = 10;
  const desc = `${input.internshipTitle} ${input.internshipDescription}`.trim();
  const hasAcademicCredit =
    /academic credit|course credit|credit-bearing/i.test(desc);

  for (const rule of DESCRIPTION_RED_FLAGS) {
    // The unpaid rule's own exception: academic credit disclosed.
    if (rule.penalty === 4 && hasAcademicCredit) continue;
    if (rule.pattern.test(desc)) {
      descPoints -= rule.penalty;
      redFlags.push(rule.label);
      if (rule.critical) {
        hasCriticalFlag = true;
      }
    }
  }

  // Do not award the stipend positive for a negation ("no stipend",
  // "not paid", "unpaid ...") — strip those phrases before positive matching.
  const descForPositives = desc.replace(/no stipend|not paid|unpaid[^.]{0,40}/gi, "");
  for (const rule of DESCRIPTION_POSITIVE_SIGNALS) {
    if (rule.pattern.test(descForPositives)) {
      descPoints += rule.bonus;
      positiveIndicators.push(rule.label);
    }
  }

  if (input.durationWeeks && input.durationWeeks >= 4 && input.durationWeeks <= 52) {
    descPoints += 2;
  }

  if (input.internshipDescription.trim().length < 60) {
    descPoints -= 4;
    redFlags.push("Role description is unusually brief or lacks scope");
  }

  const descriptionScore = clamp(descPoints, 0, PILLAR_WEIGHTS.description);
  signals.push({
    category: "description",
    label: "Internship description audit",
    status:
      descriptionScore >= PILLAR_THRESHOLDS.description.pass
        ? "pass"
        : descriptionScore >= PILLAR_THRESHOLDS.description.warn
          ? "warn"
          : "fail",
    detail:
      descriptionScore >= PILLAR_THRESHOLDS.description.pass
        ? "Clear deliverables, mentorship, and compensation terms"
        : descriptionScore >= PILLAR_THRESHOLDS.description.warn
          ? "Partial role clarity; verify stipend and reporting structure"
          : "High-risk phrasing detected in role description",
    points: descriptionScore,
    maxPoints: PILLAR_WEIGHTS.description,
  });

  // 4. Complaint Pattern Index (max 20)
  let complaintPoints = 20;
  const categoryCounts = new Map<string, number>();
  let criticalCount = 0;

  for (const c of complaints) {
    categoryCounts.set(c.category, (categoryCounts.get(c.category) ?? 0) + 1);
    if (c.severity === "CRITICAL") {
      complaintPoints -= 9;
      criticalCount += 1;
    } else if (c.severity === "HIGH") {
      complaintPoints -= 6;
    } else if (c.severity === "MEDIUM") {
      complaintPoints -= 3;
    } else {
      complaintPoints -= 1;
    }
  }

  // A single unverified CRITICAL complaint no longer flags an org on its
  // own — it takes at least two independent CRITICAL complaints.
  if (criticalCount >= 2) {
    hasCriticalFlag = true;
  }

  let recurringExtra = 0;
  for (const [cat, count] of categoryCounts.entries()) {
    if (count >= 2) {
      redFlags.push(`Recurring complaint pattern: ${cat.replaceAll("_", " ").toLowerCase()} (${count} reports)`);
      recurringExtra += 2;
    }
  }
  complaintPoints -= Math.min(recurringExtra, 4);

  const complaintScore = clamp(complaintPoints, 0, PILLAR_WEIGHTS.complaints);
  signals.push({
    category: "complaints",
    label: "Complaint patterns",
    status:
      complaints.length === 0
        ? "pass"
        : complaintScore >= PILLAR_THRESHOLDS.complaints.warn
          ? "warn"
          : "fail",
    detail:
      complaints.length === 0
        ? "0 verified complaints on record"
        : `${complaints.length} complaint${complaints.length === 1 ? "" : "s"} logged`,
    points: complaintScore,
    maxPoints: PILLAR_WEIGHTS.complaints,
  });

  // 5. Legitimate Presence Indicators (max 10)
  let presencePoints = 0;
  const address = input.officeAddress.trim();
  const addressWords = address.split(/\s+/).filter(Boolean);
  const hasPlausibleAddress =
    /\d/.test(address) &&
    addressWords.length >= 3 &&
    (address.includes(",") ||
      /\b\d{5}(-\d{4})?\b/.test(address) ||
      /\b\d{6}\b/.test(address) ||
      /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/i.test(address));
  if (hasPlausibleAddress) {
    presencePoints += 5;
    positiveIndicators.push("Physical office address listed");
  }
  let hasLinkedInCompany = false;
  try {
    const li = new URL(input.linkedinUrl.trim());
    hasLinkedInCompany =
      (li.hostname === "linkedin.com" || li.hostname === "www.linkedin.com") &&
      li.pathname.startsWith("/company/");
  } catch {
    hasLinkedInCompany = false;
  }
  if (hasLinkedInCompany) {
    presencePoints += 5;
    positiveIndicators.push("LinkedIn organization profile provided");
  }

  const presenceScore = clamp(presencePoints, 0, PILLAR_WEIGHTS.presence);
  signals.push({
    category: "presence",
    label: "Legitimate presence",
    status:
      presenceScore >= PILLAR_THRESHOLDS.presence.pass
        ? "pass"
        : presenceScore >= PILLAR_THRESHOLDS.presence.warn
          ? "warn"
          : "fail",
    detail:
      presenceScore === 10
        ? "Office address and corporate LinkedIn provided"
        : presenceScore > 0
          ? "Partial public footprint"
          : "No physical address or LinkedIn profile supplied",
    points: presenceScore,
    maxPoints: PILLAR_WEIGHTS.presence,
  });

  const overallScore = clamp(
    registrationScore +
    websiteScore +
    descriptionScore +
    complaintScore +
    presenceScore,
    0,
    100
  );

  let verdict: Verdict;
  if (hasCriticalFlag || overallScore <= FLAGGED_MAX_SCORE) {
    verdict = "FLAGGED";
  } else if (overallScore >= VERIFIED_MIN_SCORE) {
    verdict = "VERIFIED";
  } else {
    verdict = "CAUTION";
  }

  return {
    overallScore,
    verdict,
    registrationScore,
    websiteScore,
    descriptionScore,
    complaintScore,
    presenceScore,
    signals,
    redFlags: Array.from(new Set(redFlags)),
    positiveIndicators: Array.from(new Set(positiveIndicators)),
  };
}
