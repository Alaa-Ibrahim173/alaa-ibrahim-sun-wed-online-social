
import {
  getNotificationsController,
  getUnreadCountController,
  markNotificationAsSeenController,
  markAllNotificationsAsSeenController,
  deleteNotificationController,
  deleteAllNotificationsController,
} from "./notification.controller";

export const notificationController = {
  getNotifications: getNotificationsController,
  getUnreadCount: getUnreadCountController,
  markAsSeen: markNotificationAsSeenController,
  markAllAsSeen: markAllNotificationsAsSeenController,
  deleteNotification: deleteNotificationController,
  deleteAllNotifications: deleteAllNotificationsController,
};
