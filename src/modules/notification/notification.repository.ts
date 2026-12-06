
import { Types } from "mongoose";
import { Notification } from "./notification.model";

// 1. Create Notification
export const createNotification = async (
  data: {
    sender_id: Types.ObjectId;
    recipient_id: Types.ObjectId;
    post_id: Types.ObjectId;
    comment_id: Types.ObjectId;
    type: "comment" | "reply";
    content: string;
  }
) => {
  return Notification.create(data);
};

// 2. Get User Notifications
export const findUserNotifications = async (userId: string) => {
  return Notification.find({
    recipient_id: new Types.ObjectId(userId),
  })
    .populate("sender_id", "name email")
    .populate("post_id", "content")
    .sort({ createdAt: -1 })
    .lean();
};

// 3. Get Unread Count
export const countUnreadNotifications = async (userId: string) => {
  return Notification.countDocuments({
    recipient_id: new Types.ObjectId(userId),
    is_seen: false,
  });
};

// 4. Mark One Notification As Seen
export const updateNotificationAsSeen = async (
  notificationId: string,
  userId: string
) => {
  return Notification.findOneAndUpdate(
    {
      _id: notificationId,
      recipient_id: new Types.ObjectId(userId),
    },
    { is_seen: true },
    { new: true }
  );
};

// 5. Mark All Notifications As Seen
export const updateAllNotificationsAsSeen = async (
  userId: string
) => {
  const result = await Notification.updateMany(
    {
      recipient_id: new Types.ObjectId(userId),
      is_seen: false,
    },
    { is_seen: true }
  );

  return { modifiedCount: result.modifiedCount };
};

// 6. Delete One Notification
export const removeNotification = async (
  notificationId: string,
  userId: string
) => {
  const result = await Notification.deleteOne({
    _id: notificationId,
    recipient_id: new Types.ObjectId(userId),
  });

  return result.deletedCount;
};

// 7. Delete All Notifications
export const removeAllNotifications = async (userId: string) => {
  const result = await Notification.deleteMany({
    recipient_id: new Types.ObjectId(userId),
  });

  return { deletedCount: result.deletedCount };
};



// Automatically remove notifications when their source comments are deleted.
export const removeNotificationsByCommentIds = async (
  commentIds: Types.ObjectId[]
) => {
  if (commentIds.length === 0) return { deletedCount: 0 };

  const result = await Notification.deleteMany({
    comment_id: { $in: commentIds },
  });

  return { deletedCount: result.deletedCount };
};
