
import { Router } from "express";
import { uploadImages } from "../../common/middleware/upload.middleware";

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

console.log({
  createPostController,
  getPostsController,
  deletePostController,
  likePostController,
  unlikePostController,
  addCommentController,
  getCommentsController,
  deleteCommentController,
});
const router = Router();


router.get("/", getPostsController);
router.post("/", uploadImages.array("images", 5), createPostController);
router.delete("/:id", deletePostController);

router.post("/:id/like", likePostController);
router.delete("/:id/like", unlikePostController);

router.post("/:id/comments", addCommentController);
router.get("/:id/comments", getCommentsController);
router.delete("/:id/comments/:commentId", deleteCommentController);

export default router;
