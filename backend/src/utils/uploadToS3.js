const fs =require("fs");
const fsp =require("fs/promises");
const path = require("path");       // Helps you work with file and directory paths in a safe, cross‑platform way.
const os   = require("os");         //Gives you information about the operating system.
const transcodeToHLS =require("./ffmpeg");
const  getS3=require("../config/s3");
const { PutObjectCommand } =require("@aws-sdk/client-s3");
const { createReadStream } = require("fs");


async function uploadToS3(videoId,inputFilePath){

    const outputDir = path.join(os.tmpdir(), 'hls', videoId);   //os.tmpdir() → Returns the system’s temporary folder (e.g. /tmp on Linux/macOS, C:\Users\<User>\AppData\Local\Temp on Windows).

    await fsp.mkdir(outputDir,{ recursive: true });

     const resolutions = [
    { width: -1, height: 360,  label: '360p'  },
    { width: -1, height: 720,  label: '720p'  },
    { width: -1, height: 1080, label: '1080p' },
  ];

   for (const res of resolutions) {
    await transcodeToHLS(inputFilePath, outputDir, res);
  }

   const masterPlaylist = [
    '#EXTM3U',
    '#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360',
    '360p.m3u8',
    '#EXT-X-STREAM-INF:BANDWIDTH=2800000,RESOLUTION=1280x720',
    '720p.m3u8',
    '#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080',
    '1080p.m3u8',
  ].join('\n');

  await fsp.writeFile(`${outputDir}/master.m3u8`, masterPlaylist);

  const files = await fsp.readdir(outputDir);

  for(const file of files){
    const fullPath=`${outputDir}/${file}`;
    const s3Key =`hls/${videoId}/${file}`;
    const isPlaylist = file.endsWith('.m3u8');

    try {
      // ✅ Read entire file into buffer — no stream issues
      const fileBuffer = await fsp.readFile(fullPath);

      console.log(`Uploading ${file} (${fileBuffer.length} bytes) to S3 key: ${s3Key}`);

      

      await  getS3().send(new PutObjectCommand({
        Bucket:         process.env.AWS_BUCKET_NAME,
        Key:            s3Key,
        Body:           fileBuffer,
        ContentType:    isPlaylist ? 'application/x-mpegURL' : 'video/MP2T',
        ContentLength:  fileBuffer.length, // ✅ explicitly set content length
      }));

      console.log(`✅ Uploaded ${file} successfully`);
    } catch (err) {
      console.error(`❌ Failed to upload ${file}:`, err);
      throw err;
    }
  }

   const masterUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/hls/${videoId}/master.m3u8`;

  await fsp.unlink(inputFilePath);
  await fsp.rm(outputDir, { recursive: true, force: true });

  return masterUrl;
}

module.exports = uploadToS3;
  



