webhooks are purely backend — the frontend never touches them.
Here's how the flow works:
Frontend                    Backend                 Razorpay
   |                           |                       |
   |── create order ──────────>|                       |
   |<─ orderId ────────────────|                       |
   |                           |                       |
   |── open Razorpay popup ──────────────────────────> |
   |<─ user pays ──────────────────────────────────── |
   |                           |                       |
   |── verifyPayment ─────────>|                       |
   |<─ subscription active ────|                       |
   |                           |                       |
   |                           |<── webhook ───────── | ← backend only
   |                           |   (payment.captured) |
   |                           |── create subscription|
The webhook is just a safety net for cases where the frontend flow breaks:

User pays but browser crashes before verifyPayment is called
User closes the tab after payment
Network error between payment success and your verify API call

In all those cases the user paid real money but your verifyPayment never ran — webhook catches it and activates the subscription anyway.
Your frontend code doesn't change at all. You just add the webhook route on the backend and configure the URL in your Razorpay dashboard under Settings → Webhooks:
https://yourdomain.com/api/subscription/webhook