const mongoose=require("mongoose");

const videoSchema = new mongoose.Schema({
 title:{type:String ,required:true},
 description:{type:String ,required:true},
 sourceUrl:{type:String ,required:true},
 duration:{type:Number,default: 0},
 isPaid: { type: Boolean, default: false },
  hlsUrl: { type: String },                                   //master.m3u8 file
  status: { type: String, enum: ['processing', 'ready', 'failed'],default: 'processing'},            // 'processing' | 'ready' | 'failed'
  uploadedAt: { type: Date, default: Date.now },
  createdBy:{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
});


const videoModel = mongoose.model("Video",videoSchema);

module.exports=videoModel