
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

// 2. Get All Posts
export const getAllPosts = async () => {
  const posts = await Post.find()
    .sort({ createdAt: -1 })
    .lean();

  const postsWithImages = await Promise.all(
    posts.map(async (post) => {
      const images = await Promise.all(
        post.images.map(async (image) => ({
          ...image,
          url: await getImageUrl(image.key),
        }))
      );

      return {
        ...post,
        images,
      };
    })
  );

  return postsWithImages;
};

// 3. Delete Post
export const deletePost = async (
  postId: string,
  userId: string
) => {
  if (!Types.ObjectId.isValid(postId)) {
    throw new Error("Invalid post ID");
  }

  if (!Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  const post = await Post.findOne({
    _id: postId,
    userId: new Types.ObjectId(userId),
  });

  if (!post) {
    throw new Error("Post not found or unauthorized");
  }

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

  await Post.deleteOne({
    _id: postId,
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
  content: string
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

  const comment = await Comment.create({
    postId: new Types.ObjectId(postId),
    userId: new Types.ObjectId(userId),
    content: content.trim(),
  });

  return comment;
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

  return Comment.find({ postId })
    .sort({ createdAt: -1 })
    .lean();
};

// 8. Delete Comment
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

  const comment = await Comment.findOneAndDelete({
    _id: commentId,
    userId: new Types.ObjectId(userId),
  });

  if (!comment) {
    throw new Error("Comment not found or unauthorized");
  }

  return true;
};
