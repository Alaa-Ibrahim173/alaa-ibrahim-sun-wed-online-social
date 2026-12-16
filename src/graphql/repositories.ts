import mongoose, { Types } from "mongoose";
import { UserModel } from "../modules/user/user.model";
import { Post } from "../modules/post/post.model";
import { messageRepository } from "../modules/chat/message.repository";

export const userRepository = {
  findById(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new Error("Invalid user ID");
    return UserModel.findById(id).select("-password");
  },
  update(id: string, data: { name?: string; phone?: string }) {
    if (!Types.ObjectId.isValid(id)) throw new Error("Invalid user ID");
    return UserModel.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).select("-password");
  }
};

export const postRepository = {
  feed() {
    return Post.find().sort({ createdAt: -1 }).limit(50).populate("userId", "name email").lean();
  },
  findById(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new Error("Invalid post ID");
    return Post.findById(id).populate("userId", "name email").lean();
  },
  create(userId: string, content: string) {
    if (!Types.ObjectId.isValid(userId)) throw new Error("Invalid user ID");
    if (!content.trim()) throw new Error("Post content is required");
    return Post.create({ userId: new mongoose.Types.ObjectId(userId), content: content.trim(), images: [] });
  },
  findAuthor(id: string) {
    return UserModel.findById(id).select("-password");
  }
};

export const chatRepository = messageRepository;
