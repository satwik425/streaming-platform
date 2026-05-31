const jwt               = require("jsonwebtoken");
const videoModel        = require("../model/videoModel");
const subscriptionModel = require("../model/subscriptionModel");
const uploadQueue       = require("../queue/uploadQueue");
const { getSignedCookies } = require("@aws-sdk/cloudfront-signer");
const { DeleteObjectsCommand } = require("@aws-sdk/client-s3");
const { ListObjectsV2Command } = require("@aws-sdk/client-s3");
const s3 = require("../config/s3");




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



const streamVideo = async (req, res) => {
  try {
    const decoded = decodeToken(req, res);
    if (!decoded) return;

     const video = await videoModel.findById(req.params.id);
    if (!video) return res.status(404).json({ message: "video not found" });

if (video.status !== 'ready') {
      return res.status(400).json({ message: "video is still processing" });
    }

    if(decoded.role=='admin' &&  String(video.createdBy) === String(decoded.userId)){
      return  res.json({
      status: video.status,
      hlsUrl: `https://d2nn6gv835j5r7.cloudfront.net/hls/${video._id}/master.m3u8`
    });
    }

      if (!video.isPaid) {
      return res.json({
        status: video.status,
        hlsUrl: `https://d2nn6gv835j5r7.cloudfront.net/hls/${video._id}/master.m3u8`
      });
    }
    // Bug 2 fixed — check the return value of findOne
    const subscription = await subscriptionModel.findOne({
      userId: decoded.userId,
      status: 'active',
      currentPeriodEnd: { $gt: new Date() }
    });
    if (!subscription) {
      return res.status(403).json({ message: "active subscription required" });
    }

   

    const cookies = getSignedCookies(
      `https://d2nn6gv835j5r7.cloudfront.net/hls/${video._id}/*`,
      {
        keypairId:      process.env.CLOUDFRONT_KEY_PAIR_ID,
        privateKeyPath: '../private_key.pem',
        expireTime:     Date.now() + 60 * 60 * 1000
      }
    );

    res.cookie("CloudFront-Policy",     cookies['CloudFront-Policy'],     { httpOnly: true, secure: true });
    res.cookie("CloudFront-Signature",  cookies['CloudFront-Signature'],  { httpOnly: true, secure: true });
    res.cookie("CloudFront-Key-Pair-Id",cookies['CloudFront-Key-Pair-Id'],{ httpOnly: true, secure: true });

    // Bug 3 fixed — added https://
    res.json({
      status: video.status,
      hlsUrl: `https://d2nn6gv835j5r7.cloudfront.net/hls/${video._id}/master.m3u8`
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

    const listResponse = await s3.send(new ListObjectsV2Command({
      Bucket: process.env.AWS_BUCKET_NAME,
      Prefix: `hls/${req.params.id}/`,  
    }));

    if (listResponse.Contents && listResponse.Contents.length > 0) {
      const objectsToDelete = listResponse.Contents.map(obj => ({ Key: obj.Key }));
      

      await s3.send(new DeleteObjectsCommand({
        Bucket:  process.env.AWS_BUCKET_NAME,
        Delete: {
          Objects: objectsToDelete,
          Quiet:   true,  
        }
      }));
    }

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


module.exports = {uploadVideo,streamVideo,editVideo,deleteVideo,getAllVideos};