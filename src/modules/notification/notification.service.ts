
import { Types } from "mongoose";

import {
  createNotification as createNotificationRepo,
  findUserNotifications,
  countUnreadNotifications,
  updateNotificationAsSeen,
  updateAllNotificationsAsSeen,
  removeNotification,
  removeAllNotifications,
  removeNotificationsByCommentIds,
} from "./notification.repository";

// Validate MongoDB ID
const validateId = (id: string, field: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ${field}`);
  }
};

// 1. Create Notification
export const createNotification = async (
  senderId: string,
  recipientId: string,
  postId: string,
  commentId: string,
  type: "comment" | "reply",
  content: string
) => {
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

  return createNotificationRepo({
    sender_id: new Types.ObjectId(senderId),
    recipient_id: new Types.ObjectId(recipientId),
    post_id: new Types.ObjectId(postId),
    comment_id: new Types.ObjectId(commentId),
    type,
    content: content.trim(),
  });
};

// 2. Get User Notifications
export const getUserNotifications = async (userId: string) => {
  validateId(userId, "user ID");

  return findUserNotifications(userId);
};

// 3. Get Unread Count
export const getUnreadCount = async (userId: string) => {
  validateId(userId, "user ID");

  return countUnreadNotifications(userId);
};

// 4. Mark One As Seen
export const markNotificationAsSeen = async (
  notificationId: string,
  userId: string
) => {
  validateId(notificationId, "notification ID");
  validateId(userId, "user ID");

  const notification = await updateNotificationAsSeen(
    notificationId,
    userId
  );

  if (!notification) {
    throw new Error("Notification not found or unauthorized");
  }

  return notification;
};

// 5. Mark All As Seen
export const markAllNotificationsAsSeen = async (userId: string) => {
  validateId(userId, "user ID");

  return updateAllNotificationsAsSeen(userId);
};

// 6. Delete One Notification
export const deleteNotification = async (
  notificationId: string,
  userId: string
) => {
  validateId(notificationId, "notification ID");
  validateId(userId, "user ID");

  const deletedCount = await removeNotification(notificationId, userId);

  if (!deletedCount) {
    throw new Error("Notification not found or unauthorized");
  }

  return true;
};

// 7. Delete All Notifications
export const deleteAllNotifications = async (userId: string) => {
  validateId(userId, "user ID");

  return removeAllNotifications(userId);
};


// Internal cleanup used by comment and post deletion.
export const deleteNotificationsByCommentIds = async (
  commentIds: Types.ObjectId[]
) => removeNotificationsByCommentIds(commentIds);
