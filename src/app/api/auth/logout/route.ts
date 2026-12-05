import { NextRequest, NextResponse } from "next/server";
import { assertSameOrigin, COOKIE_NAME, COOKIE_OPTIONS } from "@/lib/auth";

export async function POST(req: NextRequest) {
  if (!assertSameOrigin(req)) {
    return NextResponse.json(
      { error: "Cross-origin request rejected." },
      { status: 403 }
    );
  }
  const res = NextResponse.json({ ok: true });
  // Match COOKIE_OPTIONS attributes so Secure cookies are cleared properly in production.
  res.cookies.set(COOKIE_NAME, "", { ...COOKIE_OPTIONS, maxAge: 0 });
  return res;
}
