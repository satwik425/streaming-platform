const express  = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const userRoutes = require("./routes/user.Routes");
const videoRoutes = require("./routes/video.Routes");
const subscriptionRoutes=require("./routes/subscription.routes")


const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URI,  // React dev server
    credentials: true 
}));
app.use(express.json());
app.use(cookieParser());

app.use("/api/user",  userRoutes);
app.use("/api/video", videoRoutes);
app.use("/api/subscription",subscriptionRoutes);


module.exports = app;