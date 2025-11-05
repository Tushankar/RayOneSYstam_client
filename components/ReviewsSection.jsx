import React, { useState } from "react";
import { Star, Check } from "lucide-react";
import { API_BASE_URL } from "../src/config/firebase.js";

function ReviewsSection() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [showDetailedReviews, setShowDetailedReviews] = useState(false);
  const [showConsent, setShowConsent] = useState(false);
  const [consentLoading, setConsentLoading] = useState(false);

  const handleViewReviews = () => {
    setShowDetailedReviews(true);
  };

  const handleJoinMovement = async () => {
    // Show pre-consent modal to confirm automation opt-in
    setShowConsent(true);
  };

  const confirmConsentAndJoin = async (consentGiven) => {
    try {
      setConsentLoading(true);
      setMessage(null);

      const subscriberEmail = sessionStorage.getItem("subscriber_email");
      const subscriberName = sessionStorage.getItem("subscriber_name") || "";

      if (!subscriberEmail) {
        setMessage({
          type: "error",
          text: "Please get the manual first to join the movement.",
        });
        setShowConsent(false);
        return;
      }

      // If user declined consent, just proceed to booking flow without starting automation
      if (!consentGiven) {
        setMessage({
          type: "success",
          text: "Understood. Redirecting to book your consultation...",
        });
        setShowConsent(false);
        setTimeout(() => {
          const bookingElement = document.getElementById("book-consultation");
          if (bookingElement)
            bookingElement.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
        }, 800);
        return;
      }

      // User confirmed consent: start automation and set opt-in on server
      const automationRes = await fetch(
        `${API_BASE_URL}/subscribe/start-automation`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: subscriberEmail,
            name: subscriberName,
            setOptIn: true,
          }),
        }
      );

      if (!automationRes.ok) {
        const data = await automationRes.json().catch(() => ({}));
        console.warn("Email automation failed to start", data.error || "");
        setMessage({
          type: "error",
          text: "Could not start automation. Please try again later.",
        });
        setShowConsent(false);
        return;
      }

      setMessage({
        type: "success",
        text: "Welcome to the movement! Redirecting to book your consultation...",
      });
      setShowConsent(false);

      setTimeout(() => {
        const bookingElement = document.getElementById("book-consultation");
        if (bookingElement)
          bookingElement.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 1200);
    } catch (err) {
      console.error("Join movement (consent) error:", err);
      setMessage({
        type: "error",
        text: err.message || "Something went wrong. Please try again.",
      });
    } finally {
      setConsentLoading(false);
    }
  };

  // Simple initial view
  if (!showDetailedReviews) {
    return (
      <section
        id="reviews-section"
        className="py-12 sm:py-16 lg:py-20 text-white"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-12 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            See Why Others Trust Us
          </h2>
          <p className="text-gray-300 text-lg mb-8 max-w-3xl mx-auto">
            Before moving forward, take a moment to hear directly from those who
            have already partnered with Ray's Healthy Living. With over 100
            verified Google reviews and social shares, their experiences speak
            louder than promises.
          </p>

          {/* Star Rating */}
          <div className="flex justify-center items-center gap-2 mb-4">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className="w-8 h-8 fill-yellow-400 text-yellow-400"
              />
            ))}
          </div>
          <p className="text-xl font-semibold text-white mb-8">100+ Reviews</p>

          <button
            onClick={() =>
              window.dispatchEvent(new CustomEvent("openManualModalForReviews"))
            }
            className="px-8 py-4 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-lg transition-colors text-lg"
          >
            View All Reviews
          </button>
        </div>
      </section>
    );
  }

  // Detailed reviews view with 3 sections
  return (
    <section
      id="reviews-section"
      className="py-12 sm:py-16 lg:py-20 text-white"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12">
        {/* Section 1: Professional & Trust-Building */}
        <div className="text-center mb-12 sm:mb-16 p-8 bg-gray-900/30 rounded-lg border border-gray-800">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            See Why Others Trust Us
          </h2>
          <p className="text-gray-300 text-lg mb-8 max-w-4xl mx-auto">
            Before moving forward, take a moment to hear directly from those who
            have already partnered with Ray's Healthy Living. With over 100
            verified Google reviews and social shares, their experiences speak
            louder than promises.
          </p>
          <div className="flex justify-center items-center gap-2 mb-4">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className="w-6 h-6 fill-yellow-400 text-yellow-400"
              />
            ))}
            <span className="text-xl font-bold ml-2">4.9</span>
          </div>
          <p className="text-gray-300 mb-6">
            Based on 127+ verified Google reviews
          </p>
          <button
            onClick={() =>
              window.dispatchEvent(new CustomEvent("openManualModalForReviews"))
            }
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
          >
            View All Reviews
          </button>
        </div>

        {/* Section 2: Energetic & Exciting */}
        <div className="text-center mb-12 sm:mb-16 p-8 bg-gradient-to-r from-orange-500/10 to-red-500/10 rounded-lg border border-orange-500/30">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Look What Everyone's Talking About!
          </h2>
          <p className="text-gray-300 text-lg mb-8 max-w-4xl mx-auto">
            You've seen the opportunity — now see the proof! Over 100 real
            reviews from customers and partners show the results of joining the
            Ray's Healthy Living movement. Get inspired by their stories and
            imagine what's possible for you.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
            <div className="text-center p-4 bg-gray-900/50 rounded-lg border border-gray-800">
              <div className="text-2xl font-bold text-orange-500 mb-2">
                127+
              </div>
              <div className="text-sm text-gray-300">Verified Reviews</div>
            </div>
            <div className="text-center p-4 bg-gray-900/50 rounded-lg border border-gray-800">
              <div className="text-2xl font-bold text-orange-500 mb-2">
                250+
              </div>
              <div className="text-sm text-gray-300">Successful Partners</div>
            </div>
            <div className="text-center p-4 bg-gray-900/50 rounded-lg border border-gray-800">
              <div className="text-2xl font-bold text-orange-500 mb-2">
                $2.3M+
              </div>
              <div className="text-sm text-gray-300">Generated Revenue</div>
            </div>
          </div>
          <button
            onClick={() =>
              window.dispatchEvent(new CustomEvent("openManualModalForReviews"))
            }
            className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors"
          >
            See All Reviews
          </button>
        </div>

        {/* Section 3: Community-Focused & Relatable */}
        <div className="text-center mb-12 sm:mb-16 p-8 bg-green-500/10 rounded-lg border border-green-500/30">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Join a Community That's Already Winning
          </h2>
          <p className="text-gray-300 text-lg mb-8 max-w-4xl mx-auto">
            You're not just exploring an idea — you're stepping into a community
            that's growing together. People just like you have shared over 100
            reviews about their success and experience with Ray's Healthy
            Living. Their stories are waiting for you.
          </p>

          {/* Sample Review Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {[
              {
                name: "Sarah Johnson",
                text: "Ray's system helped me open my vitamin store in just 3 months. The support is incredible!",
                location: "Phoenix, AZ",
              },
              {
                name: "Mike Chen",
                text: "From zero experience to a thriving business. The manual and mentorship made all the difference.",
                location: "Seattle, WA",
              },
              {
                name: "Lisa Rodriguez",
                text: "Best investment I've made. My store is profitable and growing every month.",
                location: "Austin, TX",
              },
            ].map((review, index) => (
              <div
                key={index}
                className="bg-gray-900/50 border border-gray-800 rounded-lg p-6 text-left"
              >
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
                <p className="text-gray-300 text-sm mb-3">"{review.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {review.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold text-white text-sm">
                      {review.name}
                    </div>
                    <div className="text-xs text-gray-400">
                      {review.location}
                    </div>
                  </div>
                  <div className="ml-auto flex items-center gap-1 text-xs text-green-400">
                    <Check className="w-3 h-3" />
                    Verified
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() =>
              window.dispatchEvent(new CustomEvent("openManualModalForReviews"))
            }
            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
          >
            View All Reviews
          </button>
        </div>

        {/* Join the Movement CTA */}
        <div className="max-w-md mx-auto text-center">
          <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-lg p-8">
            <h3 className="text-2xl font-bold text-white mb-4">
              Join the Movement – Build With Us
            </h3>
            <p className="text-gray-300 text-base mb-6">
              Ready to start the full email automation and book your
              consultation call?
            </p>

            <button
              onClick={handleJoinMovement}
              disabled={loading}
              className="w-full px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-lg transition-colors disabled:opacity-50 text-lg"
            >
              {loading ? "Joining..." : "Join the Movement"}
            </button>

            {message && (
              <p
                className={`mt-4 text-sm ${
                  message.type === "error" ? "text-red-400" : "text-green-400"
                }`}
              >
                {message.text}
              </p>
            )}
          </div>
        </div>
        {/* Pre-consent modal */}
        {showConsent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => setShowConsent(false)}
            ></div>
            <div className="relative bg-white text-black rounded-lg p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-bold mb-2">
                Join the Movement — Consent
              </h3>
              <p className="mb-4 text-sm text-gray-700">
                By joining, you agree to receive our full email automation
                sequence with helpful guides and invites. You can unsubscribe at
                any time.
              </p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => confirmConsentAndJoin(true)}
                  disabled={consentLoading}
                  className="px-4 py-2 bg-orange-500 text-white rounded"
                >
                  {consentLoading ? "Processing..." : "Yes, join"}
                </button>
                <button
                  onClick={() => confirmConsentAndJoin(false)}
                  disabled={consentLoading}
                  className="px-4 py-2 border rounded"
                >
                  No, thanks
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default ReviewsSection;
