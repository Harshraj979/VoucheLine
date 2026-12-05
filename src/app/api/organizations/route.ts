import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createAndEvaluateOrganization,
  getErrorCode,
  listOrganizations,
} from "@/lib/db";
import { probeWebsiteSignals } from "@/lib/verifier";
import { assertSameOrigin, requireAuth } from "@/lib/auth";
import { isHttpUrl, normalizeUrlFields, parseBody } from "@/lib/validation";
import type { OrganizationInput } from "@/lib/types";

const CURRENT_YEAR = new Date().getFullYear();

const listQuerySchema = z.object({
  q: z.string().max(200).optional(),
  verdict: z.enum(["VERIFIED", "CAUTION", "FLAGGED"]).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  page: z.coerce.number().int().min(1).default(1),
});

const createOrgSchema = z.object({
  name: z.string().trim().min(1).max(160),
  domain: z.string().trim().toLowerCase().max(253).optional(),
  websiteUrl: z
    .string()
    .trim()
    .max(2048)
    .refine(isHttpUrl, { message: "websiteUrl must be a valid http(s) URL" }),
  registrationNumber: z.string().trim().max(40).nullable().optional(),
  jurisdiction: z.string().trim().max(100).optional(),
  incorporationYear: z
    .number()
    .int()
    .min(1900)
    .max(CURRENT_YEAR)
    .nullable()
    .optional(),
  registrationStatus: z
    .enum(["ACTIVE", "PENDING", "UNVERIFIED", "STRUCK_OFF"])
    .optional()
    .default("UNVERIFIED"),
  contactEmail: z.string().trim().email().max(160),
  internshipTitle: z.string().trim().min(1).max(160),
  internshipDescription: z.string().trim().min(10).max(5000),
  stipendMonthly: z.string().trim().max(60).optional(),
  durationWeeks: z.number().int().min(1).max(104).nullable().optional(),
  officeAddress: z.string().trim().max(240).optional(),
  linkedinUrl: z
    .string()
    .trim()
    .max(2048)
    .optional()
    .refine((v) => v === undefined || v === "" || isHttpUrl(v), {
      message: "linkedinUrl must be a valid http(s) URL or empty",
    }),
});

export async function GET(request: NextRequest) {
  try {
    if (!(await requireAuth(request))) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const parsed = parseBody(listQuerySchema, {
      q: searchParams.get("q") ?? undefined,
      verdict: searchParams.get("verdict") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      page: searchParams.get("page") ?? undefined,
    });
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const { q, verdict, limit, page } = parsed.data;
    const organizations = await listOrganizations({
      query: q,
      verdict,
      take: limit,
      skip: (page - 1) * limit,
    });
    return NextResponse.json({ organizations, limit, page });
  } catch (err) {
    console.error("GET /api/organizations failed", err);
    return NextResponse.json(
      { error: "Failed to load organizations" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!(await requireAuth(request))) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    if (!assertSameOrigin(request)) {
      return NextResponse.json({ error: "Cross-origin request forbidden" }, { status: 403 });
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    if (rawBody === null || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const normalized = normalizeUrlFields(
      rawBody as Record<string, unknown>,
      ["websiteUrl", "linkedinUrl"]
    );
    const parsed = parseBody(createOrgSchema, normalized);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const data = parsed.data;

    const derivedDomain = new URL(data.websiteUrl).hostname
      .replace(/^www\./, "")
      .toLowerCase();
    if (data.domain && data.domain !== derivedDomain) {
      return NextResponse.json(
        { error: "domain does not match websiteUrl" },
        { status: 400 }
      );
    }

    const probe = await probeWebsiteSignals(data.websiteUrl);

    const input: OrganizationInput = {
      name: data.name,
      domain: derivedDomain,
      websiteUrl: data.websiteUrl,
      registrationNumber: data.registrationNumber?.trim() || "",
      jurisdiction: (data.jurisdiction ?? "Not Disclosed").trim() || "Not Disclosed",
      incorporationYear: data.incorporationYear ?? null,
      registrationStatus: data.registrationStatus,
      contactEmail: data.contactEmail,
      internshipTitle: data.internshipTitle,
      internshipDescription: data.internshipDescription,
      stipendMonthly: (data.stipendMonthly ?? "Undisclosed").trim() || "Undisclosed",
      durationWeeks: data.durationWeeks ?? null,
      officeAddress: (data.officeAddress ?? "").trim(),
      linkedinUrl: (data.linkedinUrl ?? "").trim(),
      hasSsl: probe.hasSsl,
      domainAgeDays: null,
      liveHttpStatus: probe.liveHttpStatus,
    };

    const organization = await createAndEvaluateOrganization(input);
    return NextResponse.json({ organization }, { status: 201 });
  } catch (err) {
    if (getErrorCode(err) === "DUPLICATE_DOMAIN") {
      return NextResponse.json(
        { error: "An organization with this domain already exists" },
        { status: 409 }
      );
    }
    console.error("POST /api/organizations failed", err);
    return NextResponse.json(
      { error: "Failed to evaluate organization" },
      { status: 500 }
    );
  }
}
