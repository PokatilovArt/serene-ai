import IORedis from "ioredis";
import { REDIS_URL } from "@/lib/config";

const globalForRedis = globalThis as unknown as {
  redis: IORedis | undefined;
};

export const redis =
  globalForRedis.redis ??
  new IORedis(REDIS_URL, { maxRetriesPerRequest: null });

if (process.env.NODE_ENV !== "production") globalForRedis.redis = redis;

/** Connection options for BullMQ (avoids ioredis version mismatch) */
export const bullmqConnection = {
  host: new URL(REDIS_URL.replace(/^redis:/, "http:")).hostname,
  port: parseInt(new URL(REDIS_URL.replace(/^redis:/, "http:")).port || "6379"),
};
