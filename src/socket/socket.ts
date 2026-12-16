import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import jwt, { JwtPayload } from "jsonwebtoken";
import { Types } from "mongoose";
import { messageRepository } from "../modules/chat/message.repository";
import { UserModel } from "../modules/user/user.model";

const onlineUsers = new Map<string, number>();

export const initializeSocket = (httpServer: HttpServer): Server => {
  const io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_ORIGIN?.split(",") ?? "*", credentials: true }
  });

  io.use((socket: Socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const secret = process.env.JWT_ACCESS_SECRET;
      if (!secret || typeof token !== "string") return next(new Error("Unauthorized"));
      const decoded = jwt.verify(token, secret) as JwtPayload & { id?: string; _id?: string };
      const userId = decoded.id ?? decoded._id ?? decoded.sub;
      if (typeof userId !== "string" || !Types.ObjectId.isValid(userId)) return next(new Error("Invalid token"));
      socket.data.userId = userId;
      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket: Socket) => {
    const userId = socket.data.userId as string;
    const personalRoom = `user:${userId}`;
    socket.join(personalRoom);

    const count = (onlineUsers.get(userId) ?? 0) + 1;
    onlineUsers.set(userId, count);
    if (count === 1) io.emit("user_online", { userId });

    socket.on("send_message", async (payload: { receiverId?: string; content?: string }, ack?: (result: unknown) => void) => {
      try {
        const receiverId = payload?.receiverId;
        const content = payload?.content?.trim();
        if (!receiverId || !Types.ObjectId.isValid(receiverId) || !content || content.length > 5000) {
          return ack?.({ success: false, message: "Invalid receiverId or message content" });
        }
        if (receiverId === userId) return ack?.({ success: false, message: "Cannot message yourself" });

        const receiverExists = await UserModel.exists({ _id: receiverId });
        if (!receiverExists) return ack?.({ success: false, message: "Receiver not found" });
        const message = await messageRepository.create(userId, receiverId, content);
        const eventPayload = {
          id: message._id.toString(),
          senderId: userId,
          receiverId,
          content: message.content,
          createdAt: message.createdAt
        };
        io.to(`user:${receiverId}`).emit("new_message", eventPayload);
        ack?.({ success: true, data: eventPayload });
      } catch {
        ack?.({ success: false, message: "Message could not be sent" });
      }
    });

    socket.on("typing", (payload: { receiverId?: string; isTyping?: boolean }) => {
      const receiverId = payload?.receiverId;
      if (!receiverId || !Types.ObjectId.isValid(receiverId) || receiverId === userId) return;
      io.to(`user:${receiverId}`).emit("user_typing", { userId, isTyping: Boolean(payload.isTyping) });
    });

    socket.on("disconnect", () => {
      const remaining = Math.max((onlineUsers.get(userId) ?? 1) - 1, 0);
      if (remaining === 0) {
        onlineUsers.delete(userId);
        io.emit("user_offline", { userId });
      } else {
        onlineUsers.set(userId, remaining);
      }
    });
  });

  return io;
};
