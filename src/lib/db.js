import { randomUUID } from "crypto";
import { prisma } from "./prisma";
import { SEED_ORGANIZATIONS } from "./seed";
import { evaluateOrganization } from "./verifier";

export function codedError(code, message) {
  const err = new Error(message);
  err.code = code;
  return err;
}

export function getErrorCode(err) {
  return err instanceof Error ? err.code : undefined;
}

function slugify(name) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || `org-${Date.now()}`
  );
}

function normalizeRegistrationNumber(value) {
  return (value ?? "").trim();
}

function mapOrg(row, includeComplaints = false) {
  const complaintCount =
    "_count" in row
      ? row._count.complaints
      : "complaints" in row
        ? row.complaints.length
        : 0;

  const record = {
    id: row.id,
    slug: row.slug,
    name: row.name,
    domain: row.domain,
    websiteUrl: row.websiteUrl,
    registrationNumber: row.registrationNumber || null,
    jurisdiction: row.jurisdiction,
    incorporationYear: row.incorporationYear,
    registrationStatus: row.registrationStatus,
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
    verdict: row.verdict,
    registrationScore: row.registrationScore,
    websiteScore: row.websiteScore,
    descriptionScore: row.descriptionScore,
    complaintScore: row.complaintScore,
    presenceScore: row.presenceScore,
    signals: row.signals,
    redFlags: row.redFlags,
    positiveIndicators: row.positiveIndicators,
    complaintCount,
    evaluatedAt: row.evaluatedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.createdAt.toISOString(),
  };

  if (includeComplaints && "complaints" in row) {
    record.complaints = row.complaints.map((c) => ({
      id: c.id,
      organizationId: c.organizationId,
      category: c.category,
      severity: c.severity,
      status: "PENDING",
      summary: c.summary,
      reporterRole: c.reporterRole,
      createdAt: c.createdAt.toISOString(),
    }));
  }

  return record;
}

function orgCreateData(input, evaluation, slug) {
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
    signals: evaluation.signals,
    redFlags: evaluation.redFlags,
    positiveIndicators: evaluation.positiveIndicators,
  };
}

function scoreUpdateData(evaluation) {
  return {
    overallScore: evaluation.overallScore,
    verdict: evaluation.verdict,
    registrationScore: evaluation.registrationScore,
    websiteScore: evaluation.websiteScore,
    descriptionScore: evaluation.descriptionScore,
    complaintScore: evaluation.complaintScore,
    presenceScore: evaluation.presenceScore,
    signals: evaluation.signals,
    redFlags: evaluation.redFlags,
    positiveIndicators: evaluation.positiveIndicators,
    evaluatedAt: new Date(),
  };
}

async function seedIfEmpty() {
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

export async function ensureDb() {
  if (!globalThis.__vouchlineSeedPromise) {
    globalThis.__vouchlineSeedPromise = seedIfEmpty().catch((err) => {
      globalThis.__vouchlineSeedPromise = undefined;
      throw err;
    });
  }
  await globalThis.__vouchlineSeedPromise;
  return prisma;
}

export async function listOrganizations(filters) {
  const client = await ensureDb();
  const where = {};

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

export async function getOrganizationById(id) {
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

export async function createAndEvaluateOrganization(input) {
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
  const slug = `${slugify(input.name)}-${randomUUID().slice(0, 8)}`;

  const created = await client.organization.create({
    data: orgCreateData(input, evaluation, slug),
    include: { complaints: true },
  });

  return mapOrg(created, true);
}

export async function updateOrganizationAndReevaluate(id, input, probe) {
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

  const merged = {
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

export async function deleteOrganization(id) {
  const client = await ensureDb();
  const existing = await client.organization.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) return false;
  await client.organization.delete({ where: { id } });
  return true;
}

export async function reevaluateOrganization(id, probe) {
  const client = await ensureDb();
  const existing = await getOrganizationById(id);
  if (!existing) return null;

  const merged = {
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

export async function addComplaintAndReevaluate(params) {
  const client = await ensureDb();
  const normalizedSummary = params.summary.trim().replace(/\s+/g, " ");
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

  // Run insert + re-score inside one transaction so concurrent complaints cannot overwrite scores.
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

    const evaluation = evaluateOrganization(existing, allComplaints);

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
        category: createdComplaint.category,
        severity: createdComplaint.severity,
        status: "PENDING",
        summary: createdComplaint.summary,
        reporterRole: createdComplaint.reporterRole,
        createdAt: createdComplaint.createdAt.toISOString(),
      },
      organization: mapOrg(updated, true),
    };
  });
}
