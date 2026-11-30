import dns from "dns/promises";
import net from "net";
import type {
  ComplaintRecord,
  EvaluationResult,
  OrganizationInput,
  VerificationSignal,
  Verdict,
} from "./types";

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "proton.me",
  "protonmail.com",
  "icloud.com",
  "aol.com",
  "mail.com",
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

export function safeHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

function isPrivateOrReservedIp(ip: string): boolean {
  const clean = ip.replace(/^::ffff:/i, "");
  if (net.isIPv4(clean)) {
    const [a, b] = clean.split(".").map(Number);
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  const lower = ip.toLowerCase();
  return (
    lower === "::1" ||
    lower === "::" ||
    lower.startsWith("fc") ||
    lower.startsWith("fd") ||
    lower.startsWith("fe80")
  );
}

export async function probeWebsiteSignals(websiteUrl: string): Promise<{
  hasSsl: boolean;
  liveHttpStatus: number | null;
  reachable: boolean;
}> {
  const safe = safeHttpUrl(websiteUrl);
  if (!safe) {
    return { hasSsl: false, liveHttpStatus: null, reachable: false };
  }

  const parsed = new URL(safe);
  const hasSsl = parsed.protocol === "https:";
  const host = parsed.hostname;

  // SSRF guard: block literal private IPs and private DNS resolutions
  if (net.isIP(host) && isPrivateOrReservedIp(host)) {
    return { hasSsl, liveHttpStatus: null, reachable: false };
  }

  try {
    const resolved = await dns.lookup(host, { all: true });
    if (resolved.length === 0 || resolved.some((r) => isPrivateOrReservedIp(r.address))) {
      return { hasSsl, liveHttpStatus: null, reachable: false };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(safe, {
      method: "HEAD",
      redirect: "manual",
      signal: controller.signal,
    });
    clearTimeout(timer);
    return {
      hasSsl,
      liveHttpStatus: res.status,
      reachable: res.status >= 200 && res.status < 400,
    };
  } catch {
    return { hasSsl, liveHttpStatus: null, reachable: false };
  }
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
  const regNum = input.registrationNumber.trim();
  const hasValidRegFormat =
    !PLACEHOLDER_REG_NUMS.has(regNum.toUpperCase()) &&
    /^[A-Z0-9-]{6,25}$/i.test(regNum) &&
    /\d/.test(regNum);

  if (input.registrationStatus === "ACTIVE" && hasValidRegFormat) {
    regPoints += 16;
    positiveIndicators.push(
      `Active corporate registration (${regNum}) in ${input.jurisdiction || "registry"}`
    );
  } else if (input.registrationStatus === "PENDING" && hasValidRegFormat) {
    regPoints += 8;
  } else if (input.registrationStatus === "STRUCK_OFF") {
    hasCriticalFlag = true;
    redFlags.push("Corporate registration is struck off or dissolved");
  } else {
    redFlags.push("No verifiable corporate registration number provided");
  }

  const currentYear = new Date().getFullYear();
  const companyAge =
    input.incorporationYear !== null &&
    input.incorporationYear >= 1900 &&
    input.incorporationYear <= currentYear
      ? currentYear - input.incorporationYear
      : null;

  if (companyAge !== null && companyAge >= 2) {
    regPoints += 9;
    positiveIndicators.push(
      `Incorporated ${companyAge} years ago (${input.incorporationYear})`
    );
  } else if (companyAge !== null && companyAge >= 0) {
    regPoints += 4;
    if (companyAge === 0) {
      redFlags.push("Entity incorporated within the current calendar year");
    }
  }

  const registrationScore = clamp(regPoints, 0, 25);
  signals.push({
    category: "registration",
    label: "Company registration",
    status:
      registrationScore >= 20
        ? "pass"
        : registrationScore >= 10
          ? "warn"
          : "fail",
    detail: hasValidRegFormat
      ? `${input.registrationStatus} · ${regNum} (${input.jurisdiction || "Jurisdiction unlisted"})`
      : "Missing or unverified registration identifier",
    points: registrationScore,
    maxPoints: 25,
  });

  // 2. Website & Domain Signals (max 20)
  let webPoints = 0;
  const domain = input.domain.trim().toLowerCase();
  const emailDomain = input.contactEmail.split("@")[1]?.trim().toLowerCase() || "";
  const isFreeEmail = FREE_EMAIL_DOMAINS.has(emailDomain);
  const emailMatchesDomain =
    Boolean(domain) &&
    Boolean(emailDomain) &&
    (emailDomain === domain || emailDomain.endsWith(`.${domain}`));

  if (input.hasSsl ?? input.websiteUrl.startsWith("https://")) {
    webPoints += 6;
  } else {
    redFlags.push("Website lacks HTTPS encryption");
  }

  if (emailMatchesDomain && !isFreeEmail) {
    webPoints += 7;
    positiveIndicators.push(`Official recruiter email matches ${domain}`);
  } else if (isFreeEmail) {
    webPoints += 0;
    redFlags.push(`Uses free webmail (${emailDomain}) instead of corporate domain`);
  } else if (emailDomain) {
    webPoints += 2;
    redFlags.push(`Recruiter domain (${emailDomain}) differs from ${domain || "site"}`);
  }

  const ageDays = input.domainAgeDays ?? null;
  if (ageDays !== null && ageDays >= 365) {
    webPoints += 7;
    positiveIndicators.push(`Domain active for ${Math.floor(ageDays / 365)}+ years`);
  } else if (ageDays !== null && ageDays >= 90) {
    webPoints += 4;
  } else if (ageDays !== null && ageDays < 90) {
    redFlags.push(`Domain registered recently (${ageDays} days old)`);
  } else if (input.liveHttpStatus && input.liveHttpStatus < 400) {
    webPoints += 5;
  }

  const websiteScore = clamp(webPoints, 0, 20);
  signals.push({
    category: "website",
    label: "Website & domain signals",
    status:
      websiteScore >= 15 ? "pass" : websiteScore >= 9 ? "warn" : "fail",
    detail: domain
      ? `${domain} · ${input.hasSsl ?? input.websiteUrl.startsWith("https://") ? "HTTPS" : "No SSL"} · ${
          emailMatchesDomain ? "Domain-matched email" : isFreeEmail ? "Free webmail" : "Unverified email"
        }`
      : "No corporate domain supplied",
    points: websiteScore,
    maxPoints: 20,
  });

  // 3. Internship Description Audit (max 25)
  let descPoints = 12;
  const desc = `${input.internshipTitle} ${input.internshipDescription}`.slice(0, 12000).trim();

  for (const rule of DESCRIPTION_RED_FLAGS) {
    if (rule.pattern.test(desc)) {
      descPoints -= rule.penalty;
      redFlags.push(rule.label);
      if (rule.critical) {
        hasCriticalFlag = true;
      }
    }
  }

  for (const rule of DESCRIPTION_POSITIVE_SIGNALS) {
    if (rule.pattern.test(desc)) {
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

  const descriptionScore = clamp(descPoints, 0, 25);
  signals.push({
    category: "description",
    label: "Internship description audit",
    status:
      descriptionScore >= 18
        ? "pass"
        : descriptionScore >= 10
          ? "warn"
          : "fail",
    detail:
      descriptionScore >= 18
        ? "Clear deliverables, mentorship, and compensation terms"
        : descriptionScore >= 10
          ? "Partial role clarity; verify stipend and reporting structure"
          : "High-risk phrasing detected in role description",
    points: descriptionScore,
    maxPoints: 25,
  });

  // 4. Complaint Pattern Index (max 20)
  let complaintPoints = 20;
  const categoryCounts = new Map<string, number>();

  for (const c of complaints) {
    categoryCounts.set(c.category, (categoryCounts.get(c.category) ?? 0) + 1);
    if (c.severity === "CRITICAL") {
      complaintPoints -= 9;
      hasCriticalFlag = true;
    } else if (c.severity === "HIGH") {
      complaintPoints -= 6;
    } else if (c.severity === "MEDIUM") {
      complaintPoints -= 3;
    } else {
      complaintPoints -= 1;
    }
  }

  for (const [cat, count] of categoryCounts.entries()) {
    if (count >= 2) {
      redFlags.push(
        `Recurring complaint pattern: ${cat.replaceAll("_", " ").toLowerCase()} (${count} reports)`
      );
    }
  }

  const complaintScore = clamp(complaintPoints, 0, 20);
  signals.push({
    category: "complaints",
    label: "Complaint patterns",
    status:
      complaints.length === 0
        ? "pass"
        : complaintScore >= 12
          ? "warn"
          : "fail",
    detail:
      complaints.length === 0
        ? "0 verified complaints on record"
        : `${complaints.length} complaint${complaints.length === 1 ? "" : "s"} logged`,
    points: complaintScore,
    maxPoints: 20,
  });

  // 5. Legitimate Presence Indicators (max 10)
  let presencePoints = 0;
  if (input.officeAddress.trim().length >= 10) {
    presencePoints += 5;
    positiveIndicators.push("Physical office address listed");
  }
  if (/^https?:\/\/(www\.)?linkedin\.com\/company\//i.test(input.linkedinUrl.trim())) {
    presencePoints += 5;
    positiveIndicators.push("LinkedIn organization profile provided");
  }

  const presenceScore = clamp(presencePoints, 0, 10);
  signals.push({
    category: "presence",
    label: "Legitimate presence",
    status:
      presenceScore >= 8 ? "pass" : presenceScore >= 4 ? "warn" : "fail",
    detail:
      presenceScore === 10
        ? "Office address and corporate LinkedIn verified"
        : presenceScore > 0
          ? "Partial public footprint"
          : "No physical address or LinkedIn profile supplied",
    points: presenceScore,
    maxPoints: 10,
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
  if (hasCriticalFlag || overallScore < 45) {
    verdict = "FLAGGED";
  } else if (overallScore >= 75) {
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
