const {Worker}=require("bullmq");
const fs = require("fs");                   
const path = require("path");               
const os = require("os"); 
const uploadQueue=require("../queue/uploadqueue");
const redis = require("../config/redis");
const uploadToS3 =require("../utils/uploadToS3")
const videoModel = require("../model/videoModel");
const aiService = require("../services/aiService");



const uploadWorker = new Worker("uploadQueue", async (job) => {
    const inputFilePath = path.resolve(job.data.inputFilePath);
    try {
    try {
      await aiService.ingestVideo({
        videoId: job.data.videoId,
        localPath: inputFilePath,
        filename: path.basename(inputFilePath),
      });
    } catch (aiErr) {
      console.warn(`⚠️ VidScope AI ingest skipped for ${job.data.videoId}: ${aiErr.message}`);
    }

    const masterUrl = await uploadToS3(job.data.videoId, job.data.inputFilePath);
    await videoModel.findByIdAndUpdate(job.data.videoId, {
      hlsUrl: masterUrl,
      sourceUrl: masterUrl,
      status: 'ready'
    });
    console.log(`✅ Job done for video ${job.data.videoId}`);
  } catch (err) {
    console.error(`❌ Worker failed for video ${job.data.videoId}:`, err);
    await videoModel.findByIdAndUpdate(job.data.videoId, { status: 'failed' });
    throw err; // re-throw so BullMQ marks the job as failed too
  }
}, { connection: redis });

// Also listen to worker-level events for visibility
uploadWorker.on('failed', (job, err) => {
  console.error(`❌ Job ${job.id} permanently failed:`, err.message);
});

uploadWorker.on('completed', (job) => {
  console.log(`✅ Job ${job.id} completed`);
});

module.exports= uploadWorker
