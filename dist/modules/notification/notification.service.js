"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteNotificationsByCommentIds = exports.deleteAllNotifications = exports.deleteNotification = exports.markAllNotificationsAsSeen = exports.markNotificationAsSeen = exports.getUnreadCount = exports.getUserNotifications = exports.createNotification = void 0;
const mongoose_1 = require("mongoose");
const notification_repository_1 = require("./notification.repository");
// Validate MongoDB ID
const validateId = (id, field) => {
    if (!mongoose_1.Types.ObjectId.isValid(id)) {
        throw new Error(`Invalid ${field}`);
    }
};
// 1. Create Notification
const createNotification = async (senderId, recipientId, postId, commentId, type, content) => {
    validateId(senderId, "sender ID");
    validateId(recipientId, "recipient ID");
    validateId(postId, "post ID");
    validateId(commentId, "comment ID");
    if (!content?.trim()) {
        throw new Error("Notification content cannot be empty");
    }
    if (senderId.toLowerCase() === recipientId.toLowerCase()) {
        return null;
    }
    return (0, notification_repository_1.createNotification)({
        sender_id: new mongoose_1.Types.ObjectId(senderId),
        recipient_id: new mongoose_1.Types.ObjectId(recipientId),
        post_id: new mongoose_1.Types.ObjectId(postId),
        comment_id: new mongoose_1.Types.ObjectId(commentId),
        type,
        content: content.trim(),
    });
};
exports.createNotification = createNotification;
// 2. Get User Notifications
const getUserNotifications = async (userId) => {
    validateId(userId, "user ID");
    return (0, notification_repository_1.findUserNotifications)(userId);
};
exports.getUserNotifications = getUserNotifications;
// 3. Get Unread Count
const getUnreadCount = async (userId) => {
    validateId(userId, "user ID");
    return (0, notification_repository_1.countUnreadNotifications)(userId);
};
exports.getUnreadCount = getUnreadCount;
// 4. Mark One As Seen
const markNotificationAsSeen = async (notificationId, userId) => {
    validateId(notificationId, "notification ID");
    validateId(userId, "user ID");
    const notification = await (0, notification_repository_1.updateNotificationAsSeen)(notificationId, userId);
    if (!notification) {
        throw new Error("Notification not found or unauthorized");
    }
    return notification;
};
exports.markNotificationAsSeen = markNotificationAsSeen;
// 5. Mark All As Seen
const markAllNotificationsAsSeen = async (userId) => {
    validateId(userId, "user ID");
    return (0, notification_repository_1.updateAllNotificationsAsSeen)(userId);
};
exports.markAllNotificationsAsSeen = markAllNotificationsAsSeen;
// 6. Delete One Notification
const deleteNotification = async (notificationId, userId) => {
    validateId(notificationId, "notification ID");
    validateId(userId, "user ID");
    const deletedCount = await (0, notification_repository_1.removeNotification)(notificationId, userId);
    if (!deletedCount) {
        throw new Error("Notification not found or unauthorized");
    }
    return true;
};
exports.deleteNotification = deleteNotification;
// 7. Delete All Notifications
const deleteAllNotifications = async (userId) => {
    validateId(userId, "user ID");
    return (0, notification_repository_1.removeAllNotifications)(userId);
};
exports.deleteAllNotifications = deleteAllNotifications;
// Internal cleanup used by comment and post deletion.
const deleteNotificationsByCommentIds = async (commentIds) => (0, notification_repository_1.removeNotificationsByCommentIds)(commentIds);
exports.deleteNotificationsByCommentIds = deleteNotificationsByCommentIds;
