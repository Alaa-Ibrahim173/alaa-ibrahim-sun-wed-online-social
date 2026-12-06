
import { Request, Response, NextFunction } from "express";

import {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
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

export const getPostsController = async (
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

    const posts = await getAllPosts(userId);

    return res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    next(error);
  }
};
export const getSinglePostController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
const postId = Array.isArray(req.params.id)
  ? req.params.id[0]
  : req.params.id;

const post = await getPostById(postId);    return res.status(200).json({
      success: true,
      data: post,
    });
  } catch (error) {
    next(error);
  }
};
// Update Post
export const updatePostController = async (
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

    const files = (req.files ?? []) as Express.Multer.File[];

    const post = await updatePost(
      postId,
      userId,
      req.body.content,
      files
    );

    return res.status(200).json({
      success: true,
      message: "Post updated successfully",
      data: post,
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


