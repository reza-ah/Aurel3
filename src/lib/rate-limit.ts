import type { NextRequest } from "next/server";

/**
 * Rate limiting for public/admin endpoints.
 *
 * Production: set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN
 * (Upstash Redis, also available through the Vercel Marketplace) so limits
 * are shared across serverless instances.
 * Fallback: in-memory counters — best effort only, per instance.
 */

type Bucket = { count: number; resetAt: number };
const memoryBuckets = new Map<string, Bucket>();

export function getClientIp(request: NextRequest | Request): string {
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0].trim();
    return request.headers.get("x-real-ip") || "unknown";
}

export async function checkRateLimit(
    key: string,
    limit: number,
    windowSeconds: number
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (url && token) {
        try {
            const res = await fetch(`${url}/pipeline`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify([
                    ["INCR", key],
                    ["EXPIRE", key, String(windowSeconds), "NX"],
                    ["TTL", key],
                ]),
                cache: "no-store",
            });
            if (res.ok) {
                const data = (await res.json()) as Array<{ result?: number }>;
                const count = Number(data?.[0]?.result ?? 0);
                const ttl = Number(data?.[2]?.result ?? windowSeconds);
                return {
                    allowed: count <= limit,
                    retryAfterSeconds: ttl > 0 ? ttl : windowSeconds,
                };
            }
        } catch {
            // fall through to in-memory limiter
        }
    }

    const now = Date.now();
    const bucket = memoryBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
        memoryBuckets.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
        return { allowed: true, retryAfterSeconds: windowSeconds };
    }
    bucket.count += 1;
    return {
        allowed: bucket.count <= limit,
        retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
}
