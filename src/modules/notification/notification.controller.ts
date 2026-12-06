
import { Request, Response, NextFunction } from "express";

import {
  getUserNotifications,
  getUnreadCount,
  markNotificationAsSeen,
  markAllNotificationsAsSeen,
  deleteNotification,
  deleteAllNotifications,
} from "./notification.service";

type AuthRequest = Request & {
  user?: {
    id?: string;
    _id?: string;
  };
};

const getUserId = (req: AuthRequest) =>
  req.user?.id ?? req.user?._id;

const getParam = (value: string | string[]): string =>
  Array.isArray(value) ? value[0] : value;

// 1. Get All Notifications
export const getNotificationsController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const notifications = await getUserNotifications(userId);

    return res.status(200).json({
      success: true,
      count: notifications.length,
      data: notifications,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Get Unread Count
export const getUnreadCountController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const count = await getUnreadCount(userId);

    return res.status(200).json({
      success: true,
      data: { unreadCount: count },
    });
  } catch (error) {
    next(error);
  }
};

// 3. Mark One As Seen
export const markNotificationAsSeenController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const notification = await markNotificationAsSeen(
     getParam(req.params.notificationId),
      userId
    );

    return res.status(200).json({
      success: true,
      message: "Notification marked as seen",
      data: notification,
    });
  } catch (error) {
    next(error);
  }
};

// 4. Mark All As Seen
export const markAllNotificationsAsSeenController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const result = await markAllNotificationsAsSeen(userId);

    return res.status(200).json({
      success: true,
      message: "All notifications marked as seen",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// 5. Delete One Notification
export const deleteNotificationController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    await deleteNotification(
getParam(req.params.notificationId),      userId
    );

    return res.status(200).json({
      success: true,
      message: "Notification deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// 6. Delete All Notifications
export const deleteAllNotificationsController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const result = await deleteAllNotifications(userId);

    return res.status(200).json({
      success: true,
      message: "All notifications deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
