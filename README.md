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

## Follow and Privacy API

All endpoints below require:
`Authorization: Bearer <JWT_ACCESS_TOKEN>`

Base URL: `/follow-requests`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/:userId` | Follow a public account immediately or send a request to a private account |
| GET | `/requests/received` | List pending requests received by the logged-in user |
| GET | `/requests/sent` | List pending requests sent by the logged-in user |
| PATCH | `/requests/:requestId/accept` | Accept a request; creates the follower relationship |
| PATCH | `/requests/:requestId/reject` | Reject a request |
| DELETE | `/requests/:requestId` | Cancel a pending request sent by the logged-in user |
| DELETE | `/following/:userId` | Unfollow a user |
| GET | `/followers/:userId` | List a user's followers |
| GET | `/following/:userId` | List users followed by a user |

### Account privacy
- New accounts are public by default (`isPrivate: false`).
- Change privacy through `PATCH /users/profile` with `{ "isPrivate": true }` or `{ "isPrivate": false }`.
- Public accounts are followed immediately and create a `new_follower` notification.
- Private accounts create a pending FollowRequest and a `follow_request` notification. No Follow relationship exists until the recipient accepts.
- Only the account owner and accepted followers can read a private account's posts and comments, or like/comment on those posts. The post and comment read routes require authentication.
- Accepting/rejecting a request notifies the sender with `follow_accepted` or `follow_rejected`.
- Cancelling a pending request removes its pending-request notification.
- Only the recipient can accept/reject; only the sender can cancel. A unique index prevents duplicate follower relationships.

### Notifications
The existing `GET /notifications` and `GET /notifications/unread-count` endpoints now include follow activity. Notification types are:
`comment`, `reply`, `follow_request`, `follow_accepted`, `follow_rejected`, and `new_follower`.

Example: make the current account private:
```http
PATCH /users/profile
Authorization: Bearer <JWT_ACCESS_TOKEN>
Content-Type: application/json

{ "isPrivate": true }
```

Example: follow a user:
```http
POST /follow-requests/65f000000000000000000001
Authorization: Bearer <JWT_ACCESS_TOKEN>
```

The response action is `followed` for public accounts and `request_sent` for private accounts.
