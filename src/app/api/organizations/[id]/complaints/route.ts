import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { addComplaintAndReevaluate, getErrorCode } from "@/lib/db";
import { assertSameOrigin, requireAuth } from "@/lib/auth";

const ID_PATTERN = /^\d+$/;

function parseId(raw: string): number | null {
  if (!ID_PATTERN.test(raw)) return null;
  const id = parseInt(raw, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// No silent coercion: a present-but-invalid category/severity is a 400.
// reporterRole defaults only when absent or empty after trimming.
const complaintSchema = z.object({
  category: z.enum([
    "UPFRONT_FEE",
    "UNPAID_STIPEND",
    "FAKE_OFFER",
    "DATA_HARVESTING",
    "CERTIFICATE_MILL",
    "GHOSTING",
  ]),
  severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  summary: z.string().trim().min(10).max(2000),
  reporterRole: z.string().trim().max(100).optional(),
});

function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid input";
}

export async function POST(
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
    const numericId = parseId(id);
    if (numericId === null) {
      return NextResponse.json({ error: "Invalid organization id" }, { status: 400 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const parsed = complaintSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 });
    }

    const result = await addComplaintAndReevaluate({
      organizationId: numericId,
      category: parsed.data.category,
      severity: parsed.data.severity,
      summary: parsed.data.summary,
      reporterRole:
        parsed.data.reporterRole && parsed.data.reporterRole.trim()
          ? parsed.data.reporterRole.trim()
          : "Student Applicant",
    });

    if (!result) {
      return NextResponse.json({ error: "Organization not found" }, { status: 404 });
    }

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (getErrorCode(err) === "DUPLICATE_COMPLAINT") {
      return NextResponse.json(
        { error: "An identical complaint was already filed for this organization in the last 24 hours" },
        { status: 409 }
      );
    }
    console.error("POST /api/organizations/[id]/complaints failed", err);
    return NextResponse.json(
      { error: "Failed to record complaint" },
      { status: 500 }
    );
  }
}
