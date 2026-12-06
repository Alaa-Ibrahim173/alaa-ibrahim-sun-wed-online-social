import { Router } from "express";
import { uploadImages } from "../../common/middleware/upload.middleware";
import { authMiddleware } from "../../common/middleware/auth.middleware";

import {
  createPostController, getPostsController, getSinglePostController,
  updatePostController, deletePostController, likePostController,
  unlikePostController, addCommentController, getCommentsController,
  getSingleCommentController, updateCommentController, deleteCommentController,
} from "./post.controller";

const router = Router();

// All post and comment endpoints are available to authenticated users only.
router.use(authMiddleware);

router.post("/", uploadImages.array("images", 5), createPostController);
router.get("/", getPostsController);
router.get("/:id", getSinglePostController);
router.put("/:id", uploadImages.array("images", 5), updatePostController);
router.delete("/:id", deletePostController);

router.post("/:id/like", likePostController);
router.delete("/:id/like", unlikePostController);

router.post("/:id/comments", addCommentController);
router.get("/:id/comments", getCommentsController);
router.get("/:id/comments/:commentId", getSingleCommentController);
router.put("/:id/comments/:commentId", updateCommentController);
router.delete("/:id/comments/:commentId", deleteCommentController);

router.post("/:id/comments/:commentId/replies", (req, res, next) => {
  req.body = req.body ?? {};
  req.body.parentId = req.params.commentId;
  return addCommentController(req, res, next);
});

router.put("/:id/comments/:commentId/replies/:replyId", updateCommentController);
router.delete("/:id/comments/:commentId/replies/:replyId", deleteCommentController);

export default router;
