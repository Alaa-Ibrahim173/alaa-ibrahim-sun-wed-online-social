import { createClient } from "redis";
import { AppException } from "../exceptions/app.exception";

let client: ReturnType<typeof createClient> | null = null;
let connecting: Promise<ReturnType<typeof createClient>> | null = null;

export const getRedisClient = async () => {
  if (!process.env.REDIS_URL) {
    throw new AppException("REDIS_URL is not configured", 503);
  }

  if (client?.isOpen) return client;

  if (!connecting) {
    connecting = (async () => {
      const redis = createClient({ url: process.env.REDIS_URL });
      redis.on("error", (error) => console.error("Redis error:", error));
      await redis.connect();
      client = redis;
      return redis;
    })();
  }

  try {
    return await connecting;
  } catch {
    connecting = null;
    throw new AppException("Redis is unavailable", 503);
  }
};
