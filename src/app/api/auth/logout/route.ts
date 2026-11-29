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
  // Clear with exactly the attributes the cookie was set with, so the
  // browser actually deletes the Secure cookie in production.
  res.cookies.set(COOKIE_NAME, "", { ...COOKIE_OPTIONS, maxAge: 0 });
  return res;
}
