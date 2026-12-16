import { GraphQLError } from "graphql";
import { Types } from "mongoose";
import { GraphQLContext, requireAuth } from "./context";
import { chatRepository, postRepository, userRepository } from "./repositories";

const assertId = (id: string, label: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new GraphQLError(`Invalid ${label} ID`, { extensions: { code: "BAD_USER_INPUT" } });
  }
};

export const resolvers = {
  Query: {
    me: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      const id = requireAuth(ctx);
      const user = await userRepository.findById(id);
      if (!user) throw new GraphQLError("User not found", { extensions: { code: "NOT_FOUND" } });
      return user;
    },
    user: async (_: unknown, { id }: { id: string }, ctx: GraphQLContext) => {
      requireAuth(ctx); assertId(id, "user");
      return userRepository.findById(id);
    },
    feed: (_: unknown, __: unknown, ctx: GraphQLContext) => {
      requireAuth(ctx);
      return postRepository.feed();
    },
    post: async (_: unknown, { id }: { id: string }, ctx: GraphQLContext) => {
      requireAuth(ctx); assertId(id, "post");
      return postRepository.findById(id);
    },
    messageHistory: async (_: unknown, args: { withUserId: string; limit?: number }, ctx: GraphQLContext) => {
      const userId = requireAuth(ctx);
      assertId(args.withUserId, "user");
      if (userId === args.withUserId) throw new GraphQLError("Choose another user", { extensions: { code: "BAD_USER_INPUT" } });
      return chatRepository.history(userId, args.withUserId, args.limit ?? 50);
    }
  },
  Mutation: {
    updateProfile: async (_: unknown, { input }: { input: { name?: string; phone?: string } }, ctx: GraphQLContext) => {
      const id = requireAuth(ctx);
      if (!input.name && !input.phone) throw new GraphQLError("Provide at least one profile field", { extensions: { code: "BAD_USER_INPUT" } });
      const user = await userRepository.update(id, input);
      if (!user) throw new GraphQLError("User not found", { extensions: { code: "NOT_FOUND" } });
      return user;
    },
    createPost: async (_: unknown, { input }: { input: { content: string } }, ctx: GraphQLContext) => {
      const id = requireAuth(ctx);
      if (!input.content?.trim()) throw new GraphQLError("Post content is required", { extensions: { code: "BAD_USER_INPUT" } });
      return postRepository.create(id, input.content);
    }
  },
  User: {
    id: (user: any) => user._id?.toString() ?? user.id,
    posts: (user: any) => import("../modules/post/post.model").then(({ Post }) => Post.find({ userId: user._id }).sort({ createdAt: -1 }).lean())
  },
  Post: {
    id: (post: any) => post._id?.toString() ?? post.id,
    author: (post: any) => post.userId && typeof post.userId === "object" && post.userId.name ? post.userId : postRepository.findAuthor(post.userId.toString())
  },
  Message: {
    id: (message: any) => message._id?.toString() ?? message.id,
    sender: (message: any) => message.senderId,
    receiver: (message: any) => message.receiverId
  }
};
