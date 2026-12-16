import { Response, NextFunction } from "express";
import { AuthRequest } from "../../common/middleware/auth.middleware";
import {
  sendFollowRequest,
  getIncomingRequests,
  getOutgoingRequests,
  respondToFollowRequest,
  cancelFollowRequest,
  unfollowUser,
  getFollowers,
  getFollowing,
} from "./follow.service";

const param = (value: string | string[]) => Array.isArray(value) ? value[0] : value;

export const sendFollowRequestController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = await sendFollowRequest(req.user!.id, param(req.params.userId));
    return res.status(201).json({ success: true, message: "Follow request sent", data });
  } catch (error) { next(error); }
};

export const getIncomingRequestsController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = await getIncomingRequests(req.user!.id);
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) { next(error); }
};

export const getOutgoingRequestsController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = await getOutgoingRequests(req.user!.id);
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) { next(error); }
};

export const acceptFollowRequestController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = await respondToFollowRequest(param(req.params.requestId), req.user!.id, "accepted");
    return res.status(200).json({ success: true, message: "Follow request accepted", data });
  } catch (error) { next(error); }
};

export const rejectFollowRequestController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = await respondToFollowRequest(param(req.params.requestId), req.user!.id, "rejected");
    return res.status(200).json({ success: true, message: "Follow request rejected", data });
  } catch (error) { next(error); }
};

export const cancelFollowRequestController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await cancelFollowRequest(param(req.params.requestId), req.user!.id);
    return res.status(200).json({ success: true, message: "Follow request cancelled" });
  } catch (error) { next(error); }
};

export const unfollowUserController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await unfollowUser(req.user!.id, param(req.params.userId));
    return res.status(200).json({ success: true, message: "User unfollowed successfully" });
  } catch (error) { next(error); }
};

export const getFollowersController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = await getFollowers(param(req.params.userId));
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) { next(error); }
};

export const getFollowingController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = await getFollowing(param(req.params.userId));
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) { next(error); }
};
