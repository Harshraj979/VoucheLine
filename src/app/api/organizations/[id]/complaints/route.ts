import { NextRequest, NextResponse } from "next/server";
import { addComplaintAndReevaluate } from "@/lib/db";
import type { ComplaintCategory, ComplaintSeverity } from "@/lib/types";

const VALID_CATEGORIES: ComplaintCategory[] = [
  "UPFRONT_FEE",
  "UNPAID_STIPEND",
  "FAKE_OFFER",
  "DATA_HARVESTING",
  "CERTIFICATE_MILL",
  "GHOSTING",
];

const VALID_SEVERITIES: ComplaintSeverity[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
];

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "Invalid organization id" }, { status: 400 });
    }

    const body = (await request.json()) as {
      category?: string;
      severity?: string;
      summary?: string;
      reporterRole?: string;
    };

    if (!body.summary?.trim() || body.summary.trim().length < 10) {
      return NextResponse.json(
        { error: "Complaint summary must be at least 10 characters." },
        { status: 400 }
      );
    }

    const category = VALID_CATEGORIES.includes(body.category as ComplaintCategory)
      ? (body.category as ComplaintCategory)
      : "FAKE_OFFER";
    const severity = VALID_SEVERITIES.includes(body.severity as ComplaintSeverity)
      ? (body.severity as ComplaintSeverity)
      : "MEDIUM";

    const result = await addComplaintAndReevaluate({
      organizationId: numericId,
      category,
      severity,
      summary: body.summary.trim(),
      reporterRole: (body.reporterRole ?? "Student Applicant").trim(),
    });

    if (!result) {
      return NextResponse.json({ error: "Organization not found" }, { status: 404 });
    }

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to record complaint",
      },
      { status: 500 }
    );
  }
}
