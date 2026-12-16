# AWS S3 setup for Social App

## 1. Create an S3 bucket
- Create a bucket in the AWS region you plan to use.
- Keep Block Public Access enabled. The API serves images through presigned URLs, so public bucket access is not required.
- Note the exact bucket name and region.

## 2. Create application credentials
Create an IAM user or role for the backend. Grant only the object permissions needed by this service on the target bucket's `posts/*` prefix:
- `s3:PutObject`
- `s3:GetObject`
- `s3:DeleteObject`

Prefer temporary role credentials when deploying on AWS. For local development, use dedicated IAM credentials and do not use root-account access keys.

## 3. Configure the backend
Add the following to the local `.env` file:

```env
AWS_REGION=your-aws-region
AWS_BUCKET_NAME=your-s3-bucket-name
AWS_ACCESS_KEY_ID=your-iam-access-key-id
AWS_SECRET_ACCESS_KEY=your-iam-secret-access-key
```

Do not commit `.env` or paste credentials into source files, README files, issues, or pull requests. The repository ignores `.env`.

## 4. Upload images
Create a post with multipart form-data:
- Field `content`: optional post text
- Field `images`: attach up to 5 JPG, PNG, or WEBP images
- Maximum image size: 5 MB per file

The backend uploads images to the `posts/` prefix and stores their S3 keys in MongoDB. When posts are read, the API creates presigned image URLs that expire after one hour. Replacing or deleting a post's images triggers S3 object deletion.

## 5. Verify
1. Start MongoDB and configure all required application environment variables.
2. Run `npm install` and `npm run build`.
3. Start the API with `npm run dev`.
4. Send an authenticated create-post request with an image in the `images` field.
5. Confirm the post document stores an image key and the object appears under `posts/` in the S3 bucket.
6. Read the post and confirm the response contains a presigned image URL.
7. Delete the post and confirm its S3 object is removed.

A successful GitHub merge does not configure AWS resources or credentials automatically. The bucket and IAM permissions must be configured in the AWS account used by the application.
