import { randomBytes, randomUUID, scryptSync, timingSafeEqual, createHash } from "crypto";
import type { NextRequest } from "next/server";
import { SignJWT, jwtVerify } from "jose";

// Resolved lazily so `next build` can import this module without runtime secrets.
let cachedSecret: Uint8Array | null = null;
function getSecret(): Uint8Array {
  if (cachedSecret) return cachedSecret;
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error(
      "JWT_SECRET is not set or is too short (minimum 32 characters). " +
        "Set it in .env — see .env.example."
    );
  }
  cachedSecret = new TextEncoder().encode(JWT_SECRET);
  return cachedSecret;
}

export const COOKIE_NAME = "vl_token";
const EXPIRY = "8h";
const ISSUER = "vouchline";
const AUDIENCE = "vouchline-web";

export const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  maxAge: 60 * 60 * 8,
};

export async function signToken(payload: { sub: string; email: string; name: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setJti(randomUUID())
    .setExpirationTime(EXPIRY)
    .sign(getSecret());
}

export async function verifyToken(token: string) {
  const { payload } = await jwtVerify(token, getSecret(), {
    algorithms: ["HS256"],
    issuer: ISSUER,
    audience: AUDIENCE,
  });
  if (
    typeof payload.sub !== "string" ||
    typeof payload.email !== "string" ||
    typeof payload.name !== "string"
  ) {
    throw new Error("Invalid token payload");
  }
  return payload as { sub: string; email: string; name: string };
}

export async function requireAuth(
  req: NextRequest
): Promise<{ id: number; email: string; name: string } | null> {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const payload = await verifyToken(token);
    const id = Number(payload.sub);
    if (!Number.isInteger(id) || id <= 0) return null;
    // Dynamic import avoids loading pg/Prisma when middleware imports verifyToken.
    const { prisma } = await import("./prisma");
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return null;
    return { id: user.id, email: user.email, name: user.name };
  } catch {
    return null;
  }
}

export function assertSameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    // Compare host (not scheme+host) because TLS-terminating proxies forward plain HTTP internally.
    const forwardedHost = req.headers
      .get("x-forwarded-host")
      ?.split(",")[0]
      ?.trim();
    const host =
      forwardedHost || req.headers.get("host") || new URL(req.url).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export function hashPassword(password: string): string {
  const saltBuf = randomBytes(16);
  const hash = scryptSync(password, saltBuf, 64);
  return `scrypt:${saltBuf.toString("hex")}:${hash.toString("hex")}`;
}

function safeEqual(a: Buffer, b: Buffer): boolean {
  if (a.length !== b.length) {
    timingSafeEqual(a, a);
    return false;
  }
  return timingSafeEqual(a, b);
}

let cachedDummyHash: string | null = null;
export function dummyPasswordHash(): string {
  if (!cachedDummyHash) {
    cachedDummyHash = hashPassword("vouchline-dummy-password-never-used");
  }
  return cachedDummyHash;
}

export function verifyPassword(
  password: string,
  stored: string
): { ok: boolean; needsRehash: boolean } {
  const modernScrypt = /^scrypt:([0-9a-f]{32}):([0-9a-f]{128})$/i.exec(stored);
  if (modernScrypt) {
    const expected = Buffer.from(modernScrypt[2], "hex");
    const actual = scryptSync(password, Buffer.from(modernScrypt[1], "hex"), 64);
    return { ok: safeEqual(actual, expected), needsRehash: false };
  }
  if (/^[0-9a-f]{64}$/i.test(stored)) {
    const expected = Buffer.from(stored, "hex");
    const actual = createHash("sha256").update(password).digest();
    return { ok: safeEqual(actual, expected), needsRehash: true };
  }
  const legacyScrypt = /^([0-9a-f]{32}):([0-9a-f]{128})$/i.exec(stored);
  if (legacyScrypt) {
    const expected = Buffer.from(legacyScrypt[2], "hex");
    const actual = scryptSync(password, legacyScrypt[1], 64);
    return { ok: safeEqual(actual, expected), needsRehash: true };
  }
  return { ok: false, needsRehash: false };
}
