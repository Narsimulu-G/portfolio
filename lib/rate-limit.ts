import type { NextRequest } from "next/server";

declare global {
  var __rateLimitStore: Map<string, number[]> | undefined;
}

const store = globalThis.__rateLimitStore ?? new Map<string, number[]>();
if (!globalThis.__rateLimitStore) {
  globalThis.__rateLimitStore = store;
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number,
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const recent = (store.get(key) ?? []).filter((ts) => ts > cutoff);

  if (recent.length >= maxAttempts) {
    store.set(key, recent);
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  recent.push(now);
  store.set(key, recent);

  if (store.size > 500) {
    for (const [k, stamps] of store.entries()) {
      if (stamps.every((ts) => ts <= cutoff)) {
        store.delete(k);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxAttempts - recent.length),
    retryAfterSeconds: 0,
  };
}

export function clearRateLimit(key: string): void {
  store.delete(key);
}
