const express  = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const userRoutes = require("./routes/user.Routes");
const videoRoutes = require("./routes/video.Routes");
const subscriptionRoutes=require("./routes/subscription.routes")


const app = express();

const allowedOrigins = (process.env.FRONTEND_URI || "http://localhost:5173")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

app.use(cors({
    origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

app.use("/api/user",  userRoutes);
app.use("/api/video", videoRoutes);
app.use("/api/subscription",subscriptionRoutes);


module.exports = app;