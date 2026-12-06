import { Request, Response, NextFunction } from "express";
import { AppException } from "../exceptions/app.exception";

const getStatusCode = (error: Error): number => {
    if (error instanceof AppException) {
        return error.statusCode;
    }

    const message = error.message.toLowerCase();

    if (message.includes("unauthorized")) return 403;
    if (message.includes("not found")) return 404;
    if (
        message.includes("invalid") ||
        message.includes("cannot be empty") ||
        message.includes("must contain") ||
        message.includes("no update data") ||
        message.includes("cannot be empty")
    ) {
        return 400;
    }

    return 500;
};

export const errorMiddleware = (
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    if (res.headersSent) {
        next(error);
        return;
    }

    const statusCode = getStatusCode(error);

    if (statusCode === 500) {
        console.error(error);
    }

    res.status(statusCode).json({
        success: false,
        message: statusCode === 500 ? "Internal Server Error" : error.message,
        ...(error instanceof AppException ? { details: error.details } : {}),
    });
};
