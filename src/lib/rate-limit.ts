import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";

interface RateLimitConfig {
  /** Unique prefix for this limiter, e.g. "rl:entries" */
  prefix: string;
  /** Max requests allowed in the window */
  limit: number;
  /** Window duration in seconds */
  windowSeconds: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetInSeconds: number;
}

/**
 * Sliding-window rate limiter backed by Redis.
 * Uses INCR + EXPIRE for simplicity and atomicity.
 */
export async function checkRateLimit(
  key: string,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const redisKey = `${config.prefix}:${key}`;

  const count = await redis.incr(redisKey);

  // Set expiry only on first request in the window
  if (count === 1) {
    await redis.expire(redisKey, config.windowSeconds);
  }

  const ttl = await redis.ttl(redisKey);

  return {
    allowed: count <= config.limit,
    remaining: Math.max(0, config.limit - count),
    resetInSeconds: ttl > 0 ? ttl : config.windowSeconds,
  };
}

/** Standard 429 response with rate limit headers */
export function rateLimitResponse(resetInSeconds: number) {
  return NextResponse.json(
    { error: "Too many requests. Please try again later." },
    {
      status: 429,
      headers: {
        "Retry-After": String(resetInSeconds),
      },
    }
  );
}
