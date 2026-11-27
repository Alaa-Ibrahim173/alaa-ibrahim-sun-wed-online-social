"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletePostController = exports.getPostsController = exports.createPostController = void 0;
const post_service_1 = require("./post.service");
const post_controller_1 = require("./post.controller");
// Create Post
const createPostController = async (req, res, next) => {
    try {
        const userId = req.user?.id ?? req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const files = (req.files ?? []);
        const post = await (0, post_service_1.createPost)(userId, req.body.content || "", files);
        return res.status(201).json({
            success: true,
            message: "Post created successfully",
            data: post,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createPostController = createPostController;
// Get All Posts
const getPostsController = async (req, res, next) => {
    try {
        const posts = await (0, post_service_1.getAllPosts)();
        return res.status(200).json({
            success: true,
            count: posts.length,
            data: posts,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getPostsController = getPostsController;
// Delete Post
const deletePostController = async (req, res, next) => {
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
        await (0, post_service_1.deletePost)(postId, userId);
        return res.status(200).json({
            success: true,
            message: "Post deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deletePostController = deletePostController;
// Likes
router.post("/:id/like", post_controller_1.likePostController);
router.delete("/:id/like", post_controller_1.unlikePostController);
// Comments
router.post("/:id/comments", post_controller_1.addCommentController);
router.get("/:id/comments", post_controller_1.getCommentsController);
router.delete("/:id/comments/:commentId", post_controller_1.deleteCommentController);
