const express =require("express");
const {registerController,loginController,meController,logoutController} = require("../controller/user.controller");

const router= express.Router();



router.post("/register",registerController);
router.post("/login",loginController);
router.get("/me", meController);
router.post("/logout", logoutController);

module.exports=router