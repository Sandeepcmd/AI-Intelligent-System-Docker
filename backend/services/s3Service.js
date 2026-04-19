const crypto = require('crypto');
const path = require('path');
const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});
const BUCKET_NAME = process.env.AWS_S3_BUCKET;

/**
 * Upload a file buffer to AWS S3
 * @param {Buffer} fileBuffer - File content
 * @param {string} originalName - Original filename
 * @param {string} mimetype - File MIME type
 * @param {string} folder - Subfolder (documents or meetings)
 * @returns {{ key: string, url: string }}
 */
const uploadFile = async (fileBuffer, originalName, mimetype, folder = 'documents') => {
  const ext = path.extname(originalName);
  const uniqueName = `${crypto.randomUUID()}${ext}`;
  const key = `${folder}/${uniqueName}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: fileBuffer,
    ContentType: mimetype,
  });

  await s3.send(command);

  const url = await getSignedDownloadUrl(key);
  return { key, url };
};

/**
 * Get a presigned download URL for a file
 * @param {string} key - File key in S3
 * @returns {string} Presigned URL valid for 1 hour
 */
const getSignedDownloadUrl = async (key) => {
  const command = new GetObjectCommand({ Bucket: BUCKET_NAME, Key: key });
  return await getSignedUrl(s3, command, { expiresIn: 3600 });
};

/**
 * Get file content as a buffer from AWS S3
 * @param {string} key - File key
 * @returns {Buffer}
 */
const getFileBuffer = async (key) => {
  const command = new GetObjectCommand({ Bucket: BUCKET_NAME, Key: key });
  const response = await s3.send(command);
  
  const chunks = [];
  for await (const chunk of response.Body) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
};

/**
 * Delete a file from AWS S3
 * @param {string} key - File key
 */
const deleteFile = async (key) => {
  const command = new DeleteObjectCommand({ Bucket: BUCKET_NAME, Key: key });
  await s3.send(command);
};

module.exports = { uploadFile, getSignedDownloadUrl, getFileBuffer, deleteFile };
