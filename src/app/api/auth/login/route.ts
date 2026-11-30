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
  checkLoginRateLimit,
  clearLoginRateLimit,
  loginRateLimitKey,
  recordLoginFailure,
} from "@/lib/rate-limit";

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

    // No admin bootstrap: accounts are created only via /api/auth/signup.
    // If no account exists yet, the user registers first.
    const user = await prisma.user.findUnique({ where: { email } });
    // Always run the (expensive) password check, even for unknown users,
    // so response timing does not leak whether an email exists.
    const check = verifyPassword(password, user?.passwordHash ?? dummyPasswordHash());
    if (!user || !check.ok) {
      recordLoginFailure(rateKey);
      return NextResponse.json(
        { error: "Incorrect email or password." },
        { status: 401 }
      );
    }

    // Transparent upgrade of legacy unsalted SHA-256 hashes to scrypt.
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
    // Never leak internals (Prisma / DB errors) to the client.
    console.error("Login failed:", err);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
