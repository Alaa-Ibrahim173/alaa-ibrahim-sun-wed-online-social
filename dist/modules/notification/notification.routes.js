"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../../common/middleware/auth.middleware");
const notification_container_1 = require("./notification.container");
const router = (0, express_1.Router)();
// Every notification endpoint is private and scoped to the authenticated user.
router.use(auth_middleware_1.authMiddleware);
router.get("/", notification_container_1.notificationController.getNotifications);
router.get("/unread-count", notification_container_1.notificationController.getUnreadCount);
router.patch("/seen-all", notification_container_1.notificationController.markAllAsSeen);
router.patch("/:notificationId/seen", notification_container_1.notificationController.markAsSeen);
router.delete("/all", notification_container_1.notificationController.deleteAllNotifications);
router.delete("/:notificationId", notification_container_1.notificationController.deleteNotification);
exports.default = router;
