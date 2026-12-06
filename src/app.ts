import express from "express";
import cors from "cors";
import helmet from "helmet";

import { bindServices } from "./common/services/service.binding";
import { responseMiddleware } from "./common/middleware/response.middleware";
import { errorMiddleware } from "./common/middleware/error.middleware";

import authRoutes from "./modules/auth/auth.routes";
import postRoutes from "./modules/post/post.routes";
import userRoutes from "./modules/user/user.routes";
import notificationRoutes from "./modules/notification/notification.routes";

const app = express();

bindServices();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(responseMiddleware);

app.get("/", (_req, res) => {
  return res.status(200).json({
    success: true,
    message: "Social App API is running",
  });
});

app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/posts", postRoutes);
app.use("/notifications", notificationRoutes);

// Error middleware must be registered after all routes.
app.use(errorMiddleware);

export default app;
