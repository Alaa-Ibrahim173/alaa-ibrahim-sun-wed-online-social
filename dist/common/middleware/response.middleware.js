"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.responseMiddleware = void 0;
const responseMiddleware = (req, res, next) => {
    res.success = (data = null, message = "Success", statusCode = 200) => {
        return res.status(statusCode).json({
            success: true,
            message,
            data
        });
    };
    next();
};
exports.responseMiddleware = responseMiddleware;
