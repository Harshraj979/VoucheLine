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
  authRateLimitKey,
  checkLoginRateLimit,
  clearLoginRateLimit,
  clientIp,
  recordLoginFailure,
} from "@/lib/rate-limit";

function isUniqueViolation(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: unknown }).code === "P2002"
  );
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
    const rateKey = authRateLimitKey("signup", clientIp(req), rawEmail);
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
      if (isUniqueViolation(err)) {
        return NextResponse.json(
          { error: "An account with this email already exists. Try signing in." },
          { status: 409 }
        );
      }
      throw err;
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
    console.error("Signup failed:", err);
    return NextResponse.json({ error: "Signup failed." }, { status: 500 });
  }
}
