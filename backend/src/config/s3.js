
const { S3Client } = require("@aws-sdk/client-s3");

const DEFAULT_SUPABASE_S3_ENDPOINT =
  "https://zrdxyltqcpqxgfzqerzl.storage.supabase.co/storage/v1/s3";

let _client = null;

function getS3Endpoint() {
  return (process.env.SUPABASE_S3_ENDPOINT || DEFAULT_SUPABASE_S3_ENDPOINT).replace(/\/+$/, "");
}

function getBucketName() {
  const bucket = process.env.SUPABASE_STORAGE_BUCKET;
  if (!bucket) {
    throw new Error("SUPABASE_STORAGE_BUCKET is not configured");
  }
  return bucket;
}

/**
 * Builds the public Supabase Storage URL for a video's HLS master playlist.
 */
function getPublicHlsUrl(videoId) {
  const bucket = getBucketName();
  const publicBase = (
    process.env.SUPABASE_PUBLIC_STORAGE_URL ||
    getS3Endpoint().replace(/\/storage\/v1\/s3$/, "/storage/v1/object/public")
  ).replace(/\/+$/, "");

  return `${publicBase}/${bucket}/hls/${videoId}/master.m3u8`;
}

/**
 * Returns a lazily initialized S3Client configured for Supabase Storage.
 */
function getS3() {
  if (!_client) {
    _client = new S3Client({
      forcePathStyle: true,
      region: process.env.SUPABASE_S3_REGION || "us-east-1",
      endpoint: getS3Endpoint(),
      credentials: {
        accessKeyId: process.env.SUPABASE_S3_ACCESS_KEY_ID,
        secretAccessKey: process.env.SUPABASE_S3_SECRET_ACCESS_KEY,
      },
    });
  }
  return _client;
}

getS3.getBucketName = getBucketName;
getS3.getPublicHlsUrl = getPublicHlsUrl;

module.exports = getS3;
