import { NextFunction, Request, Response } from "express";
import multer from "multer";
import { serverconfig } from "../config/server.config";

export function generalErrorMiddleware(
    err: Error,
    _req: Request,
    res: Response,
    _next: NextFunction
) {
    if (err instanceof multer.MulterError) {
        const message =
            err.code === "LIMIT_FILE_SIZE"
                ? "Resume PDF exceeds the 3 MB upload limit."
                : err.message;
        return res.status(400).json({
            success: false,
            message,
        });
    }

    if (err.message === "Only PDF files are supported.") {
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }

    const statusCode = (err as Error & { statusCode?: number }).statusCode || 500;
    return res.status(statusCode).json({
        success: false,
        message:
            statusCode === 500 && serverconfig.NODE_ENV === "production"
                ? "Internal Server Error"
                : err.message || "Internal Server Error",
    });
}
