const jwt               = require("jsonwebtoken");
const videoModel        = require("../model/videoModel");
const subscriptionModel = require("../model/subscriptionModel");
const uploadQueue       = require("../queue/uploadQueue");
const { DeleteObjectsCommand, ListObjectsV2Command } = require("@aws-sdk/client-s3");
const getS3             = require("../config/s3");
const aiService         = require("../services/aiService");




const decodeToken = (req, res) => {
  const token = req.cookies.token;
  if (!token) {
    res.status(401).json({ message: "unauthorised" });
    return null;
  }
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    res.status(401).json({ message: "unauthorised" });
    return null;
  }
};


const requireAdmin = (decoded, res) => {
  if (decoded.role !== 'admin') {
    res.status(403).json({ message: "access denied, not an admin" });
    return false;
  }
  return true;
};



const uploadVideo = async (req, res) => {
  try {
    const decoded = decodeToken(req, res);
    if (!decoded) return;
    if (!requireAdmin(decoded, res)) return;

    const { title, description,isPaid } = req.body;
    const localPath = req.file.path;

    const video = await videoModel.create({
      title,
      description,
      sourceUrl: localPath,
      isPaid: isPaid,
      status:   'processing',
      hlsUrl:    null,
      duration:  0,
      createdBy:decoded.userId
    });

   
    res.status(202).json({
      videoId: video._id,
      status:  video.status,
    });

   
    await uploadQueue.add('transcode', {
      videoId:       video._id,
      inputFilePath: localPath
    });

  } catch (err) {
    if (!res.headersSent) {
      return res.status(500).json({ message: "error uploading video", error: err.message });
    }
  }
};



const authorizeVideoAccess = async (req, res) => {
  const decoded = decodeToken(req, res);
  if (!decoded) return null;

  const video = await videoModel.findById(req.params.id);
  if (!video) {
    res.status(404).json({ message: "video not found" });
    return null;
  }

  if (video.status !== 'ready') {
    res.status(400).json({ message: "video is still processing" });
    return null;
  }

  const isOwnerAdmin = decoded.role == 'admin' && String(video.createdBy) === String(decoded.userId);
  if (!isOwnerAdmin && video.isPaid) {
    const subscription = await subscriptionModel.findOne({
      userId: decoded.userId,
      status: 'active',
      currentPeriodEnd: { $gt: new Date() }
    });
    if (!subscription) {
      res.status(403).json({ message: "active subscription required" });
      return null;
    }
  }

  return { decoded, video };
};

const handleAiError = (res, err, fallbackMessage) => {
  if (err.status) {
    return res.status(err.status).json({ message: err.message });
  }
  return res.status(503).json({ message: `${fallbackMessage}: AI service unavailable`, error: err.message });
};

const streamVideo = async (req, res) => {
  try {
    const access = await authorizeVideoAccess(req, res);
    if (!access) return;

    const { video } = access;
    const hlsUrl = video.hlsUrl || getS3.getPublicHlsUrl(video._id);

    return res.json({
      status: video.status,
      hlsUrl,
      video: {
        _id: video._id,
        title: video.title,
        description: video.description,
        duration: video.duration,
        uploadedAt: video.uploadedAt,
        isPaid: video.isPaid,
      },
    });

  } catch (err) {
    return res.status(500).json({ message: "error fetching video", error: err.message });
  }
};



const editVideo = async (req, res) => {
  try {
    const decoded = decodeToken(req, res);
    if (!decoded) return;
    if (!requireAdmin(decoded, res)) return;

    const { title, description } = req.body;

    
    const updates = {};
    if (title)       updates.title       = title;
    if (description) updates.description = description;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "no fields to update" });
    }

   const video = await videoModel.findByIdAndUpdate(
  req.params.id,
  updates,
  { returnDocument: "after" }
);


    if (!video) return res.status(404).json({ message: "video not found" });

    res.json({
      message: "video updated successfully",
      video
    });

  } catch (err) {
    return res.status(500).json({ message: "error updating video", error: err.message });
  }
};



const deleteVideo = async (req, res) => {
  try {
    const decoded = decodeToken(req, res);
    if (!decoded) return;
    if (!requireAdmin(decoded, res)) return;

    const video = await videoModel.findByIdAndDelete(req.params.id);
    if (!video) return res.status(404).json({ message: "video not found" });

    const bucket = getS3.getBucketName();
    const s3Client = getS3();
    let continuationToken;

    do {
      const listResponse = await s3Client.send(new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: `hls/${req.params.id}/`,
        ContinuationToken: continuationToken,
      }));

      if (listResponse.Contents && listResponse.Contents.length > 0) {
        const objectsToDelete = listResponse.Contents.map(obj => ({ Key: obj.Key }));

        await s3Client.send(new DeleteObjectsCommand({
          Bucket: bucket,
          Delete: {
            Objects: objectsToDelete,
            Quiet: true,
          }
        }));
      }

      continuationToken = listResponse.IsTruncated ? listResponse.NextContinuationToken : undefined;
    } while (continuationToken);

    aiService.deleteVideo(req.params.id).catch((aiErr) => {
      console.warn(`⚠️ VidScope AI cleanup skipped for ${req.params.id}: ${aiErr.message}`);
    });

   return  res.status(200).json({
     message: "video deleted successfully" 
    });

  } catch (err) {
    return res.status(500).json({ message: "error deleting video", error: err.message });
  }
};



const getAllVideos = async (req, res) => {
  try {
     const decoded = decodeToken(req, res);
    if (!decoded) return;

    if(decoded.role=='admin'){
      const videos = await videoModel
      .find({ createdBy:decoded.userId })
      .sort({ uploadedAt: -1 });  // newest first

       return  res.status(200).json({ videos });
    }

    const videos = await videoModel
      .find({ status: 'ready' })
      .select('title description duration uploadedAt isPaid')
      .sort({ uploadedAt: -1 });  // newest first

       console.log("Found videos count:", videos.length);
   return  res.status(200).json({ videos });

  } catch (err) {
    return res.status(500).json({ message: "error fetching videos", error: err.message });
  }
};


const getAiStatus = async (req, res) => {
  try {
    const access = await authorizeVideoAccess(req, res);
    if (!access) return;

    const status = await aiService.getStatus(access.video._id);
    return res.status(200).json(status);
  } catch (err) {
    return handleAiError(res, err, "error fetching AI status");
  }
};

const indexVideoAi = async (req, res) => {
  try {
    const access = await authorizeVideoAccess(req, res);
    if (!access) return;

    const { video } = access;
    const hlsUrl = video.hlsUrl || getS3.getPublicHlsUrl(video._id);
    const force = Boolean(req.body?.force);

    const data = await aiService.ingestVideo({
      videoId: video._id,
      sourceUrl: hlsUrl,
      filename: `${video.title || video._id}.mp4`,
      force,
    });
    return res.status(202).json(data);
  } catch (err) {
    return handleAiError(res, err, "error starting AI indexing");
  }
};

const chatWithVideoAi = async (req, res) => {
  try {
    const access = await authorizeVideoAccess(req, res);
    if (!access) return;

    const { question, conversation_id } = req.body || {};
    if (!question || !String(question).trim()) {
      return res.status(400).json({ message: "question is required" });
    }

    const data = await aiService.chat(access.video._id, {
      question: String(question).trim(),
      conversationId: conversation_id,
    });
    return res.status(200).json(data);
  } catch (err) {
    return handleAiError(res, err, "error querying AI");
  }
};

const getAiFrame = async (req, res) => {
  try {
    const access = await authorizeVideoAccess(req, res);
    if (!access) return;

    const { frameFile } = req.params;
    if (!/^frame-\d{4}\.jpg$/.test(frameFile)) {
      return res.status(404).json({ message: "frame not found" });
    }

    const buffer = await aiService.fetchFrame(access.video._id, frameFile);
    res.setHeader("Content-Type", "image/jpeg");
    res.setHeader("Cache-Control", "private, max-age=3600");
    return res.status(200).send(buffer);
  } catch (err) {
    return handleAiError(res, err, "error fetching frame");
  }
};


module.exports = {
  uploadVideo,
  streamVideo,
  editVideo,
  deleteVideo,
  getAllVideos,
  getAiStatus,
  indexVideoAi,
  chatWithVideoAi,
  getAiFrame,
};