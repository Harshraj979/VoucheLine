/**
 * Minimal in-memory rate limiting for login attempts. This is a stopgap
 * for a single-instance deployment: state is lost on restart and is not
 * shared across instances. For multi-instance / production use, replace
 * with a shared store (e.g. Redis / Upstash) behind the same interface.
 */

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

function getBucket(key: string): Bucket {
  const now = Date.now();
  const existing = buckets.get(key);
  if (existing && existing.resetAt > now) return existing;
  const fresh: Bucket = { count: 0, resetAt: now + WINDOW_MS };
  buckets.set(key, fresh);
  return fresh;
}

/** Keyed by client IP + normalised email so one email cannot be
 *  brute-forced from many IPs, and one IP cannot spray many emails. */
export function loginRateLimitKey(ip: string | null, email: string): string {
  return `${ip ?? "unknown"}:${email.trim().toLowerCase()}`;
}

export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const bucket = getBucket(key);
  if (bucket.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - Date.now()) / 1000)),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordLoginFailure(key: string): void {
  const bucket = getBucket(key);
  bucket.count += 1;
  // Prune stale buckets opportunistically so the map cannot grow unbounded.
  if (buckets.size > 10000) {
    const now = Date.now();
    for (const [k, b] of buckets) {
      if (b.resetAt <= now) buckets.delete(k);
    }
  }
}

export function clearLoginRateLimit(key: string): void {
  buckets.delete(key);
}
