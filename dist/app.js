"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const service_binding_1 = require("./common/services/service.binding");
const response_middleware_1 = require("./common/middleware/response.middleware");
const error_middleware_1 = require("./common/middleware/error.middleware");
const app_exception_1 = require("./common/exceptions/app.exception");
const auth_routes_1 = __importDefault(require("./modules/auth/auth.routes"));
const post_routes_1 = __importDefault(require("./modules/post/post.routes"));
const user_routes_1 = __importDefault(require("./modules/user/user.routes"));
const notification_routes_1 = __importDefault(require("./modules/notification/notification.routes"));
const app = (0, express_1.default)();
// Register Services
(0, service_binding_1.bindServices)();
// Global Middlewares
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Response Middleware
app.use(response_middleware_1.responseMiddleware);
// Routes
app.use("/auth", auth_routes_1.default);
app.use("/posts", post_routes_1.default);
app.use("/users", user_routes_1.default);
app.use("/notifications", notification_routes_1.default);
// Test endpoints
app.get("/success", (req, res) => {
    res.success({ name: "Alaa" }, "User retrieved successfully");
});
app.get("/error", (req, res, next) => {
    next(new app_exception_1.AppException("User not found", 404));
});
// Error middleware must be LAST
app.use(error_middleware_1.errorMiddleware);
exports.default = app;
//record routes
app.use("/users", user_routes_1.default);
