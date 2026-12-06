
import { Router } from "express";
import notificationRoutes from "./modules/notification/notification.routes";

const router = Router();

// Notification Routes
router.use("/notifications", notificationRoutes);

export default router;
