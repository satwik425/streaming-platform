const mongoose =require("mongoose");

function ConnectDB (){
mongoose.connect(process.env.MONGO_URI);
console.log("Connected To Database");
}
module.exports=ConnectDB