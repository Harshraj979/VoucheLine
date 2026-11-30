import { randomUUID } from "crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { SEED_ORGANIZATIONS } from "./seed";
import { evaluateOrganization } from "./verifier";
import type {
  ComplaintCategory,
  ComplaintRecord,
  ComplaintSeverity,
  ComplaintStatus,
  OrganizationInput,
  OrganizationRecord,
  RegistrationStatus,
  VerificationSignal,
  Verdict,
} from "./types";

declare global {
  var __vouchlineSeedPromise: Promise<void> | undefined;
}

/** Errors carrying a machine-readable code so routes can map them (409 etc.). */
export function codedError(code: string, message: string): Error {
  const err = new Error(message) as Error & { code?: string };
  err.code = code;
  return err;
}

export function getErrorCode(err: unknown): string | undefined {
  if (err instanceof Error) return (err as Error & { code?: string }).code;
  return undefined;
}

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || `org-${Date.now()}`
  );
}

function normalizeRegistrationNumber(value: string | null | undefined): string {
  // The database stores this as a plain required string (no NULLs):
  // an org with no registration number on record stores "".
  return (value ?? "").trim();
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
    registrationNumber: row.registrationNumber ?? null,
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
    // The database has no updated_at column; fall back to createdAt so
    // the record shape stays the same for the UI.
    updatedAt: row.createdAt.toISOString(),
  };

  if (includeComplaints && "complaints" in row) {
    record.complaints = row.complaints.map((c) => ({
      id: c.id,
      organizationId: c.organizationId,
      category: c.category as ComplaintCategory,
      severity: c.severity as ComplaintSeverity,
      // The database has no complaint status column; every stored
      // complaint reads back as PENDING.
      status: "PENDING" as ComplaintStatus,
      summary: c.summary,
      reporterRole: c.reporterRole,
      createdAt: c.createdAt.toISOString(),
    }));
  }

  return record;
}

function orgCreateData(
  input: OrganizationInput,
  evaluation: ReturnType<typeof evaluateOrganization>,
  slug: string
): Prisma.OrganizationCreateInput {
  return {
    slug,
    name: input.name,
    domain: input.domain.trim().toLowerCase(),
    websiteUrl: input.websiteUrl,
    registrationNumber: normalizeRegistrationNumber(input.registrationNumber),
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
  };
}

function scoreUpdateData(evaluation: ReturnType<typeof evaluateOrganization>) {
  return {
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
  };
}

async function seedIfEmpty(): Promise<void> {
  // One transaction + upsert on slug: a crash or a concurrent first request
  // can no longer leave a permanently half-seeded registry.
  await prisma.$transaction(async (tx) => {
    const count = await tx.organization.count();
    if (count > 0) return;

    for (const item of SEED_ORGANIZATIONS) {
      const evaluation = evaluateOrganization(item.input, item.complaints);
      await tx.organization.upsert({
        where: { slug: slugify(item.input.name) },
        update: {},
        create: {
          ...orgCreateData(item.input, evaluation, slugify(item.input.name)),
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
  });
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
  take?: number;
  skip?: number;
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
    where.verdict = filters.verdict as Verdict;
  }

  // Bounded reads: default 50, max 100.
  const take = Math.min(Math.max(filters?.take ?? 50, 1), 100);
  const skip = Math.max(filters?.skip ?? 0, 0);

  const rows = await client.organization.findMany({
    where,
    include: { _count: { select: { complaints: true } } },
    orderBy: [{ evaluatedAt: "desc" }, { id: "desc" }],
    take,
    skip,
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
  const domain = input.domain.trim().toLowerCase();

  const existing = await client.organization.findFirst({ where: { domain } });
  if (existing) {
    throw codedError(
      "DUPLICATE_DOMAIN",
      "An organization with this domain already exists"
    );
  }

  const evaluation = evaluateOrganization(input, []);
  // Random suffix, not Date.now(): two orgs created in the same millisecond
  // no longer collide on the unique slug.
  const slug = `${slugify(input.name)}-${randomUUID().slice(0, 8)}`;

  const created = await client.organization.create({
    data: orgCreateData(input, evaluation, slug),
    include: { complaints: true },
  });

  return mapOrg(created, true);
}

export async function updateOrganizationAndReevaluate(
  id: number,
  input: OrganizationInput,
  probe?: { hasSsl: boolean; liveHttpStatus: number | null }
): Promise<OrganizationRecord | null> {
  const client = await ensureDb();
  const existing = await getOrganizationById(id);
  if (!existing) return null;

  const domain = input.domain.trim().toLowerCase();
  if (domain !== existing.domain.toLowerCase()) {
    const clash = await client.organization.findFirst({ where: { domain } });
    if (clash) {
      throw codedError(
        "DUPLICATE_DOMAIN",
        "An organization with this domain already exists"
      );
    }
  }

  const merged: OrganizationInput = {
    ...existing,
    ...input,
    hasSsl: probe?.hasSsl ?? input.hasSsl ?? existing.hasSsl,
    liveHttpStatus:
      probe?.liveHttpStatus ?? input.liveHttpStatus ?? existing.liveHttpStatus,
    domainAgeDays: input.domainAgeDays ?? existing.domainAgeDays,
  };
  const evaluation = evaluateOrganization(merged, existing.complaints ?? []);

  const updated = await client.organization.update({
    where: { id },
    data: {
      name: input.name,
      domain,
      websiteUrl: input.websiteUrl,
      registrationNumber: normalizeRegistrationNumber(input.registrationNumber),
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
      hasSsl: Boolean(merged.hasSsl),
      domainAgeDays: merged.domainAgeDays ?? null,
      liveHttpStatus: merged.liveHttpStatus ?? null,
      ...scoreUpdateData(evaluation),
    },
    include: {
      complaints: {
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      },
    },
  });

  return mapOrg(updated, true);
}

export async function deleteOrganization(id: number): Promise<boolean> {
  const client = await ensureDb();
  const existing = await client.organization.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) return false;
  // Complaints are removed by the schema's onDelete: Cascade.
  await client.organization.delete({ where: { id } });
  return true;
}

export async function reevaluateOrganization(
  id: number,
  probe?: { hasSsl: boolean; liveHttpStatus: number | null }
): Promise<OrganizationRecord | null> {
  const client = await ensureDb();
  const existing = await getOrganizationById(id);
  if (!existing) return null;

  const merged: OrganizationInput = {
    ...existing,
    ...(probe
      ? { hasSsl: probe.hasSsl, liveHttpStatus: probe.liveHttpStatus }
      : {}),
  };
  const evaluation = evaluateOrganization(merged, existing.complaints ?? []);

  const updated = await client.organization.update({
    where: { id },
    data: {
      hasSsl: Boolean(merged.hasSsl),
      liveHttpStatus: merged.liveHttpStatus ?? null,
      ...scoreUpdateData(evaluation),
    },
    include: {
      complaints: {
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      },
    },
  });

  return mapOrg(updated, true);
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
  const normalizedSummary = params.summary.trim().replace(/\s+/g, " ");
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

  // Atomic: create + re-read + re-score + update in one transaction, so two
  // concurrent complaints cannot overwrite each other's deduction.
  return client.$transaction(async (tx) => {
    const existingRow = await tx.organization.findUnique({
      where: { id: params.organizationId },
      include: {
        complaints: {
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        },
      },
    });
    if (!existingRow) return null;
    const existing = mapOrg(existingRow, true);

    // Dedupe: an identical (category, severity, normalized summary) report
    // for this org within 24h is a duplicate submission, not a new signal.
    const recent = await tx.complaint.findMany({
      where: {
        organizationId: params.organizationId,
        createdAt: { gte: since24h },
      },
      select: { category: true, severity: true, summary: true },
    });
    const isDuplicate = recent.some(
      (c) =>
        c.category === params.category &&
        c.severity === params.severity &&
        c.summary.trim().replace(/\s+/g, " ").toLowerCase() ===
          normalizedSummary.toLowerCase()
    );
    if (isDuplicate) {
      throw codedError(
        "DUPLICATE_COMPLAINT",
        "An identical complaint was already filed for this organization in the last 24 hours"
      );
    }

    const createdComplaint = await tx.complaint.create({
      data: {
        organizationId: params.organizationId,
        category: params.category,
        severity: params.severity,
        summary: normalizedSummary,
        reporterRole: params.reporterRole,
      },
    });

    const allComplaints = await tx.complaint.findMany({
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

    const updated = await tx.organization.update({
      where: { id: params.organizationId },
      data: scoreUpdateData(evaluation),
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
        status: "PENDING" as ComplaintStatus,
        summary: createdComplaint.summary,
        reporterRole: createdComplaint.reporterRole,
        createdAt: createdComplaint.createdAt.toISOString(),
      },
      organization: mapOrg(updated, true),
    };
  });
}
