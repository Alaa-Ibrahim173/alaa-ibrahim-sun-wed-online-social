# Social Media Application API

Backend built with Node.js, Express, TypeScript, MongoDB/Mongoose, Redis, JWT, Google ID-token verification, Nodemailer, and AWS S3.

## Setup

1. Install Node.js (LTS).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in your own values.
4. Start MongoDB and Redis.
5. Configure Gmail SMTP using a Gmail App Password (not your normal account password).
6. Configure AWS S3 credentials and bucket if you want to upload post images.
7. Run:
   ```bash
   npm run dev
   ```
8. Type-check:
   ```bash
   npm run build
   ```

The `.env` file is intentionally excluded from Git. Never commit real credentials.

## Authentication

All routes are prefixed with `/auth`.

| Method | Endpoint | Body |
|---|---|---|
| POST | `/register` | `name, email, password, confirmPassword, phone` |
| POST | `/verify-email` | `email, otp` |
| POST | `/resend-verification` | `email` |
| POST | `/login` | `email, password` |
| POST | `/refresh` | `refreshToken` |
| POST | `/logout` | Bearer access token; optional `refreshToken` |
| POST | `/forgot-password` | `email` |
| POST | `/reset-password` | `email, otp, password, confirmPassword` |
| POST | `/google` | `idToken` from Google Identity Services |

OTP codes expire after 5 minutes. Access tokens expire after 15 minutes; refresh tokens expire after 30 days and are stored in Redis so they can be rotated/revoked.

## User module

All user endpoints require `Authorization: Bearer <accessToken>`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users` | List users |
| GET | `/users/profile` | Current user's profile |
| GET | `/users/:id` | Get a user by ID |
| PATCH | `/users/profile` | Update current user's name and/or phone |
| DELETE | `/users/profile` | Delete current user's account |

## Posts

All post routes require a Bearer access token.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/posts` | Create a post (text and/or up to 5 images; multipart field: `images`) |
| GET | `/posts` | List posts created by the logged-in user |
| GET | `/posts/:id` | Get one post |
| PUT | `/posts/:id` | Update own post |
| DELETE | `/posts/:id` | Delete own post |

## Comments and replies

| Method | Endpoint | Description |
|---|---|---|
| POST | `/posts/:id/comments` | Add a comment; body: `content` |
| GET | `/posts/:id/comments` | List main comments with their replies |
| GET | `/posts/:id/comments/:commentId` | Get one comment |
| PUT | `/posts/:id/comments/:commentId` | Update own comment |
| DELETE | `/posts/:id/comments/:commentId` | Delete own comment or as post owner; replies are cascade-deleted |
| POST | `/posts/:id/comments/:commentId/replies` | Reply to a main comment; body: `content` |
| PUT | `/posts/:id/comments/:commentId/replies/:replyId` | Update own reply |
| DELETE | `/posts/:id/comments/:commentId/replies/:replyId` | Delete own reply or as post owner |

Replies are one level deep. Creating a comment or reply generates a notification for the relevant post/comment owner unless the actor is the recipient.

## Notifications

All notification routes require a Bearer access token.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/notifications` | List current user's notifications |
| GET | `/notifications/unread-count` | Get unread count |
| PATCH | `/notifications/:notificationId/seen` | Mark one as seen |
| PATCH | `/notifications/seen-all` | Mark all as seen |
| DELETE | `/notifications/:notificationId` | Delete one |
| DELETE | `/notifications/all` | Delete all |

## Development scripts

- `npm run dev` — run the development server with watch mode.
- `npm run build` — TypeScript type-check/build.
- `npm start` — run the compiled server.
