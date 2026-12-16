import { Types } from "mongoose";
import { AppException } from "../../common/exceptions/app.exception";
import { UserModel } from "../user/user.model";
import { Follow, FollowRequest } from "./follow.model";
import {
  createFollowNotification,
  deleteFollowRequestNotification,
} from "../notification/notification.service";

const validateId = (id: string, label: string) => {
  if (!Types.ObjectId.isValid(id)) throw new AppException(`Invalid ${label} ID`, 400);
};

const ensureUser = async (id: string) => {
  const user = await UserModel.findById(id).select("_id name email isPrivate");
  if (!user) throw new AppException("User not found", 404);
  return user;
};

export const sendFollowRequest = async (senderId: string, recipientId: string) => {
  validateId(senderId, "sender");
  validateId(recipientId, "recipient");
  if (senderId === recipientId) throw new AppException("You cannot follow yourself", 400);

  const recipient = await ensureUser(recipientId);
  if (await Follow.findOne({ follower: senderId, following: recipientId })) {
    throw new AppException("You are already following this user", 409);
  }

  let request = await FollowRequest.findOne({ fromUser: senderId, toUser: recipientId });
  if (recipient.isPrivate && request?.status === "pending") {
    throw new AppException("Follow request already sent", 409);
  }
  if (request?.status === "accepted") {
    throw new AppException("Follow request was already accepted", 409);
  }

  // Public accounts are followed immediately. Private accounts require approval.
  if (!recipient.isPrivate) {
    await Follow.updateOne(
      { follower: senderId, following: recipientId },
      { $setOnInsert: { follower: senderId, following: recipientId } },
      { upsert: true }
    );

    if (request) {
      request.status = "accepted";
      await request.save();
      await deleteFollowRequestNotification(request.id);
    } else {
      request = await FollowRequest.create({
        fromUser: senderId,
        toUser: recipientId,
        status: "accepted",
      });
    }

    await createFollowNotification(
      senderId, recipientId, request.id, "new_follower",
      "A user started following your public account."
    );
    return {
      action: "followed",
      follow: await Follow.findOne({ follower: senderId, following: recipientId }),
    };
  }

  if (request) {
    request.status = "pending";
    await request.save();
  } else {
    request = await FollowRequest.create({ fromUser: senderId, toUser: recipientId });
  }

  await createFollowNotification(
    senderId, recipientId, request.id, "follow_request",
    "You received a new follow request."
  );
  return {
    action: "request_sent",
    request: await request.populate("fromUser toUser", "name email isPrivate"),
  };
};

export const getIncomingRequests = async (userId: string) => {
  validateId(userId, "user");
  return FollowRequest.find({ toUser: userId, status: "pending" })
    .populate("fromUser", "name email")
    .sort({ createdAt: -1 });
};

export const getOutgoingRequests = async (userId: string) => {
  validateId(userId, "user");
  return FollowRequest.find({ fromUser: userId, status: "pending" })
    .populate("toUser", "name email isPrivate")
    .sort({ createdAt: -1 });
};

export const respondToFollowRequest = async (
  requestId: string,
  recipientId: string,
  decision: "accepted" | "rejected"
) => {
  validateId(requestId, "request");
  validateId(recipientId, "user");

  const request = await FollowRequest.findOne({
    _id: requestId,
    toUser: recipientId,
    status: "pending",
  });
  if (!request) throw new AppException("Follow request not found or already handled", 404);

  request.status = decision;
  await request.save();
  await deleteFollowRequestNotification(request.id);

  if (decision === "accepted") {
    await Follow.updateOne(
      { follower: request.fromUser, following: request.toUser },
      { $setOnInsert: { follower: request.fromUser, following: request.toUser } },
      { upsert: true }
    );
  }

  await createFollowNotification(
    recipientId,
    request.fromUser.toString(),
    request.id,
    decision === "accepted" ? "follow_accepted" : "follow_rejected",
    decision === "accepted"
      ? "Your follow request was accepted."
      : "Your follow request was rejected."
  );

  return request.populate("fromUser toUser", "name email isPrivate");
};

export const cancelFollowRequest = async (requestId: string, senderId: string) => {
  validateId(requestId, "request");
  validateId(senderId, "user");
  const request = await FollowRequest.findOneAndDelete({
    _id: requestId,
    fromUser: senderId,
    status: "pending",
  });
  if (!request) throw new AppException("Pending follow request not found", 404);
  await deleteFollowRequestNotification(request.id);
  return true;
};

export const unfollowUser = async (followerId: string, followingId: string) => {
  validateId(followerId, "follower");
  validateId(followingId, "following");
  const result = await Follow.findOneAndDelete({ follower: followerId, following: followingId });
  if (!result) throw new AppException("You are not following this user", 404);

  // Remove the historical accepted request so the user can follow again later.
  await FollowRequest.deleteOne({
    fromUser: followerId,
    toUser: followingId,
    status: "accepted",
  });
  return true;
};

export const getFollowers = async (userId: string) => {
  validateId(userId, "user");
  await ensureUser(userId);
  const rows = await Follow.find({ following: userId })
    .populate("follower", "name email")
    .sort({ createdAt: -1 });
  return rows.map((row) => row.follower);
};

export const getFollowing = async (userId: string) => {
  validateId(userId, "user");
  await ensureUser(userId);
  const rows = await Follow.find({ follower: userId })
    .populate("following", "name email")
    .sort({ createdAt: -1 });
  return rows.map((row) => row.following);
};
