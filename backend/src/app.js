const express  = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const userRoutes = require("./routes/user.Routes");
const videoRoutes = require("./routes/video.Routes");
const subscriptionRoutes=require("./routes/subscription.routes")


const app = express();

app.set("trust proxy", 1);

const envOrigins = (process.env.FRONTEND_URI || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

const allowedOrigins = Array.from(new Set([
    "https://streaming-platform.satvikshekhar20.workers.dev",
    "http://localhost:5173",
    "http://localhost:5174",
    ...envOrigins,
]));

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

app.use("/api/user",  userRoutes);
app.use("/api/video", videoRoutes);
app.use("/api/subscription",subscriptionRoutes);


module.exports = app;