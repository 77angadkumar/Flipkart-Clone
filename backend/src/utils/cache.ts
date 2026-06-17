import { Redis } from "ioredis";
import { env } from "../config/env.js";
import { logger } from "./logger.js";

const memory = new Map<string, { expiresAt: number; value: string }>();
const redis = env.REDIS_URL ? new Redis(env.REDIS_URL) : null;

redis?.on("error", (error: unknown) => logger.warn("Redis unavailable, continuing with memory fallback", { error }));

export async function getCache<T>(key: string): Promise<T | null> {
  if (redis) {
    const value = await redis.get(key);
    return value ? (JSON.parse(value) as T) : null;
  }
  const item = memory.get(key);
  if (!item || item.expiresAt < Date.now()) return null;
  return JSON.parse(item.value) as T;
}

export async function setCache(key: string, value: unknown, seconds = 120) {
  const serialized = JSON.stringify(value);
  if (redis) {
    await redis.set(key, serialized, "EX", seconds);
    return;
  }
  memory.set(key, { value: serialized, expiresAt: Date.now() + seconds * 1000 });
}

export async function clearCachePrefix(prefix: string) {
  if (redis) {
    const keys = await redis.keys(`${prefix}*`);
    if (keys.length) await redis.del(keys);
    return;
  }
  for (const key of memory.keys()) if (key.startsWith(prefix)) memory.delete(key);
}
