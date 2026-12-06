"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteComment = exports.getPostComments = exports.addComment = exports.unlikePost = exports.likePost = exports.deletePost = exports.updatePost = exports.getPostById = exports.getAllPosts = exports.createPost = void 0;
const mongoose_1 = require("mongoose");
const post_model_1 = require("./post.model");
const comment_model_1 = require("./comment.model");
const s3_service_1 = require("../../common/services/s3.service");
// 1. Create Post
const createPost = async (userId, content, files) => {
    if (!content?.trim() && files.length === 0) {
        throw new Error("Post must contain text or at least one image");
    }
    if (!mongoose_1.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid user ID");
    }
    const uploadedKeys = [];
    try {
        const images = [];
        for (const file of files) {
            const uploaded = await (0, s3_service_1.uploadToS3)(file);
            uploadedKeys.push(uploaded.key);
            images.push({
                key: uploaded.key,
                mimeType: file.mimetype,
                size: file.size,
            });
        }
        const post = await post_model_1.Post.create({
            content: content.trim(),
            images,
            userId: new mongoose_1.Types.ObjectId(userId),
        });
        return post;
    }
    catch (error) {
        await Promise.allSettled(uploadedKeys.map((key) => (0, s3_service_1.deleteFromS3)(key)));
        throw error;
    }
};
exports.createPost = createPost;
// 2. Get All Posts - Current User Only
const getAllPosts = async (userId) => {
    if (!mongoose_1.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid user ID");
    }
    const posts = await post_model_1.Post.find({
        userId: new mongoose_1.Types.ObjectId(userId),
    })
        .sort({ createdAt: -1 })
        .lean();
    return Promise.all(posts.map(async (post) => ({
        ...post,
        images: await Promise.all(post.images.map(async (image) => ({
            ...image,
            url: await (0, s3_service_1.getImageUrl)(image.key),
        }))),
    })));
};
exports.getAllPosts = getAllPosts;
//  Get Single Post
const getPostById = async (postId) => {
    if (!mongoose_1.Types.ObjectId.isValid(postId)) {
        throw new Error("Invalid post ID");
    }
    const post = await post_model_1.Post.findById(postId).lean();
    if (!post) {
        throw new Error("Post not found");
    }
    return {
        ...post,
        images: await Promise.all(post.images.map(async (image) => ({
            ...image,
            url: await (0, s3_service_1.getImageUrl)(image.key),
        }))),
    };
};
exports.getPostById = getPostById;
//  Update Post
const updatePost = async (postId, userId, content, files = []) => {
    if (!mongoose_1.Types.ObjectId.isValid(postId) ||
        !mongoose_1.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid ID");
    }
    const post = await post_model_1.Post.findOne({
        _id: postId,
        userId: new mongoose_1.Types.ObjectId(userId),
    });
    if (!post) {
        throw new Error("Post not found or unauthorized");
    }
    if (content === undefined && files.length === 0) {
        throw new Error("No update data provided");
    }
    const newContent = content !== undefined ? content.trim() : post.content;
    const uploadedKeys = [];
    try {
        let newImages = post.images;
        // Upload new images if provided
        if (files.length > 0) {
            newImages = [];
            for (const file of files) {
                const uploaded = await (0, s3_service_1.uploadToS3)(file);
                uploadedKeys.push(uploaded.key);
                newImages.push({
                    key: uploaded.key,
                    mimeType: file.mimetype,
                    size: file.size,
                });
            }
        }
        if (!newContent && newImages.length === 0) {
            throw new Error("Post cannot be empty");
        }
        const oldImageKeys = files.length > 0
            ? post.images.map((image) => image.key)
            : [];
        post.content = newContent;
        post.images = newImages;
        await post.save();
        // Delete old images after successful database update
        if (oldImageKeys.length > 0) {
            await Promise.allSettled(oldImageKeys.map((key) => (0, s3_service_1.deleteFromS3)(key)));
        }
        return post;
    }
    catch (error) {
        // Clean up newly uploaded images if update fails
        await Promise.allSettled(uploadedKeys.map((key) => (0, s3_service_1.deleteFromS3)(key)));
        throw error;
    }
};
exports.updatePost = updatePost;
// 3. Delete Post
const deletePost = async (postId, userId) => {
    if (!mongoose_1.Types.ObjectId.isValid(postId)) {
        throw new Error("Invalid post ID");
    }
    if (!mongoose_1.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid user ID");
    }
    const post = await post_model_1.Post.findOne({
        _id: postId,
        userId: new mongoose_1.Types.ObjectId(userId),
    });
    if (!post) {
        throw new Error("Post not found or unauthorized");
    }
    const deleteResults = await Promise.allSettled(post.images.map((image) => (0, s3_service_1.deleteFromS3)(image.key)));
    const failedDeletes = deleteResults.filter((result) => result.status === "rejected");
    if (failedDeletes.length > 0) {
        throw new Error("Some images could not be deleted from S3");
    }
    await post_model_1.Post.deleteOne({
        _id: postId,
        userId: new mongoose_1.Types.ObjectId(userId),
    });
    return true;
};
exports.deletePost = deletePost;
// 4. Like Post
const likePost = async (postId, userId) => {
    if (!mongoose_1.Types.ObjectId.isValid(postId) ||
        !mongoose_1.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid ID");
    }
    const post = await post_model_1.Post.findByIdAndUpdate(postId, {
        $addToSet: {
            likes: new mongoose_1.Types.ObjectId(userId),
        },
    }, { new: true });
    if (!post) {
        throw new Error("Post not found");
    }
    return {
        likesCount: post.likes.length,
        liked: true,
    };
};
exports.likePost = likePost;
// 5. Unlike Post
const unlikePost = async (postId, userId) => {
    if (!mongoose_1.Types.ObjectId.isValid(postId) ||
        !mongoose_1.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid ID");
    }
    const post = await post_model_1.Post.findByIdAndUpdate(postId, {
        $pull: {
            likes: new mongoose_1.Types.ObjectId(userId),
        },
    }, { new: true });
    if (!post) {
        throw new Error("Post not found");
    }
    return {
        likesCount: post.likes.length,
        liked: false,
    };
};
exports.unlikePost = unlikePost;
// 6. Add Comment
const addComment = async (postId, userId, content) => {
    if (!mongoose_1.Types.ObjectId.isValid(postId) ||
        !mongoose_1.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid ID");
    }
    if (!content?.trim()) {
        throw new Error("Comment cannot be empty");
    }
    const postExists = await post_model_1.Post.exists({ _id: postId });
    if (!postExists) {
        throw new Error("Post not found");
    }
    const comment = await comment_model_1.Comment.create({
        postId: new mongoose_1.Types.ObjectId(postId),
        userId: new mongoose_1.Types.ObjectId(userId),
        content: content.trim(),
    });
    return comment;
};
exports.addComment = addComment;
// 7. Get Post Comments
const getPostComments = async (postId) => {
    if (!mongoose_1.Types.ObjectId.isValid(postId)) {
        throw new Error("Invalid post ID");
    }
    const postExists = await post_model_1.Post.exists({ _id: postId });
    if (!postExists) {
        throw new Error("Post not found");
    }
    return comment_model_1.Comment.find({ postId })
        .sort({ createdAt: -1 })
        .lean();
};
exports.getPostComments = getPostComments;
// 8. Delete Comment
const deleteComment = async (commentId, userId) => {
    if (!mongoose_1.Types.ObjectId.isValid(commentId) ||
        !mongoose_1.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid ID");
    }
    const comment = await comment_model_1.Comment.findOneAndDelete({
        _id: commentId,
        userId: new mongoose_1.Types.ObjectId(userId),
    });
    if (!comment) {
        throw new Error("Comment not found or unauthorized");
    }
    return true;
};
exports.deleteComment = deleteComment;
