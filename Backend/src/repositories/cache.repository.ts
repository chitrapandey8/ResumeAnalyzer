import { redisClient } from "../config/redisConfig";
import { serverconfig } from "../config/server.config";

export async function ensureConnection(): Promise<boolean> {
    if (redisClient.isReady) {
        return true;
    }
    try {
        if (!redisClient.isOpen) {
            await redisClient.connect();
        }
        return redisClient.isReady;
    } catch {
        return false;
    }
}

export async function blacklistToken(token: string, ttlInSeconds: number) {
    const ready = await ensureConnection();
    if (!ready) return;

    const key = `${serverconfig.REDIS_BLACKLIST}${token}`;
    try {
        await redisClient.set(key, 'true', {
            EX: ttlInSeconds,
        });
    } catch (err: any) {
        console.warn("Redis blacklistToken failed:", err?.message || err);
    }
}

export async function isTokenBlacklisted(token: string): Promise<boolean> {
    const ready = await ensureConnection();
    if (!ready) return false;

    const key = `${serverconfig.REDIS_BLACKLIST}${token}`;
    try {
        const exists = await redisClient.exists(key);
        return exists === 1;
    } catch {
        return false;
    }
}
