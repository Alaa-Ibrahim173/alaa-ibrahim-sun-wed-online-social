"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeNotificationsByCommentIds = exports.removeAllNotifications = exports.removeNotification = exports.updateAllNotificationsAsSeen = exports.updateNotificationAsSeen = exports.countUnreadNotifications = exports.findUserNotifications = exports.createNotification = void 0;
const mongoose_1 = require("mongoose");
const notification_model_1 = require("./notification.model");
// 1. Create Notification
const createNotification = async (data) => {
    return notification_model_1.Notification.create(data);
};
exports.createNotification = createNotification;
// 2. Get User Notifications
const findUserNotifications = async (userId) => {
    return notification_model_1.Notification.find({
        recipient_id: new mongoose_1.Types.ObjectId(userId),
    })
        .populate("sender_id", "name email")
        .populate("post_id", "content")
        .sort({ createdAt: -1 })
        .lean();
};
exports.findUserNotifications = findUserNotifications;
// 3. Get Unread Count
const countUnreadNotifications = async (userId) => {
    return notification_model_1.Notification.countDocuments({
        recipient_id: new mongoose_1.Types.ObjectId(userId),
        is_seen: false,
    });
};
exports.countUnreadNotifications = countUnreadNotifications;
// 4. Mark One Notification As Seen
const updateNotificationAsSeen = async (notificationId, userId) => {
    return notification_model_1.Notification.findOneAndUpdate({
        _id: notificationId,
        recipient_id: new mongoose_1.Types.ObjectId(userId),
    }, { is_seen: true }, { new: true });
};
exports.updateNotificationAsSeen = updateNotificationAsSeen;
// 5. Mark All Notifications As Seen
const updateAllNotificationsAsSeen = async (userId) => {
    const result = await notification_model_1.Notification.updateMany({
        recipient_id: new mongoose_1.Types.ObjectId(userId),
        is_seen: false,
    }, { is_seen: true });
    return { modifiedCount: result.modifiedCount };
};
exports.updateAllNotificationsAsSeen = updateAllNotificationsAsSeen;
// 6. Delete One Notification
const removeNotification = async (notificationId, userId) => {
    const result = await notification_model_1.Notification.deleteOne({
        _id: notificationId,
        recipient_id: new mongoose_1.Types.ObjectId(userId),
    });
    return result.deletedCount;
};
exports.removeNotification = removeNotification;
// 7. Delete All Notifications
const removeAllNotifications = async (userId) => {
    const result = await notification_model_1.Notification.deleteMany({
        recipient_id: new mongoose_1.Types.ObjectId(userId),
    });
    return { deletedCount: result.deletedCount };
};
exports.removeAllNotifications = removeAllNotifications;
// Automatically remove notifications when their source comments are deleted.
const removeNotificationsByCommentIds = async (commentIds) => {
    if (commentIds.length === 0)
        return { deletedCount: 0 };
    const result = await notification_model_1.Notification.deleteMany({
        comment_id: { $in: commentIds },
    });
    return { deletedCount: result.deletedCount };
};
exports.removeNotificationsByCommentIds = removeNotificationsByCommentIds;
