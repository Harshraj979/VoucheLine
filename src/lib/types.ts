export type Verdict = "VERIFIED" | "CAUTION" | "FLAGGED";

export type RegistrationStatus =
  | "ACTIVE"
  | "PENDING"
  | "UNVERIFIED"
  | "STRUCK_OFF";

export type SignalStatus = "pass" | "warn" | "fail";

export type ComplaintCategory =
  | "UPFRONT_FEE"
  | "UNPAID_STIPEND"
  | "FAKE_OFFER"
  | "DATA_HARVESTING"
  | "CERTIFICATE_MILL"
  | "GHOSTING";

export type ComplaintSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type ComplaintStatus = "PENDING" | "VERIFIED" | "REJECTED";

export interface VerificationSignal {
  category:
    | "registration"
    | "website"
    | "description"
    | "complaints"
    | "presence";
  label: string;
  status: SignalStatus;
  detail: string;
  points: number;
  maxPoints: number;
}

export interface OrganizationInput {
  name: string;
  domain: string;
  websiteUrl: string;
  /** Null when no registration number was supplied — never the "UNVERIFIED" sentinel. */
  registrationNumber: string | null;
  jurisdiction: string;
  incorporationYear: number | null;
  registrationStatus: RegistrationStatus;
  contactEmail: string;
  internshipTitle: string;
  internshipDescription: string;
  stipendMonthly: string;
  durationWeeks: number | null;
  officeAddress: string;
  linkedinUrl: string;
  hasSsl?: boolean;
  domainAgeDays?: number | null;
  liveHttpStatus?: number | null;
}

export interface ComplaintRecord {
  id: number;
  organizationId: number;
  category: ComplaintCategory;
  severity: ComplaintSeverity;
  status: ComplaintStatus;
  summary: string;
  reporterRole: string;
  createdAt: string;
}

export interface EvaluationResult {
  overallScore: number;
  verdict: Verdict;
  registrationScore: number;
  websiteScore: number;
  descriptionScore: number;
  complaintScore: number;
  presenceScore: number;
  signals: VerificationSignal[];
  redFlags: string[];
  positiveIndicators: string[];
}

export interface OrganizationRecord extends OrganizationInput, EvaluationResult {
  id: number;
  slug: string;
  complaintCount: number;
  complaints?: ComplaintRecord[];
  evaluatedAt: string;
  createdAt: string;
  updatedAt: string;
}
