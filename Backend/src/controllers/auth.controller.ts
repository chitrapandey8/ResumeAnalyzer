import { Request, Response, type CookieOptions } from "express";
import { logoutservice, signinservice, signupservice } from "../services/auth.service";
import { User } from "../models/auth.Schema";
import { extractAuthToken } from "../middlewares/auth.middleware";

function getAuthCookieOptions(req: Request): CookieOptions {
    const forwardedProto = req.headers["x-forwarded-proto"];
    const isHttps =
        req.secure ||
        (typeof forwardedProto === "string" && forwardedProto.split(",")[0]?.trim() === "https") ||
        process.env.NODE_ENV === "production";

    return {
        httpOnly: true,
        secure: isHttps,
        sameSite: isHttps ? "none" : "lax",
        path: "/",
        maxAge: 24 * 60 * 60 * 1000,
    };
}

export async function signupController(req: Request, res: Response) {
    try {
        const response = await signupservice(req.body);
        res.cookie("token", `Bearer ${response.token}`, getAuthCookieOptions(req));

        return res.status(201).json({
            message: "User registered successfully",
            user: response.user,
            token: response.token,
        });
    } catch (error) {
        return res.status(400).json({
            message: "User already exists",
        });
    }
}

export async function signinController(req: Request, res: Response) {
    try {
        const response = await signinservice(req.body);
        res.cookie("token", `Bearer ${response.token}`, getAuthCookieOptions(req));

        return res.status(200).json({
            message: "User signin successfully",
            user: response.user,
            token: response.token,
        });
    } catch (error) {
        return res.status(400).json({
            message: "Invalid username or password",
        });
    }
}

export async function meController(req: Request, res: Response) {
    try {
        const userId = req.user.userId || req.user.id;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const user = await User.findById(userId).select("_id username email").lean();
        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }
        return res.status(200).json({ user });
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error" });
    }
}

export async function logoutController(req: Request, res: Response) {
    const token = extractAuthToken(req);
    const exp = req.user.exp;

    if (token) {
        await logoutservice(token, exp);
    }

    const { maxAge: _omit, ...clearOpts } = getAuthCookieOptions(req);
    res.clearCookie("token", clearOpts);

    return res.status(200).json({
        message: "User logged out successfully",
    });
}
