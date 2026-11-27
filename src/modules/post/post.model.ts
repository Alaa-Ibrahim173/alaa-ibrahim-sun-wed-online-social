

import mongoose, { Schema, Document, Types } from "mongoose";

export interface IPostImage {
  key: string;
  mimeType: string;
  size: number;
}

export interface IPost extends Document {
  content: string;
  images: IPostImage[];
  userId: Types.ObjectId;
  likes: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const postImageSchema = new Schema<IPostImage>(
  {
    key: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const postSchema = new Schema<IPost>(
  {
    content: {
      type: String,
      trim: true,
      default: "",
    },
    images: {
      type: [postImageSchema],
      default: [],
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    likes: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: "User",
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

export const Post = mongoose.model<IPost>("Post", postSchema);
