
import { Response, NextFunction } from "express";

import { AuthRequest } from "../../common/middleware/auth.middleware";
import { serviceContainer } from "../../common/services/service-container";
import { UserService } from "./user.service";

const getUserService = () =>
    serviceContainer.resolve<UserService>("UserService");

// GET /users/profile
export const getProfileController = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const userService = getUserService();

        const user = await userService.getProfile(
            req.user!.id
        );

        return res.status(200).json({
            success: true,
            message: "Profile retrieved successfully",
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

// GET /users/:id
export const getUserByIdController = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const userService = getUserService();

      const userId = req.params.id;

if (typeof userId !== "string") {
    throw new Error("Invalid user ID");
}

const user = await userService.getUserById(userId);

        return res.status(200).json({
            success: true,
            message: "User retrieved successfully",
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

// PATCH /users/profile
export const updateProfileController = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const userService = getUserService();

        const user = await userService.updateProfile(
            req.user!.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

// DELETE /users/profile
export const deleteAccountController = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const userService = getUserService();

        await userService.deleteAccount(req.user!.id);

        return res.status(200).json({
            success: true,
            message: "Account deleted successfully",
        });
    } catch (error) {
        next(error);
    }
};
