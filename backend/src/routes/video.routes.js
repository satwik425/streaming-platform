// routes/videoRoutes.js
const express = require("express");
const multer = require("multer");
const fs  = require("fs");
const os  = require("os");
const path = require("path");
const {
  uploadVideo,
  streamVideo,
  editVideo,
  deleteVideo,
  getAllVideos,
  getAiStatus,
  indexVideoAi,
  chatWithVideoAi,
  getAiFrame,
} = require("../controller/video.Controller");

const uploadDir = path.join(os.tmpdir(), "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const maxUploadMb = Number(process.env.MAX_UPLOAD_MB) || 500;

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename:    (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
  }),
  limits: { fileSize: maxUploadMb * 1024 * 1024 },
});

const router = express.Router();



router.post("/upload", upload.single("video"), uploadVideo); 
router.get("/stream/:id",streamVideo);                         
router.put("/edit/:id", editVideo);                           
router.delete("/delete/:id", deleteVideo);                         
router.get("/", getAllVideos);                         

router.get("/:id/ai/status", getAiStatus);
router.post("/:id/ai/index", indexVideoAi);
router.post("/:id/ai/chat", chatWithVideoAi);
router.get("/:id/ai/frames/:frameFile", getAiFrame);


module.exports = router;