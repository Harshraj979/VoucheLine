import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  deleteOrganization,
  getErrorCode,
  getOrganizationById,
  reevaluateOrganization,
  updateOrganizationAndReevaluate,
} from "@/lib/db";
import { probeWebsiteSignals } from "@/lib/verifier";
import { assertSameOrigin, requireAuth } from "@/lib/auth";
import {
  isHttpUrl,
  normalizeUrlFields,
  parseBody,
  parsePositiveIntId,
} from "@/lib/validation";
import type { OrganizationInput } from "@/lib/types";

const CURRENT_YEAR = new Date().getFullYear();

async function parseJsonBody(request: NextRequest): Promise<unknown> {
  try {
    const text = await request.text();
    if (!text.trim()) return undefined;
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

const updateOrgSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  websiteUrl: z
    .string()
    .trim()
    .max(2048)
    .refine(isHttpUrl, { message: "websiteUrl must be a valid http(s) URL" })
    .optional(),
  registrationNumber: z.string().trim().max(100).nullable().optional(),
  jurisdiction: z.string().trim().max(200).optional(),
  incorporationYear: z
    .number()
    .int()
    .min(1900)
    .max(CURRENT_YEAR)
    .nullable()
    .optional(),
  registrationStatus: z
    .enum(["ACTIVE", "PENDING", "UNVERIFIED", "STRUCK_OFF"])
    .optional(),
  contactEmail: z.string().trim().email().max(254).optional(),
  internshipTitle: z.string().trim().min(1).max(200).optional(),
  internshipDescription: z.string().trim().min(10).max(5000).optional(),
  stipendMonthly: z.string().trim().max(100).optional(),
  durationWeeks: z.number().int().min(1).max(104).nullable().optional(),
  officeAddress: z.string().trim().max(500).optional(),
  linkedinUrl: z
    .string()
    .trim()
    .max(2048)
    .optional()
    .refine((v) => v === undefined || v === "" || isHttpUrl(v), {
      message: "linkedinUrl must be a valid http(s) URL or empty",
    }),
});

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await requireAuth(request))) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    const { id } = await context.params;
    const numericId = parsePositiveIntId(id);
    if (numericId === null) {
      return NextResponse.json({ error: "Invalid organization id" }, { status: 400 });
    }

    const organization = await getOrganizationById(numericId);
    if (!organization) {
      return NextResponse.json({ error: "Organization not found" }, { status: 404 });
    }

    return NextResponse.json({ organization });
  } catch (err) {
    console.error("GET /api/organizations/[id] failed", err);
    return NextResponse.json(
      { error: "Failed to load organization" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await requireAuth(request))) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    if (!assertSameOrigin(request)) {
      return NextResponse.json({ error: "Cross-origin request forbidden" }, { status: 403 });
    }
    const { id } = await context.params;
    const numericId = parsePositiveIntId(id);
    if (numericId === null) {
      return NextResponse.json({ error: "Invalid organization id" }, { status: 400 });
    }

    const rawBody = await parseJsonBody(request);
    if (rawBody === null) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    if (rawBody !== undefined && (typeof rawBody !== "object" || Array.isArray(rawBody))) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const existing = await getOrganizationById(numericId);
    if (!existing) {
      return NextResponse.json({ error: "Organization not found" }, { status: 404 });
    }

    if (rawBody === undefined || Object.keys(rawBody as object).length === 0) {
      const probe = await probeWebsiteSignals(existing.websiteUrl);
      const organization = await reevaluateOrganization(numericId, probe);
      if (!organization) {
        return NextResponse.json({ error: "Organization not found" }, { status: 404 });
      }
      return NextResponse.json({ organization });
    }

    const normalized = normalizeUrlFields(
      rawBody as Record<string, unknown>,
      ["websiteUrl", "linkedinUrl"]
    );
    const parsed = parseBody(updateOrgSchema, normalized);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const data = parsed.data;

    const websiteUrl = data.websiteUrl ?? existing.websiteUrl;
    const domain = new URL(websiteUrl).hostname.replace(/^www\./, "").toLowerCase();
    const probe = await probeWebsiteSignals(websiteUrl);

    const merged: OrganizationInput = {
      ...existing,
      name: data.name ?? existing.name,
      domain,
      websiteUrl,
      registrationNumber:
        data.registrationNumber !== undefined
          ? (data.registrationNumber?.trim() || null)
          : existing.registrationNumber,
      jurisdiction: data.jurisdiction ?? existing.jurisdiction,
      incorporationYear:
        data.incorporationYear !== undefined
          ? data.incorporationYear
          : existing.incorporationYear,
      registrationStatus: data.registrationStatus ?? existing.registrationStatus,
      contactEmail: data.contactEmail ?? existing.contactEmail,
      internshipTitle: data.internshipTitle ?? existing.internshipTitle,
      internshipDescription:
        data.internshipDescription ?? existing.internshipDescription,
      stipendMonthly: data.stipendMonthly ?? existing.stipendMonthly,
      durationWeeks:
        data.durationWeeks !== undefined ? data.durationWeeks : existing.durationWeeks,
      officeAddress: data.officeAddress ?? existing.officeAddress,
      linkedinUrl: data.linkedinUrl ?? existing.linkedinUrl,
      hasSsl: probe.hasSsl,
      domainAgeDays: existing.domainAgeDays,
      liveHttpStatus: probe.liveHttpStatus,
    };

    const organization = await updateOrganizationAndReevaluate(numericId, merged, probe);
    if (!organization) {
      return NextResponse.json({ error: "Organization not found" }, { status: 404 });
    }
    return NextResponse.json({ organization });
  } catch (err) {
    if (getErrorCode(err) === "DUPLICATE_DOMAIN") {
      return NextResponse.json(
        { error: "An organization with this domain already exists" },
        { status: 409 }
      );
    }
    console.error("PATCH /api/organizations/[id] failed", err);
    return NextResponse.json(
      { error: "Failed to re-evaluate organization" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await requireAuth(request))) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    if (!assertSameOrigin(request)) {
      return NextResponse.json({ error: "Cross-origin request forbidden" }, { status: 403 });
    }
    const { id } = await context.params;
    const numericId = parsePositiveIntId(id);
    if (numericId === null) {
      return NextResponse.json({ error: "Invalid organization id" }, { status: 400 });
    }

    const deleted = await deleteOrganization(numericId);
    if (!deleted) {
      return NextResponse.json({ error: "Organization not found" }, { status: 404 });
    }
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error("DELETE /api/organizations/[id] failed", err);
    return NextResponse.json(
      { error: "Failed to delete organization" },
      { status: 500 }
    );
  }
}
