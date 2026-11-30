import { SignJWT, jwtVerify } from "jose";

function getSecret(): Uint8Array {
  const raw = process.env.JWT_SECRET;
  if (!raw || raw.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET must be set and at least 32 characters in production.");
    }
    return new TextEncoder().encode("vouchline-dev-only-secret-do-not-use-in-prod");
  }
  return new TextEncoder().encode(raw);
}

export const COOKIE_NAME = "vl_token";
const EXPIRY = "8h";

export async function signToken(payload: { sub: string; email: string; name: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(EXPIRY)
    .sign(getSecret());
}

export async function verifyToken(token: string) {
  const { payload } = await jwtVerify(token, getSecret());
  return payload as { sub: string; email: string; name: string };
}
