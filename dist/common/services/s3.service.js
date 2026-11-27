"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteFromS3 = exports.getImageUrl = exports.uploadToS3 = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const lib_storage_1 = require("@aws-sdk/lib-storage");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const crypto_1 = require("crypto");
const bucketName = process.env.AWS_BUCKET_NAME;
if (!bucketName) {
    throw new Error("AWS_BUCKET_NAME is missing");
}
const s3 = new client_s3_1.S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
});
const uploadToS3 = async (file) => {
    const extension = file.originalname.split(".").pop();
    const key = `posts/${(0, crypto_1.randomUUID)()}.${extension}`;
    const upload = new lib_storage_1.Upload({
        client: s3,
        params: {
            Bucket: bucketName,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
        },
    });
    await upload.done();
    return {
        key,
    };
};
exports.uploadToS3 = uploadToS3;
const getImageUrl = async (key) => {
    const command = new client_s3_1.GetObjectCommand({
        Bucket: bucketName,
        Key: key,
    });
    return (0, s3_request_presigner_1.getSignedUrl)(s3, command, {
        expiresIn: 3600,
    });
};
exports.getImageUrl = getImageUrl;
const deleteFromS3 = async (key) => {
    const command = new client_s3_1.DeleteObjectCommand({
        Bucket: bucketName,
        Key: key,
    });
    await s3.send(command);
    return true;
};
exports.deleteFromS3 = deleteFromS3;
