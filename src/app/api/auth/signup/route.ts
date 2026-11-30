import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  assertSameOrigin,
  COOKIE_NAME,
  COOKIE_OPTIONS,
  hashPassword,
  signToken,
} from "@/lib/auth";
import { parseBody, signupSchema } from "@/lib/validation";
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  loginRateLimitKey,
  recordLoginFailure,
} from "@/lib/rate-limit";

/**
 * POST /api/auth/signup — public registration. Anyone can create an
 * account; every account is an equal user (there is no admin role and
 * no privileged account). A successful signup signs the user straight
 * in with the same session cookie login uses.
 *
 * - Same CSRF guard and rate limit as login (keyed by IP + email).
 * - Duplicate email is a 409 that points the user at login instead of
 *   leaking anything else.
 * - Passwords are stored as salted scrypt hashes, never in plain text.
 */
function clientIp(req: NextRequest): string | null {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() ?? null;
}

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
    const rateKey = loginRateLimitKey(clientIp(req), rawEmail);
    const limit = checkLoginRateLimit(rateKey);
    if (!limit.allowed) {
      const res = NextResponse.json(
        {
          error: `Too many attempts. Try again in ${limit.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
      res.headers.set("Retry-After", String(limit.retryAfterSeconds));
      return res;
    }

    const parsed = parseBody(signupSchema, rawBody);
    if (!parsed.ok) {
      recordLoginFailure(rateKey);
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      recordLoginFailure(rateKey);
      return NextResponse.json(
        { error: "An account with this email already exists. Try signing in." },
        { status: 409 }
      );
    }

    let user;
    try {
      user = await prisma.user.create({
        data: { email, passwordHash: hashPassword(password), name },
      });
    } catch (err) {
      // A concurrent signup may have created the same email first.
      console.error("Signup failed:", err);
      return NextResponse.json(
        { error: "An account with this email already exists. Try signing in." },
        { status: 409 }
      );
    }

    clearLoginRateLimit(rateKey);
    const token = await signToken({
      sub: String(user.id),
      email: user.email,
      name: user.name,
    });

    const res = NextResponse.json(
      { name: user.name, email: user.email },
      { status: 201 }
    );
    res.cookies.set(COOKIE_NAME, token, COOKIE_OPTIONS);
    return res;
  } catch (err) {
    // Never leak internals (Prisma / DB errors) to the client.
    console.error("Signup failed:", err);
    return NextResponse.json({ error: "Signup failed." }, { status: 500 });
  }
}
