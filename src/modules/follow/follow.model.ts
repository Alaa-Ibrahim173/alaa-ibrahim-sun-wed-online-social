import { Schema, model, Document, Types } from "mongoose";

export type FollowRequestStatus = "pending" | "accepted" | "rejected";

export interface IFollowRequest extends Document {
  fromUser: Types.ObjectId;
  toUser: Types.ObjectId;
  status: FollowRequestStatus;
  createdAt: Date;
  updatedAt: Date;
}

const followRequestSchema = new Schema<IFollowRequest>(
  {
    fromUser: { type: Schema.Types.ObjectId, ref: "User", required: true },
    toUser: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
      required: true,
    },
  },
  { timestamps: true }
);

followRequestSchema.index({ fromUser: 1, toUser: 1 }, { unique: true });
followRequestSchema.index({ toUser: 1, status: 1, createdAt: -1 });

export const FollowRequest = model<IFollowRequest>("FollowRequest", followRequestSchema);

export interface IFollow extends Document {
  follower: Types.ObjectId;
  following: Types.ObjectId;
  createdAt: Date;
}

const followSchema = new Schema<IFollow>(
  {
    follower: { type: Schema.Types.ObjectId, ref: "User", required: true },
    following: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

followSchema.index({ follower: 1, following: 1 }, { unique: true });
followSchema.index({ following: 1, createdAt: -1 });

export const Follow = model<IFollow>("Follow", followSchema);
