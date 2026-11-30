import { randomUUID, scryptSync, timingSafeEqual, createHash } from "crypto";
import type { NextRequest } from "next/server";
import { SignJWT, jwtVerify } from "jose";

// Fail fast: a hard-coded fallback secret would let anyone forge a session
// (the old fallback was published in this public repo). A real secret of
// at least 32 characters is required — but it is resolved lazily, on
// first use, so that importing this module (e.g. during `next build`'s
// page-data collection, or a production build with no secrets present)
// does not fail. The first sign/verify without a valid secret throws.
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

/** Single source of truth for the session cookie — login sets it, logout
 *  clears it with exactly these attributes (plus maxAge: 0). */
export const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  maxAge: 60 * 60 * 8, // 8h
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

/**
 * Defence in depth for API routes (middleware alone is not enough): verify
 * the cookie token AND check the user still exists in the DB. Returns the
 * DB user (not token claims) or null. The Prisma import is dynamic so that
 * importing this module from middleware does not eagerly load the DB client.
 */
export async function requireAuth(
  req: NextRequest
): Promise<{ id: number; email: string; name: string } | null> {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const payload = await verifyToken(token);
    const id = Number(payload.sub);
    if (!Number.isInteger(id) || id <= 0) return null;
    const { prisma } = await import("./prisma");
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return null;
    return { id: user.id, email: user.email, name: user.name };
  } catch {
    return null;
  }
}

/**
 * CSRF guard for state-changing cookie-authenticated requests: when the
 * browser sends an Origin header its host must match this site's host.
 * Requests with no Origin header (same-origin fetch / non-browser clients)
 * are allowed through — SameSite=lax is the remaining defence there.
 *
 * Hosts are compared, not full origins: behind a TLS-terminating proxy
 * (Render, Vercel, any load balancer) the browser sees https while the
 * app itself sees plain http, so a strict origin comparison rejects
 * every legitimate request from the deployed site. A foreign Origin
 * host is still rejected. The host comes from `x-forwarded-host` when
 * the proxy sets it, else the Host header, else the request URL.
 */
export function assertSameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const forwardedHost = req.headers
      .get("x-forwarded-host")
      ?.split(",")[0]
      ?.trim();
    const host =
      forwardedHost ?? req.headers.get("host") ?? new URL(req.url).host;
    return originHost === host;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Password hashing — Node crypto scrypt, salted, no extra dependencies.
// Format: `scrypt:<saltHex>:<hashHex>` (64-byte key, N=16384, r=8, p=1).
// ---------------------------------------------------------------------------

export function hashPassword(password: string): string {
  const salt = randomUUID().replaceAll("-", "") + randomUUID().replaceAll("-", "");
  // 16 random bytes, hex-encoded (32 chars) — built from two UUIDs.
  const saltBuf = Buffer.from(salt.slice(0, 32), "hex");
  const hash = scryptSync(password, saltBuf, 64);
  return `scrypt:${saltBuf.toString("hex")}:${hash.toString("hex")}`;
}

function safeEqual(a: Buffer, b: Buffer): boolean {
  if (a.length !== b.length) {
    // Burn comparable time instead of returning instantly on a length leak.
    timingSafeEqual(a, a);
    return false;
  }
  return timingSafeEqual(a, b);
}

let cachedDummyHash: string | null = null;
/** A validly-formatted scrypt hash used for unknown users so login timing
 *  does not leak whether an email exists. */
export function dummyPasswordHash(): string {
  if (!cachedDummyHash) {
    cachedDummyHash = hashPassword("vouchline-dummy-password-never-used");
  }
  return cachedDummyHash;
}

/**
 * Verify a password against a stored hash. Supports two legacy formats,
 * both transparently upgraded to `scrypt:` on next login:
 * - unsalted SHA-256 hashes (64 hex chars, the pre-scrypt format);
 * - Harsh's `salt:derived` scrypt hashes (16-byte hex salt + 64-byte hex
 *   derived key, no `scrypt:` prefix) from the ec76e70 side of the merge.
 */
export function verifyPassword(
  password: string,
  stored: string
): { ok: boolean; needsRehash: boolean } {
  if (stored.startsWith("scrypt:")) {
    const [, saltHex, hashHex] = stored.split(":");
    if (!saltHex || !hashHex) return { ok: false, needsRehash: false };
    const expected = Buffer.from(hashHex, "hex");
    const actual = scryptSync(password, Buffer.from(saltHex, "hex"), 64);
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
