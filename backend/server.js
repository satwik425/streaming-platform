require("dotenv").config();

const app=require("./src/app");
const ConnectDB=require("./src/config/db");
require("./src/worker/uploadworker"); 

ConnectDB();
app.listen(3000,()=>{
    console.log("Server Running On Port 3000")
});
