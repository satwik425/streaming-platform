// src/pages/Subscribe.jsx
import useSubscription from "../hooks/useSubscription";
import './css/subscribe.css'

const Subscribe = () => {
  // Bug 1 fixed — removed cancel (Razorpay is one-time, not recurring)
  const { isSubscribed, subscription, subscribe, loading, error } = useSubscription();

  const perks = [
    "Unlimited access to all premium videos",
    "Adaptive bitrate streaming up to 1080p",
    "New content added every week",
    "30 days access per subscription",
  ];

  return (
    <div className="sub-page">
      
      <div className="sub-header">
        <p className="sub-header__eyebrow">Membership</p>
        <h1 className="sub-header__title">
          {isSubscribed
            ? <>You&apos;re all <em>set</em></>
            : <>Unlock <em>everything</em></>
          }
        </h1>
        <p className="sub-header__sub">
          {isSubscribed
            ? "Your premium access is active"
            : "One subscription, all premium content"
          }
        </p>
      </div>

      {error && <div className="sub-error">⚠ {error}</div>}

      {isSubscribed ? (
        <div className="sub-active">
          <div className="sub-active__badge">
            <div className="sub-active__dot" />
            Active subscription
          </div>

          <h2 className="sub-active__heading">Premium member</h2>

          <p className="sub-active__expiry">
            Access until{" "}
            <strong>
              {new Date(subscription.currentPeriodEnd).toLocaleDateString("en-IN", {
                month: "long",
                day:   "numeric",
                year:  "numeric"
              })}
            </strong>
          </p>

          <div className="sub-active__divider" />

          <div className="sub-active__perks">
            {perks.map(perk => (
              <div key={perk} className="sub-active__perk">
                <div className="sub-active__perk-check">✓</div>
                {perk}
              </div>
            ))}
          </div>

          {/* Bug 1 fixed — no cancel button
              Razorpay is one-time payment, not recurring
              subscription simply expires after 30 days */}
          <p className="sub-active__note">
            Your subscription expires automatically after 30 days.
          </p>
        </div>

      ) : (
        <div className="sub-upsell">
          <div className="sub-upsell__card">

            <div className="sub-upsell__top">
              <p className="sub-upsell__tag">✦ Premium plan</p>
              <div className="sub-upsell__price-row">
                {/* Bug 2 fixed — ₹ not $ */}
                <span className="sub-upsell__currency">₹</span>
                {/* Bug 3 fixed — 499 not 9 */}
                <span className="sub-upsell__amount">1</span>
                <span className="sub-upsell__period">/ month</span>
              </div>
              <p className="sub-upsell__tagline">
                Everything you need to watch without limits
              </p>
            </div>

            <div className="sub-upsell__perks">
              {perks.map(perk => (
                <div key={perk} className="sub-upsell__perk">
                  <div className="sub-upsell__perk-dot" />
                  {perk}
                </div>
              ))}
            </div>

            <div className="sub-upsell__footer">
              <button
                className="sub-upsell__cta"
                onClick={subscribe}
                disabled={loading}
              >
                {loading
                  // Bug 4 fixed — "Opening…" not "Redirecting…"
                  ? <><span className="sub-upsell__spinner" /> Opening payment…</>
                  : "Get premium access →"
                }
              </button>
              {/* Bug 2 fixed — Razorpay not generic "Secure checkout" */}
              <p className="sub-upsell__note">
                Secured by Razorpay · 30 days access
              </p>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default Subscribe;