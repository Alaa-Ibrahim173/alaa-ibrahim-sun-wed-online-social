import express from "express";
import cors from "cors";
import helmet from "helmet";

import { bindServices } from "./common/services/service.binding";
import { responseMiddleware } from "./common/middleware/response.middleware";
import { errorMiddleware } from "./common/middleware/error.middleware";
import { AppException } from "./common/exceptions/app.exception";

import authRoutes from "./modules/auth/auth.routes";
import postRoutes from "./modules/post/post.routes";
import userRoutes from "./modules/user/user.routes";
import appRoutes from "./app.routes";
import notificationRoutes from "./modules/notification/notification.routes";
const app = express();


// Register Services
bindServices();

// Global Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());

// Response Middleware
app.use(responseMiddleware);

// Routes
app.use("/auth", authRoutes);
app.use("/posts", postRoutes);
app.use("/users", userRoutes);
app.use("/notifications", notificationRoutes);
app.use("/", appRoutes);
// Test endpoints
app.get("/success", (req, res) => {
    res.success(
        { name: "Alaa" },
        "User retrieved successfully"
    );
});

app.get("/error", (req, res, next) => {
    next(new AppException("User not found", 404));
});

// Error middleware must be LAST
app.use(errorMiddleware);

export default app;

//record routes
app.use("/users", userRoutes);