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

## Scripts
- `npm run dev` – development server
- `npm run build` – compile TypeScript
- `npm start` – run compiled server

## GraphQL and Socket.IO
GraphQL endpoint: `http://localhost:3000/graphql`. GraphQL and Socket.IO use `JWT_ACCESS_SECRET` and require a valid access token.

Socket.IO connects with `auth: { token: accessToken }`. The client emits `send_message` with `{ receiverId, content }`; the server persists the message and emits `new_message` only to the receiver's personal room. Typing events use `typing` and `user_typing`; presence uses `user_online` and `user_offline`.

## Follow Requests API

All endpoints below require:
`Authorization: Bearer <JWT_ACCESS_TOKEN>`

Base URL: `/follow-requests`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/:userId` | Send a follow request to the user |
| GET | `/requests/received` | List pending requests received by the logged-in user |
| GET | `/requests/sent` | List pending requests sent by the logged-in user |
| PATCH | `/requests/:requestId/accept` | Accept a request; creates the follower relationship |
| PATCH | `/requests/:requestId/reject` | Reject a request |
| DELETE | `/requests/:requestId` | Cancel a pending request sent by the logged-in user |
| DELETE | `/following/:userId` | Unfollow a user |
| GET | `/followers/:userId` | List a user's followers |
| GET | `/following/:userId` | List users followed by a user |

Follow requests cannot be sent to yourself, duplicated while pending, or sent when the relationship already exists. Only the recipient can accept/reject; only the sender can cancel. A unique index prevents duplicate follower relationships.

Example:
```http
POST /follow-requests/65f000000000000000000001
Authorization: Bearer <JWT_ACCESS_TOKEN>
```
