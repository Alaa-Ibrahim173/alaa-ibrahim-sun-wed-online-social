
import { Router } from "express";
import { uploadImages } from "../../common/middleware/upload.middleware";
import { authMiddleware } from "../../common/middleware/auth.middleware";

import {
  createPostController,
  getPostsController,
  deletePostController,
  likePostController,
  unlikePostController,
  addCommentController,
  getCommentsController,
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

router.delete("/:id", authMiddleware, deletePostController);

// Like APIs
router.post("/:id/like", authMiddleware, likePostController);
router.delete("/:id/like", authMiddleware, unlikePostController);

// Comment APIs
router.post("/:id/comments", authMiddleware, addCommentController);

router.get("/:id/comments", getCommentsController);

router.delete(
  "/:id/comments/:commentId",
  authMiddleware,
  deleteCommentController
);

export default router;
