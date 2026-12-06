import { Response, NextFunction } from "express";
import { AuthRequest } from "../../common/middleware/auth.middleware";
import { serviceContainer } from "../../common/services/service-container";
import { UserService } from "./user.service";

const getUserService = () => serviceContainer.resolve<UserService>("UserService");

export const getAllUsersController = async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const users = await getUserService().getAllUsers();
    return res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) { next(error); }
};

export const getProfileController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await getUserService().getProfile(req.user!.id);
    return res.status(200).json({ success: true, message: "Profile retrieved successfully", data: user });
  } catch (error) { next(error); }
};

export const getUserByIdController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.params.id;
    if (typeof userId !== "string") {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }
    const user = await getUserService().getUserById(userId);
    return res.status(200).json({ success: true, message: "User retrieved successfully", data: user });
  } catch (error) { next(error); }
};

export const updateProfileController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await getUserService().updateProfile(req.user!.id, req.body);
    return res.status(200).json({ success: true, message: "Profile updated successfully", data: user });
  } catch (error) { next(error); }
};

export const deleteAccountController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await getUserService().deleteAccount(req.user!.id);
    return res.status(200).json({ success: true, message: "Account deleted successfully" });
  } catch (error) { next(error); }
};
