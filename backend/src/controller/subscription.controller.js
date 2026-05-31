
const razorpay           = require("../config/razorpay");
const crypto             = require("crypto");
const jwt                = require("jsonwebtoken");
const subscriptionModel  = require("../model/subscriptionModel");


const decodeToken = (req, res) => {
  const token = req.cookies.token;
  if (!token) { res.status(401).json({ message: "unauthorised" }); return null; }
  try { return jwt.verify(token, process.env.JWT_SECRET); }
  catch { res.status(401).json({ message: "unauthorised" }); return null; }
};


const subscriptionOrder = async (req, res) => {
  try {
   
    const decoded = decodeToken(req, res);
    if (!decoded) return;

    const SUBSCRIPTION_AMOUNT = 100;

    const order = await razorpay.orders.create({
      amount:  SUBSCRIPTION_AMOUNT ,       
      currency: "INR",
      receipt:  `receipt_${Date.now()}`,
      notes:    { userId: decoded.userId }, 
    });

    return res.status(201).json({
      orderId:  order.id,
      amount:   SUBSCRIPTION_AMOUNT,
      currency: "INR",
      keyId:    process.env.RAZORPAY_KEY_ID, 
      userId:   decoded.userId,               
    });

  } catch (err) {
    return res.status(500).json({ message: "error creating order", error: err.message });
  }
};



const verifyPayment = async (req, res) => {
  try {
    
    const decoded = decodeToken(req, res);
    if (!decoded) return;

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: "missing payment details" });
    }
     const SUBSCRIPTION_AMOUNT = 100;
   
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "payment verification failed" });
    }

   
    const payment = await razorpay.payments.fetch(razorpay_payment_id);
    if (payment.status !== "captured") {
      return res.status(400).json({ message: "payment not captured" });
    }

    if (payment.amount < SUBSCRIPTION_AMOUNT) {
  return res.status(400).json({ message: "incorrect payment amount" });
}

    const existing = await subscriptionModel.findOne({
      userId: decoded.userId,
      status: "active",
      currentPeriodEnd: { $gt: new Date() }
    });
    if (existing) {
      return res.status(200).json({
        message: "already subscribed",
        subscriptionId: existing._id,
      });
    }

    // create subscription valid for 30 days
    const subscription = await subscriptionModel.create({
      userId:            decoded.userId,          
      razorpayOrderId:   razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      status:            "active",
      currentPeriodEnd:  new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });

    return res.status(201).json({
      message:        "payment verified and subscription activated",
      subscriptionId: subscription._id,
      userId:         decoded.userId,   
    });

  } catch (err) {
    return res.status(500).json({ message: "error verifying payment", error: err.message });
  }
};



const getStatus = async (req, res) => {
  try {
    const decoded = decodeToken(req, res);
    if (!decoded) return;

    const subscription = await subscriptionModel
      .findOne({ userId: decoded.userId })
      .sort({ createdAt: -1 });  

    res.json({
      subscription: subscription ? {
        status:           subscription.status,
        currentPeriodEnd: subscription.currentPeriodEnd,
      } : null
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


const webhookHandler = async (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers["x-razorpay-signature"];

  const expectedSignature = crypto
    .createHmac("sha256", webhookSecret)
    .update(req.body)
    .digest("hex");

  if (expectedSignature !== signature) {
    return res.status(400).json({ message: "invalid webhook signature" });
  }

  const event = JSON.parse(req.body);

  if (event.event === "payment.captured") {
    const payment  = event.payload.payment.entity;
    const userId   = payment.notes?.userId;
    if (!userId) return res.status(200).json({ received: true });

    // same logic as verifyPayment
    const existing = await subscriptionModel.findOne({
      razorpayPaymentId: payment.id
    });
    if (!existing) {
      await subscriptionModel.create({
        userId:            userId,
        razorpayOrderId:   payment.order_id,
        razorpayPaymentId: payment.id,
        status:            "active",
        currentPeriodEnd:  new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });
    }
  }

  res.status(200).json({ received: true });
};

module.exports = { subscriptionOrder, verifyPayment, getStatus,webhookHandler };
