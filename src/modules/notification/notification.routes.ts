
import { Router } from "express";
import { notificationController } from "./notification.container";

const router = Router();

router.get("/", notificationController.getNotifications);

router.get(
  "/unread-count",
  notificationController.getUnreadCount
);

router.patch(
  "/seen-all",
  notificationController.markAllAsSeen
);

router.patch(
  "/:notificationId/seen",
  notificationController.markAsSeen
);

router.delete(
  "/all",
  notificationController.deleteAllNotifications
);

router.delete(
  "/:notificationId",
  notificationController.deleteNotification
);

export default router;
