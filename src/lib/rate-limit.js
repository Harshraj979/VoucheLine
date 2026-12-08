// shortcut: single-instance in-memory rate limiter; swap for Redis on multi-instance deploys.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

const buckets = new Map();

function getBucket(key) {
  const now = Date.now();
  const existing = buckets.get(key);
  if (existing && existing.resetAt > now) return existing;
  const fresh = { count: 0, resetAt: now + WINDOW_MS };
  buckets.set(key, fresh);
  return fresh;
}

export function clientIp(req) {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || null;
}

export function authRateLimitKey(scope, ip, email) {
  return `${scope}:${ip ?? "unknown"}:${email.trim().toLowerCase()}`;
}

export function checkLoginRateLimit(key) {
  const bucket = getBucket(key);
  if (bucket.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - Date.now()) / 1000)),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordLoginFailure(key) {
  const bucket = getBucket(key);
  bucket.count += 1;
  if (buckets.size > 10000) {
    const now = Date.now();
    for (const [k, b] of buckets) {
      if (b.resetAt <= now) buckets.delete(k);
    }
  }
}

export function clearLoginRateLimit(key) {
  buckets.delete(key);
}
