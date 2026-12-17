require("dotenv").config();

const app=require("./src/app");
const ConnectDB=require("./src/config/db");
require("./src/worker/uploadworker"); 

ConnectDB();
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server Running On Port ${PORT}`);
});
