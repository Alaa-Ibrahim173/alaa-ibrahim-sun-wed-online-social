import mongoose, { Schema, Document, Types } from "mongoose";

export type NotificationType =
  | "comment"
  | "reply"
  | "follow_request"
  | "follow_accepted"
  | "follow_rejected"
  | "new_follower";

export interface INotification extends Document {
  sender_id: Types.ObjectId;
  recipient_id: Types.ObjectId;
  post_id?: Types.ObjectId | null;
  comment_id?: Types.ObjectId | null;
  follow_request_id?: Types.ObjectId | null;
  type: NotificationType;
  content: string;
  is_seen: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    sender_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    recipient_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    post_id: { type: Schema.Types.ObjectId, ref: "Post", default: null },
    comment_id: { type: Schema.Types.ObjectId, ref: "Comment", default: null },
    follow_request_id: { type: Schema.Types.ObjectId, ref: "FollowRequest", default: null },
    type: {
      type: String,
      enum: ["comment", "reply", "follow_request", "follow_accepted", "follow_rejected", "new_follower"],
      required: true,
    },
    content: { type: String, required: true, trim: true },
    is_seen: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient_id: 1, createdAt: -1 });
notificationSchema.index({ recipient_id: 1, is_seen: 1 });
notificationSchema.index({ follow_request_id: 1, type: 1 });

export const Notification = mongoose.model<INotification>("Notification", notificationSchema);
