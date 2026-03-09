import IORedis from "ioredis";
import { REDIS_URL } from "@/lib/config";

const globalForRedis = globalThis as unknown as {
  redis: IORedis | undefined;
};

export const redis =
  globalForRedis.redis ??
  new IORedis(REDIS_URL, { maxRetriesPerRequest: null });

if (process.env.NODE_ENV !== "production") globalForRedis.redis = redis;

const STREAM_KEY = "ai:active_streams";

/**
 * Try to acquire a streaming slot. Returns true if under the limit.
 * Uses atomic INCR + check to avoid races.
 */
export async function acquireStreamSlot(limit: number): Promise<boolean> {
  const count = await redis.incr(STREAM_KEY);
  if (count > limit) {
    await redis.decr(STREAM_KEY);
    return false;
  }
  return true;
}

export async function releaseStreamSlot(): Promise<void> {
  await redis.decr(STREAM_KEY);
}

// ── Per-entry processing lock ──

const LOCK_PREFIX = "ai:lock:";
const LOCK_TTL = 60; // seconds

export async function acquireEntryLock(entryId: string): Promise<boolean> {
  const result = await redis.set(`${LOCK_PREFIX}${entryId}`, "1", "EX", LOCK_TTL, "NX");
  return result === "OK";
}

export async function releaseEntryLock(entryId: string): Promise<void> {
  await redis.del(`${LOCK_PREFIX}${entryId}`);
}

/** Connection options for BullMQ (avoids ioredis version mismatch) */
export const bullmqConnection = {
  host: new URL(REDIS_URL.replace(/^redis:/, "http:")).hostname,
  port: parseInt(new URL(REDIS_URL.replace(/^redis:/, "http:")).port || "6379"),
};
