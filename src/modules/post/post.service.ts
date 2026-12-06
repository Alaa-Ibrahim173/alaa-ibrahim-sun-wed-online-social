
import { Types } from "mongoose";
import { Post } from "./post.model";
import { Comment } from "./comment.model";
import {
  uploadToS3,
  getImageUrl,
  deleteFromS3,
} from "../../common/services/s3.service";

// 1. Create Post
export const createPost = async (
  userId: string,
  content: string,
  files: Express.Multer.File[]
) => {
  if (!content?.trim() && files.length === 0) {
    throw new Error(
      "Post must contain text or at least one image"
    );
  }

  if (!Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  const uploadedKeys: string[] = [];

  try {
    const images = [];

    for (const file of files) {
      const uploaded = await uploadToS3(file);

      uploadedKeys.push(uploaded.key);

      images.push({
        key: uploaded.key,
        mimeType: file.mimetype,
        size: file.size,
      });
    }

    const post = await Post.create({
      content: content.trim(),
      images,
      userId: new Types.ObjectId(userId),
    });

    return post;
  } catch (error) {
    await Promise.allSettled(
      uploadedKeys.map((key) => deleteFromS3(key))
    );

    throw error;
  }
};

// 2. Get All Posts - Current User Only
export const getAllPosts = async (userId: string) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  const posts = await Post.find({
    userId: new Types.ObjectId(userId),
  })
    .sort({ createdAt: -1 })
    .lean();

  return Promise.all(
    posts.map(async (post) => ({
      ...post,
      images: await Promise.all(
        post.images.map(async (image) => ({
          ...image,
          url: await getImageUrl(image.key),
        }))
      ),
    }))
  );
};

//  Get Single Post
export const getPostById = async (postId: string) => {
  if (!Types.ObjectId.isValid(postId)) {
    throw new Error("Invalid post ID");
  }

  const post = await Post.findById(postId).lean();

  if (!post) {
    throw new Error("Post not found");
  }

  return {
    ...post,
    images: await Promise.all(
      post.images.map(async (image) => ({
        ...image,
        url: await getImageUrl(image.key),
      }))
    ),
  };
};

//  Update Post
export const updatePost = async (
  postId: string,
  userId: string,
  content?: string,
  files: Express.Multer.File[] = []
) => {
  if (
    !Types.ObjectId.isValid(postId) ||
    !Types.ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid ID");
  }

  const post = await Post.findOne({
    _id: postId,
    userId: new Types.ObjectId(userId),
  });

  if (!post) {
    throw new Error("Post not found or unauthorized");
  }

  if (content === undefined && files.length === 0) {
    throw new Error("No update data provided");
  }

  const newContent =
    content !== undefined ? content.trim() : post.content;

  const uploadedKeys: string[] = [];

  try {
    let newImages = post.images;

    // Upload new images if provided
    if (files.length > 0) {
      newImages = [];

      for (const file of files) {
        const uploaded = await uploadToS3(file);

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

    const oldImageKeys =
      files.length > 0
        ? post.images.map((image) => image.key)
        : [];

    post.content = newContent;
    post.images = newImages;

    await post.save();

    // Delete old images after successful database update
    if (oldImageKeys.length > 0) {
      await Promise.allSettled(
        oldImageKeys.map((key) => deleteFromS3(key))
      );
    }

    return post;
  } catch (error) {
    // Clean up newly uploaded images if update fails
    await Promise.allSettled(
      uploadedKeys.map((key) => deleteFromS3(key))
    );

    throw error;
  }
};

// 3. Delete Post

export const deletePost = async (
  postId: string,
  userId: string
) => {
  if (
    !Types.ObjectId.isValid(postId) ||
    !Types.ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid ID");
  }

  const post = await Post.findOne({
    _id: postId,
    userId: new Types.ObjectId(userId),
  });

  if (!post) {
    throw new Error("Post not found or unauthorized");
  }

  // Delete all post comments and replies
  await Comment.deleteMany({
    postId: post._id,
  });

  // Delete images from S3
  const deleteResults = await Promise.allSettled(
    post.images.map((image) => deleteFromS3(image.key))
  );

  const failedDeletes = deleteResults.filter(
    (result) => result.status === "rejected"
  );

  if (failedDeletes.length > 0) {
    throw new Error(
      "Some images could not be deleted from S3"
    );
  }

  // Delete post
  await Post.deleteOne({
    _id: post._id,
    userId: new Types.ObjectId(userId),
  });

  return true;
};

// 4. Like Post
export const likePost = async (
  postId: string,
  userId: string
) => {
  if (
    !Types.ObjectId.isValid(postId) ||
    !Types.ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid ID");
  }

  const post = await Post.findByIdAndUpdate(
    postId,
    {
      $addToSet: {
        likes: new Types.ObjectId(userId),
      },
    },
    { new: true }
  );

  if (!post) {
    throw new Error("Post not found");
  }

  return {
    likesCount: post.likes.length,
    liked: true,
  };
};

// 5. Unlike Post
export const unlikePost = async (
  postId: string,
  userId: string
) => {
  if (
    !Types.ObjectId.isValid(postId) ||
    !Types.ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid ID");
  }

  const post = await Post.findByIdAndUpdate(
    postId,
    {
      $pull: {
        likes: new Types.ObjectId(userId),
      },
    },
    { new: true }
  );

  if (!post) {
    throw new Error("Post not found");
  }

  return {
    likesCount: post.likes.length,
    liked: false,
  };
};

// 6. Add Comment

export const addComment = async (
  postId: string,
  userId: string,
  content: string,
  parentId?: string
) => {
  if (
    !Types.ObjectId.isValid(postId) ||
    !Types.ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid ID");
  }

  if (!content?.trim()) {
    throw new Error("Comment cannot be empty");
  }

  const postExists = await Post.exists({ _id: postId });

  if (!postExists) {
    throw new Error("Post not found");
  }

  let parentObjectId: Types.ObjectId | null = null;

  if (parentId) {
    if (!Types.ObjectId.isValid(parentId)) {
      throw new Error("Invalid parent comment ID");
    }

    const parentComment = await Comment.findOne({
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

    parentObjectId = parentComment._id as Types.ObjectId;
  }

  return Comment.create({
    postId: new Types.ObjectId(postId),
    userId: new Types.ObjectId(userId),
    parentId: parentObjectId,
    content: content.trim(),
  });
};

// 7. Get Post Comments

export const getPostComments = async (postId: string) => {
  if (!Types.ObjectId.isValid(postId)) {
    throw new Error("Invalid post ID");
  }

  const postExists = await Post.exists({ _id: postId });

  if (!postExists) {
    throw new Error("Post not found");
  }

  // Get main comments only
  const mainComments = await Comment.find({
    postId: new Types.ObjectId(postId),
    parentId: null,
  })
    .sort({ createdAt: -1 })
    .lean();

  // Get replies for each main comment
  const commentsWithReplies = await Promise.all(
    mainComments.map(async (comment) => {
      const replies = await Comment.find({
        postId: new Types.ObjectId(postId),
        parentId: comment._id,
      })
        .sort({ createdAt: 1 })
        .lean();

      return {
        ...comment,
        replies,
      };
    })
  );

  return commentsWithReplies;
};

 //  Delete Comment

export const deleteComment = async (
  commentId: string,
  userId: string
) => {
  if (
    !Types.ObjectId.isValid(commentId) ||
    !Types.ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid ID");
  }

  const comment = await Comment.findById(commentId);

  if (!comment) {
    throw new Error("Comment not found");
  }

  const post = await Post.findById(comment.postId);

  if (!post) {
    throw new Error("Post not found");
  }

  const isCommentOwner =
    comment.userId.toString() === userId;

  const isPostOwner =
    post.userId.toString() === userId;

  if (!isCommentOwner && !isPostOwner) {
    throw new Error("Unauthorized to delete this comment");
  }

  // If main comment: delete all its replies
  if (!comment.parentId) {
    await Comment.deleteMany({
      postId: comment.postId,
      parentId: comment._id,
    });
  }

  // Delete the requested comment
  await Comment.deleteOne({
    _id: comment._id,
  });

  return true;
};
 // 9. Get Single Comment
export const getCommentById = async (commentId: string) => {
  if (!Types.ObjectId.isValid(commentId)) {
    throw new Error("Invalid comment ID");
  }

  const comment = await Comment.findById(commentId).lean();

  if (!comment) {
    throw new Error("Comment not found");
  }

  return comment;
};

// 10. Update Comment
export const updateComment = async (
  commentId: string,
  userId: string,
  content: string
) => {
  if (
    !Types.ObjectId.isValid(commentId) ||
    !Types.ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid ID");
  }

  if (!content?.trim()) {
    throw new Error("Comment cannot be empty");
  }

  const comment = await Comment.findOne({
    _id: commentId,
    userId: new Types.ObjectId(userId),
  });

  if (!comment) {
    throw new Error("Comment not found or unauthorized");
  }

  comment.content = content.trim();

  await comment.save();

  return comment;
};

