# Social App Backend – Starter

## Requirements
- Node.js LTS
- MongoDB running locally or a MongoDB connection URI

## Setup
1. Open this folder in VS Code.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env`.
4. Update environment values, especially `MONGODB_URI`.
5. Make sure MongoDB is running.
6. Run: `npm run dev`
7. Open `http://localhost:3000/`.

Expected response:
`{ "success": true, "message": "Social App API is running" }`

## Scripts
- `npm run dev` – development server
- `npm run build` – compile TypeScript
- `npm start` – run compiled server

## Included
Express, TypeScript, environment example, MongoDB connection, starter route,
and folders prepared for Auth, User, Exceptions, Middleware, Services and Utils.

The remaining course topics will be implemented step by step.


## GraphQL and Socket.IO assignment

### Install dependencies
Run `npm install` after pulling this branch. The new dependencies are Apollo Server, the Express 4 Apollo integration, GraphQL, graphql-tag, and Socket.IO.

### Start
```bash
npm run dev
```

GraphQL endpoint: `http://localhost:3000/graphql`

All GraphQL operations in this assignment require a valid access token:
```
Authorization: Bearer <JWT_ACCESS_TOKEN>
```

### Example GraphQL operations
```graphql
query MyProfile {
  me { id name email phone }
}

query Feed {
  feed { id content createdAt author { id name } }
}

query ChatHistory($otherUserId: ID!) {
  messageHistory(withUserId: $otherUserId, limit: 50) {
    id content createdAt sender { id name } receiver { id name }
  }
}

mutation CreatePost($input: CreatePostInput!) {
  createPost(input: $input) { id content createdAt }
}
```

### Socket.IO client events
Connect using the same JWT:
```ts
const socket = io("http://localhost:3000", {
  auth: { token: accessToken }
});
```

- Client emits `send_message` with `{ receiverId, content }`; server persists the message and emits `new_message` only to `user:<receiverId>`. Optional acknowledgement returns the saved message.
- Client emits `typing` with `{ receiverId, isTyping }`; receiver gets `user_typing` with `{ userId, isTyping }`.
- Presence events `user_online` and `user_offline` are broadcast when the user's first socket connects and last socket disconnects.

Messages are stored in MongoDB in the `Message` collection and read through GraphQL `messageHistory`.

### Important integration notes
- Set `JWT_ACCESS_SECRET` in the environment; GraphQL and Socket.IO verify tokens with the same secret and accept `id`, `_id`, or `sub` as the user identifier.
- The current repository's REST register controller is still a validation placeholder and does not issue JWTs. Use a valid token from an existing auth issuer, or complete login/register token issuance before end-to-end testing.
- `package-lock.json` must be refreshed locally with `npm install` after pulling this branch.
- The GraphQL createPost mutation creates text-only posts. Existing REST routes remain available for image uploads and other existing post/comment/notification workflows.
