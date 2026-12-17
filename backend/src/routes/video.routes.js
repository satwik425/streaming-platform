// routes/videoRoutes.js
const express = require("express");
const multer = require("multer");
const fs  = require("fs");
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

fs.mkdirSync('/tmp/uploads', { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, '/tmp/uploads/'),
    filename:    (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
  })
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