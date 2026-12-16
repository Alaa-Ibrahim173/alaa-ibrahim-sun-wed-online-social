import { gql } from "graphql-tag";

export const typeDefs = gql`
  type User {
    id: ID!
    name: String!
    email: String!
    phone: String
    posts: [Post!]!
  }

  type Post {
    id: ID!
    content: String!
    images: [PostImage!]!
    author: User!
    createdAt: String!
    updatedAt: String!
  }

  type PostImage {
    key: String!
    mimeType: String!
    size: Int!
    url: String
  }

  type Message {
    id: ID!
    content: String!
    sender: User!
    receiver: User!
    readAt: String
    createdAt: String!
  }

  input UpdateProfileInput {
    name: String
    phone: String
  }

  input CreatePostInput {
    content: String!
  }

  type Query {
    me: User!
    user(id: ID!): User
    feed: [Post!]!
    post(id: ID!): Post
    messageHistory(withUserId: ID!, limit: Int = 50): [Message!]!
  }

  type Mutation {
    updateProfile(input: UpdateProfileInput!): User!
    createPost(input: CreatePostInput!): Post!
  }
`;
