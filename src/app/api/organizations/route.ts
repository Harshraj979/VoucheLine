import { NextRequest, NextResponse } from "next/server";
import { createAndEvaluateOrganization, listOrganizations } from "@/lib/db";
import { probeWebsiteSignals, safeHttpUrl } from "@/lib/verifier";
import type { OrganizationInput, RegistrationStatus } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") ?? undefined;
    const verdict = searchParams.get("verdict") ?? undefined;
    const organizations = await listOrganizations({ query, verdict });
    return NextResponse.json({ organizations });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load organizations",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<OrganizationInput>;
    const name = body.name?.trim().slice(0, 160) ?? "";
    const internshipTitle = body.internshipTitle?.trim().slice(0, 160) ?? "";
    const internshipDescription =
      body.internshipDescription?.trim().slice(0, 8000) ?? "";

    if (!name || !internshipTitle || !internshipDescription) {
      return NextResponse.json(
        {
          error:
            "Organization name, internship title, and role description are required.",
        },
        { status: 400 }
      );
    }

    const rawUrl = (body.websiteUrl ?? "").trim().slice(0, 300);
    const normalizedUrl = rawUrl
      ? safeHttpUrl(rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`)
      : "";

    let domain = "";
    if (normalizedUrl) {
      try {
        domain = new URL(normalizedUrl).hostname.replace(/^www\./, "");
      } catch {
        domain = "";
      }
    }

    const probe = normalizedUrl
      ? await probeWebsiteSignals(normalizedUrl)
      : { hasSsl: false, liveHttpStatus: null, reachable: false };

    const validStatuses: RegistrationStatus[] = [
      "ACTIVE",
      "PENDING",
      "UNVERIFIED",
      "STRUCK_OFF",
    ];
    const registrationStatus = validStatuses.includes(
      body.registrationStatus as RegistrationStatus
    )
      ? (body.registrationStatus as RegistrationStatus)
      : "UNVERIFIED";

    const currentYear = new Date().getFullYear();
    const incorporationYear =
      typeof body.incorporationYear === "number" &&
      Number.isInteger(body.incorporationYear) &&
      body.incorporationYear >= 1900 &&
      body.incorporationYear <= currentYear
        ? body.incorporationYear
        : null;

    const durationWeeks =
      typeof body.durationWeeks === "number" &&
      Number.isInteger(body.durationWeeks) &&
      body.durationWeeks >= 1 &&
      body.durationWeeks <= 104
        ? body.durationWeeks
        : null;

    const input: OrganizationInput = {
      name,
      domain,
      websiteUrl: normalizedUrl,
      registrationNumber: (body.registrationNumber ?? "UNVERIFIED")
        .trim()
        .slice(0, 40),
      jurisdiction: (body.jurisdiction ?? "Not Disclosed").trim().slice(0, 100),
      incorporationYear,
      registrationStatus,
      contactEmail: (body.contactEmail ?? "").trim().slice(0, 160),
      internshipTitle,
      internshipDescription,
      stipendMonthly: (body.stipendMonthly ?? "Undisclosed").trim().slice(0, 60),
      durationWeeks,
      officeAddress: (body.officeAddress ?? "").trim().slice(0, 240),
      linkedinUrl: safeHttpUrl((body.linkedinUrl ?? "").trim().slice(0, 300)),
      hasSsl: probe.hasSsl,
      domainAgeDays: null,
      liveHttpStatus: probe.liveHttpStatus,
    };

    const organization = await createAndEvaluateOrganization(input);
    return NextResponse.json({ organization }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to evaluate organization",
      },
      { status: 500 }
    );
  }
}
