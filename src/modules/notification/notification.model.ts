
import mongoose, { Schema, Document, Types } from "mongoose";

export type NotificationType = "comment" | "reply";

export interface INotification extends Document {
  sender_id: Types.ObjectId;
  recipient_id: Types.ObjectId;
  post_id: Types.ObjectId;
  comment_id: Types.ObjectId;
  type: NotificationType;
  content: string;
  is_seen: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    sender_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    recipient_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    post_id: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },

    comment_id: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      required: true,
    },

    type: {
      type: String,
      enum: ["comment", "reply"],
      required: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
    },

    is_seen: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Optimize notification queries
notificationSchema.index({
  recipient_id: 1,
  createdAt: -1,
});

notificationSchema.index({
  recipient_id: 1,
  is_seen: 1,
});

export const Notification = mongoose.model<INotification>(
  "Notification",
  notificationSchema
);
