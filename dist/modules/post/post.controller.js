"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletePostController = exports.updatePostController = exports.getSinglePostController = exports.getPostsController = exports.createPostController = void 0;
const post_service_1 = require("./post.service");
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
const getPostsController = async (req, res, next) => {
    try {
        const userId = req.user?.id ?? req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const posts = await (0, post_service_1.getAllPosts)(userId);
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
        const post = await (0, post_service_1.getPostById)(req.params.id);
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
        const post = await (0, post_service_1.updatePost)(postId, userId, req.body.content, files);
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
