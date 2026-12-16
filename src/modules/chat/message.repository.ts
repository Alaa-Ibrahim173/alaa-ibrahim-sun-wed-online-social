import { Types } from "mongoose";
import { Message } from "./message.model";

export const messageRepository = {
  async create(senderId: string, receiverId: string, content: string) {
    return Message.create({
      senderId: new Types.ObjectId(senderId),
      receiverId: new Types.ObjectId(receiverId),
      content: content.trim()
    });
  },
  async history(userId: string, otherUserId: string, limit = 50) {
    return Message.find({
      $or: [
        { senderId: userId, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: userId }
      ]
    }).sort({ createdAt: -1 }).limit(Math.min(Math.max(limit, 1), 100))
      .populate("senderId", "name email")
      .populate("receiverId", "name email")
      .lean();
  }
};
