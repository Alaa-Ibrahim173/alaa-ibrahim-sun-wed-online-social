"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAllNotificationsController = exports.deleteNotificationController = exports.markAllNotificationsAsSeenController = exports.markNotificationAsSeenController = exports.getUnreadCountController = exports.getNotificationsController = void 0;
const notification_service_1 = require("./notification.service");
const getUserId = (req) => req.user?.id ?? req.user?._id;
const getParam = (value) => Array.isArray(value) ? value[0] : value;
// 1. Get All Notifications
const getNotificationsController = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const notifications = await (0, notification_service_1.getUserNotifications)(userId);
        return res.status(200).json({
            success: true,
            count: notifications.length,
            data: notifications,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getNotificationsController = getNotificationsController;
// 2. Get Unread Count
const getUnreadCountController = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const count = await (0, notification_service_1.getUnreadCount)(userId);
        return res.status(200).json({
            success: true,
            data: { unreadCount: count },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getUnreadCountController = getUnreadCountController;
// 3. Mark One As Seen
const markNotificationAsSeenController = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const notification = await (0, notification_service_1.markNotificationAsSeen)(getParam(req.params.notificationId), userId);
        return res.status(200).json({
            success: true,
            message: "Notification marked as seen",
            data: notification,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.markNotificationAsSeenController = markNotificationAsSeenController;
// 4. Mark All As Seen
const markAllNotificationsAsSeenController = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const result = await (0, notification_service_1.markAllNotificationsAsSeen)(userId);
        return res.status(200).json({
            success: true,
            message: "All notifications marked as seen",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.markAllNotificationsAsSeenController = markAllNotificationsAsSeenController;
// 5. Delete One Notification
const deleteNotificationController = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        await (0, notification_service_1.deleteNotification)(getParam(req.params.notificationId), userId);
        return res.status(200).json({
            success: true,
            message: "Notification deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteNotificationController = deleteNotificationController;
// 6. Delete All Notifications
const deleteAllNotificationsController = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const result = await (0, notification_service_1.deleteAllNotifications)(userId);
        return res.status(200).json({
            success: true,
            message: "All notifications deleted successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteAllNotificationsController = deleteAllNotificationsController;
