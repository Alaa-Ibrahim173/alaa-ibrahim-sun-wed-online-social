"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorMiddleware = void 0;
const app_exception_1 = require("../exceptions/app.exception");
const getStatusCode = (error) => {
    if (error instanceof app_exception_1.AppException) {
        return error.statusCode;
    }
    const message = error.message.toLowerCase();
    if (message.includes("unauthorized"))
        return 403;
    if (message.includes("not found"))
        return 404;
    if (message.includes("invalid") ||
        message.includes("cannot be empty") ||
        message.includes("must contain") ||
        message.includes("no update data") ||
        message.includes("cannot be empty")) {
        return 400;
    }
    return 500;
};
const errorMiddleware = (error, req, res, next) => {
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
        ...(error instanceof app_exception_1.AppException ? { details: error.details } : {}),
    });
};
exports.errorMiddleware = errorMiddleware;
