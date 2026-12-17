const Redis = require("ioredis");

const redisOptions = {
  maxRetriesPerRequest: null, // REQUIRED for BullMQ
  enableReadyCheck: false,
};

const redis = process.env.REDIS_URL
  ? new Redis(process.env.REDIS_URL, redisOptions)
  : new Redis({
      host: process.env.REDIS_HOST || "localhost",
      port: Number(process.env.REDIS_PORT) || 6379,
      ...redisOptions,
    });

redis.on("connect",()=>{
    console.log("redis server running on port6 6379");
})
redis.on("error",(err)=>{
    console.log("error creating reddis server",err);
})

module.exports=redis


