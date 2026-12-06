"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateComment = exports.getCommentById = exports.deleteComment = exports.getPostComments = exports.addComment = exports.unlikePost = exports.likePost = exports.deletePost = exports.updatePost = exports.getPostById = exports.getAllPosts = exports.createPost = void 0;
const mongoose_1 = require("mongoose");
const post_model_1 = require("./post.model");
const comment_model_1 = require("./comment.model");
const notification_service_1 = require("../notification/notification.service");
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
    // Remove notifications before deleting their source comments.
    const postComments = await comment_model_1.Comment.find({ postId: post._id }).select("_id").lean();
    await (0, notification_service_1.deleteNotificationsByCommentIds)(postComments.map((comment) => comment._id));
    // Delete all post comments and replies
    await comment_model_1.Comment.deleteMany({
        postId: post._id,
    });
    // Delete images from S3
    const deleteResults = await Promise.allSettled(post.images.map((image) => (0, s3_service_1.deleteFromS3)(image.key)));
    const failedDeletes = deleteResults.filter((result) => result.status === "rejected");
    if (failedDeletes.length > 0) {
        throw new Error("Some images could not be deleted from S3");
    }
    // Delete post
    await post_model_1.Post.deleteOne({
        _id: post._id,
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
const addComment = async (postId, userId, content, parentId) => {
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
    const post = await post_model_1.Post.findById(postId).select("userId");
    if (!post)
        throw new Error("Post not found");
    let parentObjectId = null;
    let notificationRecipientId = post.userId.toString();
    if (parentId) {
        if (!mongoose_1.Types.ObjectId.isValid(parentId)) {
            throw new Error("Invalid parent comment ID");
        }
        const parentComment = await comment_model_1.Comment.findOne({
            _id: parentId,
            postId,
        });
        if (!parentComment) {
            throw new Error("Parent comment not found");
        }
        // Prevent replies to replies (one-level nesting)
        if (parentComment.parentId) {
            throw new Error("Cannot reply to another reply");
        }
        parentObjectId = parentComment._id;
        // A reply notifies the author of the parent comment.
        notificationRecipientId = parentComment.userId.toString();
    }
    const comment = await comment_model_1.Comment.create({
        postId: new mongoose_1.Types.ObjectId(postId),
        userId: new mongoose_1.Types.ObjectId(userId),
        parentId: parentObjectId,
        content: content.trim(),
    });
    // Do not notify the user about their own comment/reply.
    if (userId.toLowerCase() !== notificationRecipientId.toLowerCase()) {
        await (0, notification_service_1.createNotification)(userId, notificationRecipientId, postId, comment._id.toString(), parentObjectId ? "reply" : "comment", parentObjectId ? "replied to your comment" : "commented on your post");
    }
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
    // Get main comments only
    const mainComments = await comment_model_1.Comment.find({
        postId: new mongoose_1.Types.ObjectId(postId),
        parentId: null,
    })
        .sort({ createdAt: -1 })
        .lean();
    // Get replies for each main comment
    const commentsWithReplies = await Promise.all(mainComments.map(async (comment) => {
        const replies = await comment_model_1.Comment.find({
            postId: new mongoose_1.Types.ObjectId(postId),
            parentId: comment._id,
        })
            .sort({ createdAt: 1 })
            .lean();
        return {
            ...comment,
            replies,
        };
    }));
    return commentsWithReplies;
};
exports.getPostComments = getPostComments;
//  Delete Comment
const deleteComment = async (commentId, userId, postId) => {
    if (!mongoose_1.Types.ObjectId.isValid(commentId) ||
        !mongoose_1.Types.ObjectId.isValid(userId) ||
        (postId !== undefined && !mongoose_1.Types.ObjectId.isValid(postId))) {
        throw new Error("Invalid ID");
    }
    const comment = await comment_model_1.Comment.findById(commentId);
    if (!comment || (postId && comment.postId.toString() !== postId)) {
        throw new Error("Comment not found");
    }
    const post = await post_model_1.Post.findById(comment.postId);
    if (!post) {
        throw new Error("Post not found");
    }
    const isCommentOwner = comment.userId.toString() === userId;
    const isPostOwner = post.userId.toString() === userId;
    if (!isCommentOwner && !isPostOwner) {
        throw new Error("Unauthorized to delete this comment");
    }
    // Collect the comment and its direct replies so their notifications
    // are removed before the source documents disappear.
    const replies = comment.parentId
        ? []
        : await comment_model_1.Comment.find({
            postId: comment.postId,
            parentId: comment._id,
        }).select("_id").lean();
    const deletedCommentIds = [
        comment._id,
        ...replies.map((reply) => reply._id),
    ];
    await (0, notification_service_1.deleteNotificationsByCommentIds)(deletedCommentIds);
    if (replies.length > 0) {
        await comment_model_1.Comment.deleteMany({
            _id: { $in: replies.map((reply) => reply._id) },
        });
    }
    await comment_model_1.Comment.deleteOne({ _id: comment._id });
    return true;
};
exports.deleteComment = deleteComment;
// 9. Get Single Comment
const getCommentById = async (commentId, postId) => {
    if (!mongoose_1.Types.ObjectId.isValid(commentId) || (postId !== undefined && !mongoose_1.Types.ObjectId.isValid(postId))) {
        throw new Error("Invalid comment ID");
    }
    const comment = await comment_model_1.Comment.findOne({
        _id: commentId,
        ...(postId ? { postId } : {}),
    }).lean();
    if (!comment) {
        throw new Error("Comment not found");
    }
    return comment;
};
exports.getCommentById = getCommentById;
// 10. Update Comment
const updateComment = async (commentId, userId, content, postId) => {
    if (!mongoose_1.Types.ObjectId.isValid(commentId) ||
        !mongoose_1.Types.ObjectId.isValid(userId) ||
        (postId !== undefined && !mongoose_1.Types.ObjectId.isValid(postId))) {
        throw new Error("Invalid ID");
    }
    if (!content?.trim()) {
        throw new Error("Comment cannot be empty");
    }
    const comment = await comment_model_1.Comment.findOne({
        _id: commentId,
        userId: new mongoose_1.Types.ObjectId(userId),
        ...(postId ? { postId: new mongoose_1.Types.ObjectId(postId) } : {}),
    });
    if (!comment) {
        throw new Error("Comment not found or unauthorized");
    }
    comment.content = content.trim();
    await comment.save();
    return comment;
};
exports.updateComment = updateComment;
