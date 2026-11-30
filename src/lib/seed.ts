import type {
  ComplaintCategory,
  ComplaintSeverity,
  OrganizationInput,
} from "./types";

export interface SeedOrg {
  input: OrganizationInput;
  complaints: Array<{
    category: ComplaintCategory;
    severity: ComplaintSeverity;
    summary: string;
    reporterRole: string;
  }>;
}

// NOTE: domainAgeDays below are fixtures as of 2026-11-29 — they are the
// seed-time age of each domain in days and will drift in meaning over time.
// They exist only because no WHOIS/registration-date lookup is wired up yet;
// do not treat them as live, verified domain ages.
export const SEED_ORGANIZATIONS: SeedOrg[] = [
  {
    input: {
      name: "Kestrel Ledger Systems",
      domain: "kestrelledger.io",
      websiteUrl: "https://kestrelledger.io",
      registrationNumber: "U72900KA2019PTC124812",
      jurisdiction: "India MCA · Bengaluru",
      incorporationYear: 2019,
      registrationStatus: "ACTIVE",
      contactEmail: "university@kestrelledger.io",
      internshipTitle: "Backend Engineering Intern (Payments)",
      internshipDescription:
        "Join our 12-week summer cohort working with the core settlement engineering team. You will build idempotent PostgreSQL ledger migrations, write TypeScript API endpoints, and participate in weekly 1:1 mentor code reviews.",
      stipendMonthly: "$1,400 / mo",
      durationWeeks: 12,
      officeAddress: "42 Indiranagar 100ft Rd, Bengaluru 560038",
      linkedinUrl: "https://www.linkedin.com/company/kestrel-ledger",
      hasSsl: true,
      domainAgeDays: 2140,
      liveHttpStatus: 200,
    },
    complaints: [],
  },
  {
    input: {
      name: "Northwind Grid Analytics",
      domain: "northwindgrid.com",
      websiteUrl: "https://northwindgrid.com",
      registrationNumber: "DE-6482910",
      jurisdiction: "Delaware Division of Corporations",
      incorporationYear: 2021,
      registrationStatus: "ACTIVE",
      contactEmail: "talent@northwindgrid.com",
      internshipTitle: "Data Science & Telemetry Intern",
      internshipDescription:
        "Work directly with our grid forecasting team on Python time-series pipelines and SQL warehouse models. Includes structured onboarding, weekly sprint demos, and a monthly stipend.",
      stipendMonthly: "$2,800 / mo",
      durationWeeks: 16,
      officeAddress: "210 Congress Ave, Suite 900, Austin, TX",
      linkedinUrl: "https://www.linkedin.com/company/northwind-grid",
      hasSsl: true,
      domainAgeDays: 1680,
      liveHttpStatus: 200,
    },
    complaints: [
      {
        category: "GHOSTING",
        severity: "LOW",
        summary: "Final round feedback took three weeks after technical interview.",
        reporterRole: "Summer 2025 Applicant",
      },
    ],
  },
  {
    input: {
      name: "Alder & Frame Studio",
      domain: "alderframe.co",
      websiteUrl: "https://alderframe.co",
      registrationNumber: "UK-11940281",
      jurisdiction: "Companies House · UK",
      incorporationYear: 2020,
      registrationStatus: "ACTIVE",
      contactEmail: "careers@alderframe.co",
      internshipTitle: "Design Systems & Frontend Intern",
      internshipDescription:
        "Collaborate with senior product designers and React engineers to document accessible Figma components, build TypeScript UI primitives, and ship production design system updates with mentor review.",
      stipendMonthly: "$1,950 / mo",
      durationWeeks: 12,
      officeAddress: "18 Clerkenwell Green, London EC1R 0DP",
      linkedinUrl: "https://www.linkedin.com/company/alder-frame",
      hasSsl: true,
      domainAgeDays: 1890,
      liveHttpStatus: 200,
    },
    complaints: [],
  },
  {
    input: {
      name: "Veloce Growth Collective",
      domain: "velocegrowth.co",
      websiteUrl: "https://velocegrowth.co",
      // Pending-format fixture (not a real registry number).
      registrationNumber: "PEND-2026-881",
      jurisdiction: "Unverified Registry",
      incorporationYear: 2025,
      registrationStatus: "PENDING",
      contactEmail: "hiring.veloce@gmail.com",
      internshipTitle: "Growth & Campus Outreach Intern",
      internshipDescription:
        "Fast-paced marketing internship focused on campus ambassador campaigns. Unpaid for the first 8 weeks; top performers may convert based on referral volume.",
      stipendMonthly: "Unpaid",
      durationWeeks: 8,
      officeAddress: "Remote",
      linkedinUrl: "",
      hasSsl: true,
      domainAgeDays: 145,
      liveHttpStatus: 200,
    },
    complaints: [
      {
        category: "UNPAID_STIPEND",
        severity: "MEDIUM",
        summary: "Promised performance bonus was not paid after 8-week campaign.",
        reporterRole: "Former Campus Intern",
      },
      {
        category: "GHOSTING",
        severity: "LOW",
        summary: "No completion letter issued after final deliverable submission.",
        reporterRole: "Winter 2026 Intern",
      },
    ],
  },
  {
    input: {
      name: "ApexCertify Tech Labs",
      domain: "apexcertify-labs.xyz",
      websiteUrl: "http://apexcertify-labs.xyz",
      // Empty: no registration number on record — stored as NULL, never the
      // literal "UNVERIFIED" sentinel (which used to pass the format check).
      registrationNumber: "",
      jurisdiction: "Not Disclosed",
      incorporationYear: 2026,
      registrationStatus: "UNVERIFIED",
      contactEmail: "hr.apexcertify@gmail.com",
      internshipTitle: "Full Stack AI & Cloud Intern",
      internshipDescription:
        "Instant offer without interview! Complete our 4-week project track and receive a guaranteed job referral. A refundable registration fee and certification fee of $49 applies. Send resume on WhatsApp only.",
      stipendMonthly: "Performance-based",
      durationWeeks: 4,
      officeAddress: "",
      linkedinUrl: "",
      hasSsl: false,
      domainAgeDays: 38,
      liveHttpStatus: null,
    },
    complaints: [
      {
        category: "UPFRONT_FEE",
        severity: "CRITICAL",
        summary: "Demanded $49 training and certificate fee before issuing offer letter.",
        reporterRole: "B.Tech CS Student",
      },
      {
        category: "UPFRONT_FEE",
        severity: "CRITICAL",
        summary: "Same WhatsApp recruiter asked for security deposit for onboarding kit.",
        reporterRole: "Final Year Applicant",
      },
      {
        category: "CERTIFICATE_MILL",
        severity: "HIGH",
        summary: "No real engineering team; only pre-recorded PDF assignments.",
        reporterRole: "Former Trainee",
      },
    ],
  },
  {
    input: {
      name: "Meridian BioCompute",
      domain: "meridianbiocompute.org",
      websiteUrl: "https://meridianbiocompute.org",
      registrationNumber: "U73100MH2022PTC389011",
      jurisdiction: "India MCA · Mumbai",
      incorporationYear: 2022,
      registrationStatus: "ACTIVE",
      contactEmail: "internships@meridianbiocompute.org",
      internshipTitle: "Computational Biology Pipeline Intern",
      internshipDescription:
        "Support our bioinformatics engineering group in Python workflow testing, PostgreSQL sample indexing, and reproducible research tooling. Weekly mentor check-ins included.",
      stipendMonthly: "$1,100 / mo",
      durationWeeks: 10,
      officeAddress: "Powai Hiranandani Business Park, Mumbai 400076",
      linkedinUrl: "https://www.linkedin.com/company/meridian-biocompute",
      hasSsl: true,
      domainAgeDays: 1120,
      liveHttpStatus: 200,
    },
    complaints: [
      {
        category: "DATA_HARVESTING",
        severity: "LOW",
        summary: "Application form requested national ID number prior to screening.",
        reporterRole: "Spring 2026 Applicant",
      },
    ],
  },
];
