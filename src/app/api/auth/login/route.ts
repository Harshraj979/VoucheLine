import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  assertSameOrigin,
  COOKIE_NAME,
  COOKIE_OPTIONS,
  dummyPasswordHash,
  hashPassword,
  signToken,
  verifyPassword,
} from "@/lib/auth";
import { loginSchema, parseBody } from "@/lib/validation";
import {
  authRateLimitKey,
  checkLoginRateLimit,
  clearLoginRateLimit,
  clientIp,
  recordLoginFailure,
} from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    if (!assertSameOrigin(req)) {
      return NextResponse.json(
        { error: "Cross-origin request rejected." },
        { status: 403 }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const rawEmail =
      typeof rawBody === "object" && rawBody !== null && "email" in rawBody
        ? String((rawBody as { email?: unknown }).email ?? "")
        : "";
    const rateKey = authRateLimitKey("login", clientIp(req), rawEmail);
    const limit = checkLoginRateLimit(rateKey);
    if (!limit.allowed) {
      const res = NextResponse.json(
        {
          error: `Too many login attempts. Try again in ${limit.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
      res.headers.set("Retry-After", String(limit.retryAfterSeconds));
      return res;
    }

    const parsed = parseBody(loginSchema, rawBody);
    if (!parsed.ok) {
      recordLoginFailure(rateKey);
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });
    // Always run scrypt even for unknown emails to prevent timing-based user enumeration.
    const check = verifyPassword(password, user?.passwordHash ?? dummyPasswordHash());
    if (!user || !check.ok) {
      recordLoginFailure(rateKey);
      return NextResponse.json(
        { error: "Incorrect email or password." },
        { status: 401 }
      );
    }

    if (check.needsRehash) {
      try {
        await prisma.user.update({
          where: { id: user.id },
          data: { passwordHash: hashPassword(password) },
        });
      } catch (err) {
        console.error("Password rehash failed:", err);
      }
    }

    clearLoginRateLimit(rateKey);
    const token = await signToken({
      sub: String(user.id),
      email: user.email,
      name: user.name,
    });

    const res = NextResponse.json({ name: user.name, email: user.email });
    res.cookies.set(COOKIE_NAME, token, COOKIE_OPTIONS);
    return res;
  } catch (err) {
    console.error("Login failed:", err);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
