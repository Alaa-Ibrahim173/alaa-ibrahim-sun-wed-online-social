import { Types } from "mongoose";
import { Notification, NotificationType } from "./notification.model";

type NotificationData = {
  sender_id: Types.ObjectId;
  recipient_id: Types.ObjectId;
  post_id?: Types.ObjectId | null;
  comment_id?: Types.ObjectId | null;
  follow_request_id?: Types.ObjectId | null;
  type: NotificationType;
  content: string;
};

export const createNotification = async (data: NotificationData) => Notification.create(data);

export const findUserNotifications = async (userId: string) =>
  Notification.find({ recipient_id: new Types.ObjectId(userId) })
    .populate("sender_id", "name email")
    .populate("post_id", "content")
    .populate("follow_request_id", "status fromUser toUser")
    .sort({ createdAt: -1 })
    .lean();

export const countUnreadNotifications = async (userId: string) =>
  Notification.countDocuments({ recipient_id: new Types.ObjectId(userId), is_seen: false });

export const updateNotificationAsSeen = async (notificationId: string, userId: string) =>
  Notification.findOneAndUpdate(
    { _id: notificationId, recipient_id: new Types.ObjectId(userId) },
    { is_seen: true },
    { new: true }
  );

export const updateAllNotificationsAsSeen = async (userId: string) => {
  const result = await Notification.updateMany(
    { recipient_id: new Types.ObjectId(userId), is_seen: false },
    { is_seen: true }
  );
  return { modifiedCount: result.modifiedCount };
};

export const removeNotification = async (notificationId: string, userId: string) => {
  const result = await Notification.deleteOne({
    _id: notificationId,
    recipient_id: new Types.ObjectId(userId),
  });
  return result.deletedCount;
};

export const removeAllNotifications = async (userId: string) => {
  const result = await Notification.deleteMany({ recipient_id: new Types.ObjectId(userId) });
  return { deletedCount: result.deletedCount };
};

export const removeNotificationsByCommentIds = async (commentIds: Types.ObjectId[]) => {
  if (commentIds.length === 0) return { deletedCount: 0 };
  const result = await Notification.deleteMany({ comment_id: { $in: commentIds } });
  return { deletedCount: result.deletedCount };
};

export const removeFollowRequestNotification = async (requestId: string) => {
  const result = await Notification.deleteMany({
    follow_request_id: new Types.ObjectId(requestId),
    type: "follow_request",
  });
  return { deletedCount: result.deletedCount };
};
