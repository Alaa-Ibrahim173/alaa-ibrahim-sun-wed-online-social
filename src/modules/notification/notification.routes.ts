import { Router } from "express";
import { authMiddleware } from "../../common/middleware/auth.middleware";
import { notificationController } from "./notification.container";

const router = Router();

// Every notification endpoint is private and scoped to the authenticated user.
router.use(authMiddleware);

router.get("/", notificationController.getNotifications);
router.get("/unread-count", notificationController.getUnreadCount);
router.patch("/seen-all", notificationController.markAllAsSeen);
router.patch("/:notificationId/seen", notificationController.markAsSeen);
router.delete("/all", notificationController.deleteAllNotifications);
router.delete("/:notificationId", notificationController.deleteNotification);

export default router;
