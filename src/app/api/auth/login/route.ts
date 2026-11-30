import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
<<<<<<< HEAD
import { signToken, COOKIE_NAME } from "@/lib/auth";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hashHex] = stored.split(":");
  if (!salt || !hashHex) return false;
  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(hashHex, "hex");
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

async function ensureDefaultUser() {
  const count = await prisma.user.count();
  if (count === 0) {
    await prisma.user.create({
      data: {
        email: "admin@vouchline.local",
        passwordHash: hashPassword("admin1234"),
        name: "Admin",
      },
    });
  }
=======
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

/**
 * One-time admin bootstrap, env-only. If the users table is empty and the
 * deployer set ADMIN_EMAIL + ADMIN_PASSWORD (>= 12 chars), create that
 * admin with a salted scrypt hash. Otherwise no account is created — there
 * is no hard-coded default admin and no published default password.
 */
async function bootstrapAdminFromEnv(): Promise<void> {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) return;
  if ((await prisma.user.count()) !== 0) return;
  try {
    await prisma.user.create({
      data: { email, passwordHash: hashPassword(password), name: "Admin" },
    });
  } catch (err) {
    // A concurrent bootstrap may have created the user first; proceed to
    // the normal lookup instead of failing the login.
    console.error("Admin bootstrap failed:", err);
  }
}

function clientIp(req: NextRequest): string | null {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() ?? null;
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
}

export async function POST(req: NextRequest) {
  try {
<<<<<<< HEAD
    await ensureDefaultUser();
    const { email, password } = (await req.json()) as {
      email?: string;
      password?: string;
    };

    if (!email?.trim() || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Incorrect email or password." },
        { status: 401 }
      );
    }

=======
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

    await bootstrapAdminFromEnv();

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
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
    const token = await signToken({
      sub: String(user.id),
      email: user.email,
      name: user.name,
    });

    const res = NextResponse.json({ name: user.name, email: user.email });
<<<<<<< HEAD
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8,
      secure: process.env.NODE_ENV === "production",
    });
=======
    res.cookies.set(COOKIE_NAME, token, COOKIE_OPTIONS);
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
    return res;
  } catch (err) {
    // Never leak internals (Prisma / DB errors) to the client.
    console.error("Login failed:", err);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
