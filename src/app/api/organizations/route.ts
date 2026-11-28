import { NextRequest, NextResponse } from "next/server";
import { createAndEvaluateOrganization, listOrganizations } from "@/lib/db";
import { probeWebsiteSignals } from "@/lib/verifier";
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
    if (!body.name?.trim() || !body.internshipTitle?.trim() || !body.internshipDescription?.trim()) {
      return NextResponse.json(
        {
          error:
            "Organization name, internship title, and role description are required.",
        },
        { status: 400 }
      );
    }

    const websiteUrl = (body.websiteUrl ?? "").trim();
    let domain = (body.domain ?? "").trim();
    if (!domain && websiteUrl) {
      try {
        domain = new URL(
          websiteUrl.startsWith("http") ? websiteUrl : `https://${websiteUrl}`
        ).hostname.replace(/^www\./, "");
      } catch {
        domain = "";
      }
    }

    const normalizedUrl =
      websiteUrl && !websiteUrl.startsWith("http")
        ? `https://${websiteUrl}`
        : websiteUrl;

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

    const input: OrganizationInput = {
      name: body.name.trim(),
      domain,
      websiteUrl: normalizedUrl,
      registrationNumber: (body.registrationNumber ?? "UNVERIFIED").trim(),
      jurisdiction: (body.jurisdiction ?? "Not Disclosed").trim(),
      incorporationYear:
        typeof body.incorporationYear === "number" &&
        !Number.isNaN(body.incorporationYear)
          ? body.incorporationYear
          : null,
      registrationStatus,
      contactEmail: (body.contactEmail ?? "").trim(),
      internshipTitle: body.internshipTitle.trim(),
      internshipDescription: body.internshipDescription.trim(),
      stipendMonthly: (body.stipendMonthly ?? "Undisclosed").trim(),
      durationWeeks:
        typeof body.durationWeeks === "number" &&
        !Number.isNaN(body.durationWeeks)
          ? body.durationWeeks
          : null,
      officeAddress: (body.officeAddress ?? "").trim(),
      linkedinUrl: (body.linkedinUrl ?? "").trim(),
      hasSsl: body.hasSsl ?? probe.hasSsl,
      domainAgeDays:
        typeof body.domainAgeDays === "number" &&
        !Number.isNaN(body.domainAgeDays)
          ? body.domainAgeDays
          : null,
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
