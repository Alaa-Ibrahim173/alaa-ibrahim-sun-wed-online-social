
import mongoose from "mongoose";
import { UserModel } from "./user.model";
import { UpdateUserDTO } from "./dto/update-user.dto";
import { AppException } from "../../common/exceptions/app.exception";

export class UserService {

    // Get current user's profile
    async getProfile(userId: string) {
        const user = await UserModel.findById(userId);

        if (!user) {
            throw new AppException("User not found", 404);
        }

        return user;
    }

    // Get user by ID
    async getUserById(userId: string) {
        if (!mongoose.isValidObjectId(userId)) {
            throw new AppException("Invalid user ID", 400);
        }

        const user = await UserModel.findById(userId);

        if (!user) {
            throw new AppException("User not found", 404);
        }

        return user;
    }

    // Update current user's profile
    async updateProfile(
        userId: string,
        data: UpdateUserDTO
    ) {
        const user = await UserModel.findByIdAndUpdate(
            userId,
            { $set: data },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!user) {
            throw new AppException("User not found", 404);
        }

        return user;
    }

    // Delete current user's account
    async deleteAccount(userId: string) {
        const user = await UserModel.findByIdAndDelete(userId);

        if (!user) {
            throw new AppException("User not found", 404);
        }

        return true;
    }
}
