"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorMiddleware = void 0;
const app_exception_1 = require("../exceptions/app.exception");
const errorMiddleware = (error, req, res, next) => {
    if (res.headersSent) {
        next(error);
        return;
    }
    if (error instanceof app_exception_1.AppException) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
            details: error.details
        });
        return;
    }
    console.error(error);
    res.status(500).json({
        success: false,
        message: "Internal Server Error"
    });
};
exports.errorMiddleware = errorMiddleware;
