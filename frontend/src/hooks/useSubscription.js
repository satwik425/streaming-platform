// src/hooks/useSubscription.js
import { useState, useEffect } from "react";
import { videoApi } from "../api/videoApi";
import { useAuthContext } from "../context/AuthContext";

const PLAN_AMOUNT = 100; // ₹1 in paise — change to your price

const useSubscription = () => {
  const { user } = useAuthContext();
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState(null);

  useEffect(() => {
    if (!user) { setSubscription(null); return; }
    fetchStatus();
  }, [user?.userId]);

  const fetchStatus = async () => {
    setLoading(true); setError(null);
    try {
      const { data } = await videoApi.getSubscriptionStatus();
      setSubscription(data.subscription);
    } catch (err) {
      setError(err.response?.data?.message || "could not fetch status");
    } finally { setLoading(false); }
  };

  const subscribe = async () => {
    if (!user) return;
    setLoading(true); setError(null);

    try {
      // step 1 — create order on backend, get orderId + keyId
      const { data: order } = await videoApi.createPaymentOrder(PLAN_AMOUNT);

      // step 2 — open Razorpay popup
      // window.Razorpay is available because of the script tag in index.html
      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key:         order.keyId,
          amount:      order.amount,
          currency:    "INR",
          order_id:    order.orderId,
          name:        "StreamApp",
          description: "Monthly subscription",

          // step 3 — called by Razorpay popup after successful payment
          // contains the 3 values backend needs to verify
          handler: async (response) => {
            try {
              await videoApi.verifyPayment({
                razorpay_order_id:   response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature:  response.razorpay_signature,
              });
              // step 4 — payment verified, refresh subscription state
              await fetchStatus();
              resolve();
            } catch (err) {
              reject(err);
            }
          },

          // user closed the popup without paying
          modal: {
            ondismiss: () => reject(new Error("Payment cancelled"))
          },

          prefill: {
            name:  user.name,
            email: user.email,
          },

          theme: { color: "#2563eb" },
        });

        rzp.open();
      });

    } catch (err) {
      // "Payment cancelled" from ondismiss — not really an error worth showing
      if (err.message !== "Payment cancelled") {
        setError(err.response?.data?.message || err.message || "payment failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    subscription,
    loading,
    error,
    subscribe,                                           // opens Razorpay popup
    refetch: fetchStatus,
    isSubscribed: subscription?.status === "active"
      && new Date(subscription?.currentPeriodEnd) > new Date(),
  };
};

export default useSubscription;