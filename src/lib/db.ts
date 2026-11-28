import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { SEED_ORGANIZATIONS } from "./seed";
import { evaluateOrganization } from "./verifier";
import type {
  ComplaintCategory,
  ComplaintRecord,
  ComplaintSeverity,
  OrganizationInput,
  OrganizationRecord,
  RegistrationStatus,
  VerificationSignal,
  Verdict,
} from "./types";

declare global {
  var __vouchlineSeedPromise: Promise<void> | undefined;
}

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || `org-${Date.now()}`
  );
}

type OrgWithCount = Prisma.OrganizationGetPayload<{
  include: { _count: { select: { complaints: true } } };
}>;

type OrgWithComplaints = Prisma.OrganizationGetPayload<{
  include: { complaints: true };
}>;

function mapOrg(
  row: OrgWithCount | OrgWithComplaints,
  includeComplaints = false
): OrganizationRecord {
  const complaintCount =
    "_count" in row
      ? row._count.complaints
      : "complaints" in row
        ? row.complaints.length
        : 0;

  const record: OrganizationRecord = {
    id: row.id,
    slug: row.slug,
    name: row.name,
    domain: row.domain,
    websiteUrl: row.websiteUrl,
    registrationNumber: row.registrationNumber,
    jurisdiction: row.jurisdiction,
    incorporationYear: row.incorporationYear,
    registrationStatus: row.registrationStatus as RegistrationStatus,
    contactEmail: row.contactEmail,
    internshipTitle: row.internshipTitle,
    internshipDescription: row.internshipDescription,
    stipendMonthly: row.stipendMonthly,
    durationWeeks: row.durationWeeks,
    officeAddress: row.officeAddress,
    linkedinUrl: row.linkedinUrl,
    hasSsl: row.hasSsl,
    domainAgeDays: row.domainAgeDays,
    liveHttpStatus: row.liveHttpStatus,
    overallScore: row.overallScore,
    verdict: row.verdict as Verdict,
    registrationScore: row.registrationScore,
    websiteScore: row.websiteScore,
    descriptionScore: row.descriptionScore,
    complaintScore: row.complaintScore,
    presenceScore: row.presenceScore,
    signals: row.signals as unknown as VerificationSignal[],
    redFlags: row.redFlags as unknown as string[],
    positiveIndicators: row.positiveIndicators as unknown as string[],
    complaintCount,
    evaluatedAt: row.evaluatedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
  };

  if (includeComplaints && "complaints" in row) {
    record.complaints = row.complaints.map((c) => ({
      id: c.id,
      organizationId: c.organizationId,
      category: c.category as ComplaintCategory,
      severity: c.severity as ComplaintSeverity,
      summary: c.summary,
      reporterRole: c.reporterRole,
      createdAt: c.createdAt.toISOString(),
    }));
  }

  return record;
}

async function seedIfEmpty(): Promise<void> {
  const count = await prisma.organization.count();
  if (count > 0) return;

  for (const item of SEED_ORGANIZATIONS) {
    const evaluation = evaluateOrganization(item.input, item.complaints);
    await prisma.organization.create({
      data: {
        slug: slugify(item.input.name),
        name: item.input.name,
        domain: item.input.domain,
        websiteUrl: item.input.websiteUrl,
        registrationNumber: item.input.registrationNumber,
        jurisdiction: item.input.jurisdiction,
        incorporationYear: item.input.incorporationYear,
        registrationStatus: item.input.registrationStatus,
        contactEmail: item.input.contactEmail,
        internshipTitle: item.input.internshipTitle,
        internshipDescription: item.input.internshipDescription,
        stipendMonthly: item.input.stipendMonthly,
        durationWeeks: item.input.durationWeeks,
        officeAddress: item.input.officeAddress,
        linkedinUrl: item.input.linkedinUrl,
        hasSsl: Boolean(item.input.hasSsl),
        domainAgeDays: item.input.domainAgeDays ?? null,
        liveHttpStatus: item.input.liveHttpStatus ?? null,
        overallScore: evaluation.overallScore,
        verdict: evaluation.verdict,
        registrationScore: evaluation.registrationScore,
        websiteScore: evaluation.websiteScore,
        descriptionScore: evaluation.descriptionScore,
        complaintScore: evaluation.complaintScore,
        presenceScore: evaluation.presenceScore,
        signals: evaluation.signals as unknown as Prisma.InputJsonValue,
        redFlags: evaluation.redFlags as unknown as Prisma.InputJsonValue,
        positiveIndicators:
          evaluation.positiveIndicators as unknown as Prisma.InputJsonValue,
        complaints: {
          create: item.complaints.map((c) => ({
            category: c.category,
            severity: c.severity,
            summary: c.summary,
            reporterRole: c.reporterRole,
          })),
        },
      },
    });
  }
}

export async function ensureDb(): Promise<typeof prisma> {
  if (!globalThis.__vouchlineSeedPromise) {
    globalThis.__vouchlineSeedPromise = seedIfEmpty().catch((err) => {
      globalThis.__vouchlineSeedPromise = undefined;
      throw err;
    });
  }
  await globalThis.__vouchlineSeedPromise;
  return prisma;
}

export async function listOrganizations(filters?: {
  query?: string;
  verdict?: string;
}): Promise<OrganizationRecord[]> {
  const client = await ensureDb();
  const where: Prisma.OrganizationWhereInput = {};

  if (filters?.query?.trim()) {
    const q = filters.query.trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { domain: { contains: q, mode: "insensitive" } },
      { registrationNumber: { contains: q, mode: "insensitive" } },
      { internshipTitle: { contains: q, mode: "insensitive" } },
    ];
  }

  if (
    filters?.verdict &&
    ["VERIFIED", "CAUTION", "FLAGGED"].includes(filters.verdict)
  ) {
    where.verdict = filters.verdict;
  }

  const rows = await client.organization.findMany({
    where,
    include: { _count: { select: { complaints: true } } },
    orderBy: [{ evaluatedAt: "desc" }, { id: "desc" }],
  });

  return rows.map((r) => mapOrg(r, false));
}

export async function getOrganizationById(
  id: number
): Promise<OrganizationRecord | null> {
  const client = await ensureDb();
  const row = await client.organization.findUnique({
    where: { id },
    include: {
      complaints: {
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      },
    },
  });

  return row ? mapOrg(row, true) : null;
}

export async function createAndEvaluateOrganization(
  input: OrganizationInput
): Promise<OrganizationRecord> {
  const client = await ensureDb();
  const evaluation = evaluateOrganization(input, []);
  const slug = `${slugify(input.name)}-${Date.now().toString(36).slice(-4)}`;

  const created = await client.organization.create({
    data: {
      slug,
      name: input.name,
      domain: input.domain,
      websiteUrl: input.websiteUrl,
      registrationNumber: input.registrationNumber,
      jurisdiction: input.jurisdiction,
      incorporationYear: input.incorporationYear,
      registrationStatus: input.registrationStatus,
      contactEmail: input.contactEmail,
      internshipTitle: input.internshipTitle,
      internshipDescription: input.internshipDescription,
      stipendMonthly: input.stipendMonthly,
      durationWeeks: input.durationWeeks,
      officeAddress: input.officeAddress,
      linkedinUrl: input.linkedinUrl,
      hasSsl: Boolean(input.hasSsl),
      domainAgeDays: input.domainAgeDays ?? null,
      liveHttpStatus: input.liveHttpStatus ?? null,
      overallScore: evaluation.overallScore,
      verdict: evaluation.verdict,
      registrationScore: evaluation.registrationScore,
      websiteScore: evaluation.websiteScore,
      descriptionScore: evaluation.descriptionScore,
      complaintScore: evaluation.complaintScore,
      presenceScore: evaluation.presenceScore,
      signals: evaluation.signals as unknown as Prisma.InputJsonValue,
      redFlags: evaluation.redFlags as unknown as Prisma.InputJsonValue,
      positiveIndicators:
        evaluation.positiveIndicators as unknown as Prisma.InputJsonValue,
    },
    include: { complaints: true },
  });

  return mapOrg(created, true);
}

export async function addComplaintAndReevaluate(params: {
  organizationId: number;
  category: ComplaintCategory;
  severity: ComplaintSeverity;
  summary: string;
  reporterRole: string;
}): Promise<{
  complaint: ComplaintRecord;
  organization: OrganizationRecord;
} | null> {
  const client = await ensureDb();
  const existing = await getOrganizationById(params.organizationId);
  if (!existing) return null;

  const createdComplaint = await client.complaint.create({
    data: {
      organizationId: params.organizationId,
      category: params.category,
      severity: params.severity,
      summary: params.summary,
      reporterRole: params.reporterRole,
    },
  });

  const allComplaints = await client.complaint.findMany({
    where: { organizationId: params.organizationId },
    select: { category: true, severity: true, summary: true },
  });

  const evaluation = evaluateOrganization(
    existing,
    allComplaints.map((c) => ({
      category: c.category as ComplaintCategory,
      severity: c.severity as ComplaintSeverity,
      summary: c.summary,
    }))
  );

  const updated = await client.organization.update({
    where: { id: params.organizationId },
    data: {
      overallScore: evaluation.overallScore,
      verdict: evaluation.verdict,
      registrationScore: evaluation.registrationScore,
      websiteScore: evaluation.websiteScore,
      descriptionScore: evaluation.descriptionScore,
      complaintScore: evaluation.complaintScore,
      presenceScore: evaluation.presenceScore,
      signals: evaluation.signals as unknown as Prisma.InputJsonValue,
      redFlags: evaluation.redFlags as unknown as Prisma.InputJsonValue,
      positiveIndicators:
        evaluation.positiveIndicators as unknown as Prisma.InputJsonValue,
      evaluatedAt: new Date(),
    },
    include: {
      complaints: {
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      },
    },
  });

  return {
    complaint: {
      id: createdComplaint.id,
      organizationId: createdComplaint.organizationId,
      category: createdComplaint.category as ComplaintCategory,
      severity: createdComplaint.severity as ComplaintSeverity,
      summary: createdComplaint.summary,
      reporterRole: createdComplaint.reporterRole,
      createdAt: createdComplaint.createdAt.toISOString(),
    },
    organization: mapOrg(updated, true),
  };
}
