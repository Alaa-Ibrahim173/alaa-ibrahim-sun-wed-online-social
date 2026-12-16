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
  removeFollowRequestNotification,
} from "./notification.repository";

const validateId = (id: string, field: string) => {
  if (!Types.ObjectId.isValid(id)) throw new Error(`Invalid ${field}`);
};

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
  if (!content?.trim()) throw new Error("Notification content cannot be empty");
  if (senderId.toLowerCase() === recipientId.toLowerCase()) return null;

  return createNotificationRepo({
    sender_id: new Types.ObjectId(senderId),
    recipient_id: new Types.ObjectId(recipientId),
    post_id: new Types.ObjectId(postId),
    comment_id: new Types.ObjectId(commentId),
    type,
    content: content.trim(),
  });
};

export const createFollowNotification = async (
  senderId: string,
  recipientId: string,
  requestId: string,
  type: "follow_request" | "follow_accepted" | "follow_rejected" | "new_follower",
  content: string
) => {
  [senderId, recipientId, requestId].forEach((id) => validateId(id, "follow notification ID"));
  if (senderId === recipientId) return null;

  return createNotificationRepo({
    sender_id: new Types.ObjectId(senderId),
    recipient_id: new Types.ObjectId(recipientId),
    follow_request_id: new Types.ObjectId(requestId),
    type,
    content: content.trim(),
  });
};

export const deleteFollowRequestNotification = async (requestId: string) => {
  validateId(requestId, "follow request ID");
  return removeFollowRequestNotification(requestId);
};

export const getUserNotifications = async (userId: string) => {
  validateId(userId, "user ID");
  return findUserNotifications(userId);
};

export const getUnreadCount = async (userId: string) => {
  validateId(userId, "user ID");
  return countUnreadNotifications(userId);
};

export const markNotificationAsSeen = async (notificationId: string, userId: string) => {
  validateId(notificationId, "notification ID");
  validateId(userId, "user ID");
  const notification = await updateNotificationAsSeen(notificationId, userId);
  if (!notification) throw new Error("Notification not found or unauthorized");
  return notification;
};

export const markAllNotificationsAsSeen = async (userId: string) => {
  validateId(userId, "user ID");
  return updateAllNotificationsAsSeen(userId);
};

export const deleteNotification = async (notificationId: string, userId: string) => {
  validateId(notificationId, "notification ID");
  validateId(userId, "user ID");
  const deletedCount = await removeNotification(notificationId, userId);
  if (!deletedCount) throw new Error("Notification not found or unauthorized");
  return true;
};

export const deleteAllNotifications = async (userId: string) => {
  validateId(userId, "user ID");
  return removeAllNotifications(userId);
};

export const deleteNotificationsByCommentIds = async (commentIds: Types.ObjectId[]) =>
  removeNotificationsByCommentIds(commentIds);
