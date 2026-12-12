import { createClient } from "redis";
import { serverconfig } from "./server.config";

export const redisClient = createClient({
  url: serverconfig.REDIS_URL,
  socket: {
    connectTimeout: 5000,
    reconnectStrategy: (retries) => {
      if (retries > 3) {
        return false;
      }
      return Math.min(retries * 300, 1500);
    },
  },
});

redisClient.on('error', (err) => {
  console.warn("Redis warning:", err?.message || err);
});

redisClient.on('connect', () => {
  console.log("Redis connected");
});

export async function initRedis(): Promise<boolean> {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }
    return true;
  } catch (err: any) {
    console.warn("Redis unavailable at startup (continuing without token blacklist):", err?.message || err);
    return false;
  }
}

export async function closeRedis() {
  if (redisClient.isOpen) {
    await redisClient.quit();
  }
}
