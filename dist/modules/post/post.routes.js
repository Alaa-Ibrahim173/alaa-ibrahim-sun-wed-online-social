"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const upload_middleware_1 = require("../../common/middleware/upload.middleware");
const auth_middleware_1 = require("../../common/middleware/auth.middleware");
const post_controller_1 = require("./post.controller");
const router = (0, express_1.Router)();
// Post APIs
router.post("/", auth_middleware_1.authMiddleware, upload_middleware_1.uploadImages.array("images", 5), post_controller_1.createPostController);
router.get("/", auth_middleware_1.authMiddleware, post_controller_1.getPostsController);
router.get("/:id", post_controller_1.getSinglePostController);
router.put("/:id", auth_middleware_1.authMiddleware, upload_middleware_1.uploadImages.array("images", 5), post_controller_1.updatePostController);
router.delete("/:id", auth_middleware_1.authMiddleware, post_controller_1.deletePostController);
// Like APIs
router.post("/:id/like", auth_middleware_1.authMiddleware, post_controller_1.likePostController);
router.delete("/:id/like", auth_middleware_1.authMiddleware, post_controller_1.unlikePostController);
// Comment APIs
router.post("/:id/comments", auth_middleware_1.authMiddleware, post_controller_1.addCommentController);
router.get("/:id/comments", post_controller_1.getCommentsController);
router.get("/:id/comments/:commentId", post_controller_1.getSingleCommentController);
router.put("/:id/comments/:commentId", auth_middleware_1.authMiddleware, post_controller_1.updateCommentController);
router.delete("/:id/comments/:commentId", auth_middleware_1.authMiddleware, post_controller_1.deleteCommentController);
exports.default = router;
