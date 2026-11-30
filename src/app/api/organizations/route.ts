import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createAndEvaluateOrganization,
  getErrorCode,
  listOrganizations,
} from "@/lib/db";
import { probeWebsiteSignals } from "@/lib/verifier";
import { assertSameOrigin, requireAuth } from "@/lib/auth";
import type { OrganizationInput } from "@/lib/types";

const CURRENT_YEAR = new Date().getFullYear();

const httpUrl = (message: string) =>
  z
    .string()
    .trim()
    .max(2048)
    .refine(
      (v) => {
        try {
          const u = new URL(v);
          return u.protocol === "http:" || u.protocol === "https:";
        } catch {
          return false;
        }
      },
      { message }
    );

const listQuerySchema = z.object({
  q: z.string().max(200).optional(),
  verdict: z.enum(["VERIFIED", "CAUTION", "FLAGGED"]).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  page: z.coerce.number().int().min(1).default(1),
});

const createOrgSchema = z.object({
  name: z.string().trim().min(1).max(160),
  // Domain is derived server-side from websiteUrl; a supplied value must
  // match it exactly, otherwise the request is rejected (no silent override).
  domain: z.string().trim().toLowerCase().max(253).optional(),
  websiteUrl: httpUrl("websiteUrl must be a valid http(s) URL"),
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
    .refine(
      (v) =>
        v === undefined ||
        v === "" ||
        (() => {
          try {
            const u = new URL(v);
            return u.protocol === "http:" || u.protocol === "https:";
          } catch {
            return false;
          }
        })(),
      { message: "linkedinUrl must be a valid http(s) URL or empty" }
    ),
});

function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid input";
}

async function parseJson(request: NextRequest): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    if (!(await requireAuth(request))) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const parsed = listQuerySchema.safeParse({
      q: searchParams.get("q") ?? undefined,
      verdict: searchParams.get("verdict") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      page: searchParams.get("page") ?? undefined,
    });
    if (!parsed.success) {
      return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 });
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

    const body = await parseJson(request);
    if (body === null || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    // Harsh's side accepted bare domains (e.g. "acme.com") by prepending
    // https:// before validating — keep that UX instead of 400ing them.
    const normalizedBody: Record<string, unknown> = { ...body };
    for (const key of ["websiteUrl", "linkedinUrl"] as const) {
      const v = normalizedBody[key];
      if (typeof v === "string") {
        const t = v.trim();
        if (t && !/^[a-z][a-z0-9+.-]*:\/\//i.test(t)) {
          normalizedBody[key] = `https://${t}`;
        }
      }
    }
    const parsed = createOrgSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 });
    }
    const data = parsed.data;

    // Derive the domain server-side from the validated website URL.
    const url = new URL(data.websiteUrl);
    const derivedDomain = url.hostname.replace(/^www\./, "").toLowerCase();
    if (data.domain && data.domain !== derivedDomain) {
      return NextResponse.json(
        { error: "domain does not match websiteUrl" },
        { status: 400 }
      );
    }

    // Probe the site ourselves. Client-supplied hasSsl / domainAgeDays /
    // liveHttpStatus are ignored entirely — they are never read from the body.
    const probe = await probeWebsiteSignals(data.websiteUrl);

    const input: OrganizationInput = {
      name: data.name,
      domain: derivedDomain,
      websiteUrl: data.websiteUrl,
      registrationNumber:
        data.registrationNumber && data.registrationNumber.trim()
          ? data.registrationNumber.trim()
          : null,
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
