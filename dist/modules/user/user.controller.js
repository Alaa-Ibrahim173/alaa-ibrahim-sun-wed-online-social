"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAccountController = exports.updateProfileController = exports.getUserByIdController = exports.getProfileController = void 0;
const service_container_1 = require("../../common/services/service-container");
const getUserService = () => service_container_1.serviceContainer.resolve("UserService");
// GET /users/profile
const getProfileController = async (req, res, next) => {
    try {
        const userService = getUserService();
        const user = await userService.getProfile(req.user.id);
        return res.status(200).json({
            success: true,
            message: "Profile retrieved successfully",
            data: user,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getProfileController = getProfileController;
// GET /users/:id
const getUserByIdController = async (req, res, next) => {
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
    }
    catch (error) {
        next(error);
    }
};
exports.getUserByIdController = getUserByIdController;
// PATCH /users/profile
const updateProfileController = async (req, res, next) => {
    try {
        const userService = getUserService();
        const user = await userService.updateProfile(req.user.id, req.body);
        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: user,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateProfileController = updateProfileController;
// DELETE /users/profile
const deleteAccountController = async (req, res, next) => {
    try {
        const userService = getUserService();
        await userService.deleteAccount(req.user.id);
        return res.status(200).json({
            success: true,
            message: "Account deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteAccountController = deleteAccountController;
