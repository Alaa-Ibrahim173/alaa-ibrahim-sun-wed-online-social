"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCommentController = exports.getSingleCommentController = exports.deleteCommentController = exports.getCommentsController = exports.addCommentController = exports.unlikePostController = exports.likePostController = exports.deletePostController = exports.updatePostController = exports.getSinglePostController = exports.getPostsController = exports.createPostController = void 0;
const post_service_1 = require("./post.service");
const post_service_2 = require("./post.service");
const post_service_3 = require("./post.service");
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
        const post = await (0, post_service_2.createPost)(userId, req.body.content || "", files);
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
const getPostsController = async (req, res, next) => {
    try {
        const userId = req.user?.id ?? req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const posts = await (0, post_service_2.getAllPosts)(userId);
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
const getSinglePostController = async (req, res, next) => {
    try {
        const postId = getParam(req.params.id);
        if (!postId) {
            return res.status(400).json({
                success: false,
                message: "Invalid post ID",
            });
        }
        const post = await (0, post_service_2.getPostById)(postId);
        return res.status(200).json({
            success: true,
            data: post,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getSinglePostController = getSinglePostController;
// Update Post
const updatePostController = async (req, res, next) => {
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
        const files = (req.files ?? []);
        const post = await (0, post_service_2.updatePost)(postId, userId, req.body.content, files);
        return res.status(200).json({
            success: true,
            message: "Post updated successfully",
            data: post,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updatePostController = updatePostController;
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
        await (0, post_service_2.deletePost)(postId, userId);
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
// Helper: Get a valid string parameter
const getParam = (value) => {
    return Array.isArray(value) ? value[0] : value;
};
// 1. Like Post
const likePostController = async (req, res, next) => {
    try {
        const userId = req.user?.id ?? req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const result = await (0, post_service_3.likePost)(getParam(req.params.id), userId);
        return res.status(200).json({
            success: true,
            message: "Post liked successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.likePostController = likePostController;
// 2. Unlike Post
const unlikePostController = async (req, res, next) => {
    try {
        const userId = req.user?.id ?? req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const result = await (0, post_service_3.unlikePost)(getParam(req.params.id), userId);
        return res.status(200).json({
            success: true,
            message: "Post unliked successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.unlikePostController = unlikePostController;
// 3. Add Comment
const addCommentController = async (req, res, next) => {
    try {
        const userId = req.user?.id ?? req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const comment = await (0, post_service_3.addComment)(getParam(req.params.id), userId, req.body.content, req.body.parentId);
        return res.status(201).json({
            success: true,
            message: req.body.parentId
                ? "Reply added successfully"
                : "Comment added successfully",
            data: comment,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.addCommentController = addCommentController;
// 4. Get Comments
const getCommentsController = async (req, res, next) => {
    try {
        const comments = await (0, post_service_3.getPostComments)(getParam(req.params.id));
        return res.status(200).json({
            success: true,
            count: comments.length,
            data: comments,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getCommentsController = getCommentsController;
// 5. Delete Comment
const deleteCommentController = async (req, res, next) => {
    try {
        const userId = req.user?.id ?? req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        await (0, post_service_3.deleteComment)(getParam(req.params.replyId ?? req.params.commentId), userId, getParam(req.params.id));
        return res.status(200).json({
            success: true,
            message: "Comment deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteCommentController = deleteCommentController;
// Get Single Comment
const getSingleCommentController = async (req, res, next) => {
    try {
        const comment = await (0, post_service_1.getCommentById)(getParam(req.params.commentId), getParam(req.params.id));
        return res.status(200).json({
            success: true,
            data: comment,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getSingleCommentController = getSingleCommentController;
// Update Comment
const updateCommentController = async (req, res, next) => {
    try {
        const userId = req.user?.id ?? req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const comment = await (0, post_service_1.updateComment)(getParam(req.params.replyId ?? req.params.commentId), userId, req.body.content, getParam(req.params.id));
        return res.status(200).json({
            success: true,
            message: "Comment updated successfully",
            data: comment,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateCommentController = updateCommentController;
