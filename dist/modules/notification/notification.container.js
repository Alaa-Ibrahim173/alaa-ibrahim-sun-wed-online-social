"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationController = void 0;
const notification_controller_1 = require("./notification.controller");
exports.notificationController = {
    getNotifications: notification_controller_1.getNotificationsController,
    getUnreadCount: notification_controller_1.getUnreadCountController,
    markAsSeen: notification_controller_1.markNotificationAsSeenController,
    markAllAsSeen: notification_controller_1.markAllNotificationsAsSeenController,
    deleteNotification: notification_controller_1.deleteNotificationController,
    deleteAllNotifications: notification_controller_1.deleteAllNotificationsController,
};
