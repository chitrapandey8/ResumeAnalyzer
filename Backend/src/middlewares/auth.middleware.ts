import { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { serverconfig } from "../config/server.config";
import { isTokenBlacklisted } from "../repositories/cache.repository";

export function extractAuthToken(req: Request): string | undefined {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
        const bearerToken = authHeader.slice(7).trim();
        if (bearerToken) return bearerToken;
    }

    const cookieVal = req.cookies?.token;
    if (typeof cookieVal === "string" && cookieVal.trim()) {
        return cookieVal.startsWith("Bearer ")
            ? cookieVal.slice(7).trim()
            : cookieVal.trim();
    }

    return undefined;
}

export const authUser = async (req: Request, res: Response, next: NextFunction) => {
    const token = extractAuthToken(req);

    if (!token) {
        return res.status(401).json({
            message: "Token not provided"
        });
    }

    const isBlacklisted = await isTokenBlacklisted(token);

    if (isBlacklisted) {
        return res.status(401).json({
            message: "Token is no longer valid (Logged out)"
        });
    }

    try {
        const decoded = jwt.verify(token, serverconfig.JWT_SECRET) as JwtPayload;
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({
            message: "Invalid token"
        });
    }
};
