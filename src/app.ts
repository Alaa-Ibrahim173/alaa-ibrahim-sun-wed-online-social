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
import notificationRoutes from "./modules/notification/notification.routes";
import followRoutes from "./modules/follow/follow.routes";

const app = express();

bindServices();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(responseMiddleware);

app.use("/auth", authRoutes);
app.use("/posts", postRoutes);
app.use("/users", userRoutes);
app.use("/notifications", notificationRoutes);
app.use("/follow-requests", followRoutes);

app.get("/success", (req, res) => {
  res.success({ name: "Alaa" }, "User retrieved successfully");
});

app.get("/error", (req, res, next) => {
  next(new AppException("User not found", 404));
});

app.use(errorMiddleware);

export default app;
