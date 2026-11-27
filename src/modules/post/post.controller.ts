
import { Request, Response, NextFunction } from "express";

import {
  createPost,
  getAllPosts,
  deletePost,
} from "./post.service";


// Authenticated Request
type AuthRequest = Request & {
  user?: {
    id?: string;
    _id?: string;
  };
};

// Create Post
export const createPostController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.id ?? req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const files = (req.files ?? []) as Express.Multer.File[];

    const post = await createPost(
      userId,
      req.body.content || "",
      files
    );

    return res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

// Get All Posts
export const getPostsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const posts = await getAllPosts();

    return res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Post
export const deletePostController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.id ?? req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const postId = req.params.id;

    if (typeof postId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid post id",
      });
    }

    await deletePost(postId, userId);

    return res.status(200).json({
      success: true,
      message: "Post deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};


