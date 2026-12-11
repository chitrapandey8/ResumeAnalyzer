import { Request, Response } from "express";
import { logoutservice, signinservice, signupservice } from "../services/auth.service";
import { User } from "../models/auth.Schema";

const isProd = process.env.NODE_ENV === "production";
const authCookieOptions = {
    httpOnly: true,
    secure: isProd,
    sameSite: (isProd ? "none" : "lax") as "none" | "lax",
    path: "/",
};

export async function signupController(req: Request, res: Response) {
    try {
        const response = await signupservice(req.body)
        res.cookie("token", `Bearer ${response.token}`, authCookieOptions)

        return res.status(201).json({
            message: "User registered successfully",
            user: response.user
        })
    } catch (error) {
        return res.status(400).json({
            message: "User already exists",
        })
    }
}

export async function signinController(req: Request, res: Response) {
    try {
        const response = await signinservice(req.body);
        res.cookie("token", `Bearer ${response.token}`, authCookieOptions)

        return res.status(200).json({
            message: "User signin successfully",
            user: response.user
        })
    } catch (error) {
        return res.status(400).json({
            message: "Invalid username or password",
        })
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

    const token = req.cookies.token?.split(' ')[1];

    const exp=req.user.exp;

    if (token) {
        await logoutservice(token,exp);
    }

    res.clearCookie("token", authCookieOptions);

    return res.status(200).json({
        message: "User logged out successfully",
    });
}