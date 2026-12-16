
import { Request, Response, NextFunction } from "express";

import {
  getCommentById,
  updateComment,
} from "./post.service"; 
import {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
} from "./post.service";
import {
  likePost,
  unlikePost,
  addComment,
  getPostComments,
  deleteComment,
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
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const postId = getParam(req.params.id);

    if (!postId) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    const viewerId = req.user?.id ?? req.user?._id;
    if (!viewerId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const post = await getPostById(postId, viewerId);

    return res.status(200).json({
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



// Helper: Get a valid string parameter
const getParam = (value: string | string[]): string => {
  return Array.isArray(value) ? value[0] : value;
};

// 1. Like Post
export const likePostController = async (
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

    const result = await likePost(
      getParam(req.params.id),
      userId
    );

    return res.status(200).json({
      success: true,
      message: "Post liked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Unlike Post
export const unlikePostController = async (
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

    const result = await unlikePost(
      getParam(req.params.id),
      userId
    );

    return res.status(200).json({
      success: true,
      message: "Post unliked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Add Comment

export const addCommentController = async (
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

    const comment = await addComment(
      getParam(req.params.id),
      userId,
      req.body.content,
      req.body.parentId
    );

    return res.status(201).json({
      success: true,
      message: req.body.parentId
        ? "Reply added successfully"
        : "Comment added successfully",
      data: comment,
    });
  } catch (error) {
    next(error);
  }
};
// 4. Get Comments
export const getCommentsController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const viewerId = req.user?.id ?? req.user?._id;
    if (!viewerId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const comments = await getPostComments(getParam(req.params.id), viewerId);

    return res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    next(error);
  }
};

// 5. Delete Comment
export const deleteCommentController = async (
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

    await deleteComment(
      getParam(req.params.replyId ?? req.params.commentId),
      userId,
      getParam(req.params.id),
      req.params.replyId ? getParam(req.params.commentId) : undefined
    );

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};


 // Get Single Comment
export const getSingleCommentController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const viewerId = req.user?.id ?? req.user?._id;
    if (!viewerId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const comment = await getCommentById(
      getParam(req.params.commentId),
      getParam(req.params.id),
      viewerId
    );

    return res.status(200).json({
      success: true,
      data: comment,
    });
  } catch (error) {
    next(error);
  }
};

// Update Comment
export const updateCommentController = async (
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

    const comment = await updateComment(
      getParam(req.params.replyId ?? req.params.commentId),
      userId,
      req.body.content,
      getParam(req.params.id),
      req.params.replyId ? getParam(req.params.commentId) : undefined
    );

    return res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      data: comment,
    });
  } catch (error) {
    next(error);
  }
};
