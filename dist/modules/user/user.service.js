"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const user_model_1 = require("./user.model");
const app_exception_1 = require("../../common/exceptions/app.exception");
class UserService {
    // Get current user's profile
    async getProfile(userId) {
        const user = await user_model_1.UserModel.findById(userId);
        if (!user) {
            throw new app_exception_1.AppException("User not found", 404);
        }
        return user;
    }
    // Get user by ID
    async getUserById(userId) {
        if (!mongoose_1.default.isValidObjectId(userId)) {
            throw new app_exception_1.AppException("Invalid user ID", 400);
        }
        const user = await user_model_1.UserModel.findById(userId);
        if (!user) {
            throw new app_exception_1.AppException("User not found", 404);
        }
        return user;
    }
    // Update current user's profile
    async updateProfile(userId, data) {
        const user = await user_model_1.UserModel.findByIdAndUpdate(userId, { $set: data }, {
            new: true,
            runValidators: true,
        });
        if (!user) {
            throw new app_exception_1.AppException("User not found", 404);
        }
        return user;
    }
    // Delete current user's account
    async deleteAccount(userId) {
        const user = await user_model_1.UserModel.findByIdAndDelete(userId);
        if (!user) {
            throw new app_exception_1.AppException("User not found", 404);
        }
        return true;
    }
}
exports.UserService = UserService;
