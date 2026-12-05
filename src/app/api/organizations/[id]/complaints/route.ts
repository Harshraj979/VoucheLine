import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { addComplaintAndReevaluate, getErrorCode } from "@/lib/db";
import { assertSameOrigin, requireAuth } from "@/lib/auth";
import { parseBody, parsePositiveIntId } from "@/lib/validation";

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
    const numericId = parsePositiveIntId(id);
    if (numericId === null) {
      return NextResponse.json({ error: "Invalid organization id" }, { status: 400 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const parsed = parseBody(complaintSchema, body);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const result = await addComplaintAndReevaluate({
      organizationId: numericId,
      category: parsed.data.category,
      severity: parsed.data.severity,
      summary: parsed.data.summary,
      reporterRole: parsed.data.reporterRole?.trim() || "Student Applicant",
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
