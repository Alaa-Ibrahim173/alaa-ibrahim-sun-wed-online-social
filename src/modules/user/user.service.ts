import mongoose from "mongoose";
import { UserModel } from "./user.model";
import { UpdateUserDTO } from "./dto/update-user.dto";
import { AppException } from "../../common/exceptions/app.exception";

export class UserService {
  async getAllUsers() {
    return UserModel.find()
      .select("-googleId")
      .sort({ createdAt: -1 })
      .lean();
  }

  async getProfile(userId: string) {
    if (!mongoose.isValidObjectId(userId)) {
      throw new AppException("Invalid user ID", 400);
    }
    const user = await UserModel.findById(userId);
    if (!user) throw new AppException("User not found", 404);
    return user;
  }

  async getUserById(userId: string) {
    if (!mongoose.isValidObjectId(userId)) {
      throw new AppException("Invalid user ID", 400);
    }
    const user = await UserModel.findById(userId);
    if (!user) throw new AppException("User not found", 404);
    return user;
  }

  async updateProfile(userId: string, data: UpdateUserDTO) {
    if (!mongoose.isValidObjectId(userId)) {
      throw new AppException("Invalid user ID", 400);
    }
    const user = await UserModel.findByIdAndUpdate(
      userId,
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!user) throw new AppException("User not found", 404);
    return user;
  }

  async deleteAccount(userId: string) {
    if (!mongoose.isValidObjectId(userId)) {
      throw new AppException("Invalid user ID", 400);
    }
    const user = await UserModel.findByIdAndDelete(userId);
    if (!user) throw new AppException("User not found", 404);
    return true;
  }
}
