
import { Router } from "express";
import { uploadImages } from "../../common/middleware/upload.middleware";
import { authMiddleware } from "../../common/middleware/auth.middleware";

import {
  createPostController,
  getPostsController,
  getSinglePostController,
  updatePostController,
  deletePostController,
  likePostController,
  unlikePostController,
  addCommentController,
  getCommentsController,
  getSingleCommentController,
  updateCommentController,
  deleteCommentController,
} from "./post.controller";

const router = Router();

// Post APIs

router.post(
  "/",
  authMiddleware,
  uploadImages.array("images", 5),
  createPostController
);

router.get("/", authMiddleware, getPostsController);

router.get("/:id", authMiddleware, getSinglePostController);

router.put(
  "/:id",
  authMiddleware,
  uploadImages.array("images", 5),
  updatePostController
);

router.delete("/:id", authMiddleware, deletePostController);

// Like APIs

router.post("/:id/like", authMiddleware, likePostController);

router.delete("/:id/like", authMiddleware, unlikePostController);

// Comment APIs

router.post(
  "/:id/comments",
  authMiddleware,
  addCommentController
);

router.get("/:id/comments", authMiddleware, getCommentsController);

router.get(
  "/:id/comments/:commentId",
  authMiddleware,
  getSingleCommentController
);

router.put(
  "/:id/comments/:commentId",
  authMiddleware,
  updateCommentController
);

router.delete(
  "/:id/comments/:commentId",
  authMiddleware,
  deleteCommentController
);

router.post(
  "/:id/comments/:commentId/replies",
  authMiddleware,
  (req, res, next) => {
    const parentCommentId = Array.isArray(req.params.commentId)
      ? req.params.commentId[0]
      : req.params.commentId;
    req.body = req.body ?? {};
    req.body.parentId = parentCommentId;
    return addCommentController(req, res, next);
  }
);


// Update Reply
router.put(
  "/:id/comments/:commentId/replies/:replyId",
  authMiddleware,
  updateCommentController
);

// Delete Reply
router.delete(
  "/:id/comments/:commentId/replies/:replyId",
  authMiddleware,
  deleteCommentController
);

export default router;
