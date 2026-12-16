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

## AWS S3 image storage

Post images are uploaded to the configured S3 bucket using the AWS SDK. The API stores each object's S3 key in MongoDB, returns a presigned GET URL when reading posts, and deletes the S3 objects when images/posts are removed.

Add these variables to your local `.env` file:

```env
AWS_REGION=your-aws-region
AWS_BUCKET_NAME=your-s3-bucket-name
AWS_ACCESS_KEY_ID=your-iam-access-key-id
AWS_SECRET_ACCESS_KEY=your-iam-secret-access-key
```

Create an S3 bucket in the same region configured above. Configure an IAM identity for the application with only the S3 permissions it needs on that bucket (object upload, download, and deletion; for example, `s3:PutObject`, `s3:GetObject`, and `s3:DeleteObject` on the `posts/*` object prefix). The bucket does not need public-read access: the application generates time-limited presigned URLs for image viewing.

Keep the real `.env` file and AWS credentials private. Never commit access keys, secret keys, or other credentials to GitHub. The repository's `.gitignore` excludes `.env`.

The upload endpoint accepts up to 5 images per post, limited to 5 MB each, in JPG, PNG, or WEBP format. Send them as multipart form-data using the field name `images`.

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
