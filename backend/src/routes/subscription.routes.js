const express =require("express");
const { subscriptionOrder, verifyPayment, getStatus,webhookHandler }= require("../controller/subscription.controller");

const router= express.Router();


router.post("/webhook", express.raw({ type: "application/json" }), webhookHandler);
router.post("/paymentOrder",subscriptionOrder);
router.post("/verifyOrder",verifyPayment);
router.get("/status",         getStatus);


module.exports=router