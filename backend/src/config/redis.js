const Redis= require("ioredis")

const redis =new Redis({
    host:'localhost',
    port:6379,
    maxRetriesPerRequest: null,   // REQUIRED for BullMQ
    enableReadyCheck: false
});

redis.on("connect",()=>{
    console.log("redis server running on port6 6379");
})
redis.on("error",(err)=>{
    console.log("error creating reddis server",err);
})

module.exports=redis


