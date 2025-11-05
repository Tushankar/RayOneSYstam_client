import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import { API_BASE_URL } from "../src/config/firebase.js";

export default function ContactUs() {
  const navigate = useNavigate();
  // Provide scrollOrNavigate to Navbar so clicks can either scroll to an element
  // on the current page (if present) or navigate to a fallback route.
  const scrollOrNavigate = (id, fallback) => {
    try {
      // If the navbar logo/text calls scrollOrNavigate with the 'hero' id,
      // treat that as an explicit request to go to the site root so the
      // logo always redirects home (this covers desktop and mobile)
      if (id === "hero") {
        navigate("/");
        return;
      }

      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (fallback) {
        navigate(fallback);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (e) {
      // If anything goes wrong, fallback to navigation
      if (fallback) navigate(fallback);
      else navigate("/");
    }
  };
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitMessage, setSubmitMessage] = useState(null);
  const [csrfToken, setCsrfToken] = useState(null);

  // Get CSRF token on component mount
  useEffect(() => {
    const fetchCsrfToken = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/csrf-token`, {
          credentials: "same-origin",
        });
        const data = await response.json();
        setCsrfToken(data.token);
      } catch (error) {
        console.warn("CSRF token fetch failed:", error);
      }
    };
    fetchCsrfToken();
  }, []);

  // Ensure the page is scrolled to top when this route mounts. This makes
  // navigating to /contact always show the top of the form instead of
  // preserving scroll position from the previous page.
  useEffect(() => {
    try {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      // ignore
    }
  }, []);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      setSubmitMessage({
        type: "error",
        text: "Please fill in all required fields.",
      });
      return;
    }

    try {
      setLoading(true);
      setSubmitMessage(null);

      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
          ...(csrfToken && { "X-CSRF-Token": csrfToken }),
        },
        credentials: "same-origin",
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send message");

      setSubmitMessage({
        type: "success",
        text: "Message sent successfully! We'll get back to you soon.",
      });
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) {
      setSubmitMessage({ type: "error", text: err.message || "Network error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar scrollOrNavigate={scrollOrNavigate} />
      <div
        className="min-h-screen text-white relative pt-20"
        style={{ backgroundColor: "#111111" }}
      >
        {/* Background Grid Pattern with Center Glow - matching landing page */}
        <div className="absolute inset-0">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern
                id="grid"
                width="60"
                height="60"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 60 0 L 0 0 0 60"
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="1"
                />
              </pattern>
              <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.15)" />
                <stop offset="30%" stopColor="rgba(255,255,255,0.08)" />
                <stop offset="70%" stopColor="rgba(255,255,255,0.03)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </radialGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
            <rect width="100%" height="100%" fill="url(#centerGlow)" />
          </svg>
        </div>

        {/* Content */}
        <div className="relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-12 sm:py-16">
            {/* Header */}
            <div className="text-center mb-16">
              <div className="flex items-center justify-center mb-8">
                <div
                  className="flex items-center space-x-0 cursor-pointer"
                  onClick={() => navigate("/")}
                  role="button"
                  aria-label="Brand"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden flex items-center justify-center">
                    <img
                      src="/logoPng.png"
                      alt="rayOne logo"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex flex-col leading-tight select-none -ml-2">
                    <span className="text-4xl sm:text-5xl font-bold text-white">
                      ayOne
                    </span>
                    <span className="text-lg text-orange-400 font-bold -mt-1">
                      System
                    </span>
                  </div>
                </div>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
                Get in <span className="text-orange-400">Touch</span>
              </h1>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
                Ready to transform your business with our proven vitamin store
                system? Let's discuss how we can help you succeed.
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-16 items-start">
              {/* Contact Form */}
              <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/40 border border-gray-600/40 rounded-3xl p-8 sm:p-10 shadow-2xl">
                <div className="flex items-center mb-8">
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                    <svg
                      className="w-8 h-8 text-white"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-white mb-1">
                      Send us a message
                    </h2>
                    <p className="text-orange-200">
                      We'll respond within 24 hours
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="group/input">
                      <label className="block text-sm font-semibold text-gray-300 mb-3 group-focus-within/input:text-orange-400 transition-colors">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => handleChange("name", e.target.value)}
                        className="w-full px-6 py-4 rounded-xl bg-gray-900/80 text-white border border-gray-700/50 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 focus:outline-none transition-all duration-300 placeholder-gray-500 hover:border-gray-600"
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                    <div className="group/input">
                      <label className="block text-sm font-semibold text-gray-300 mb-3 group-focus-within/input:text-orange-400 transition-colors">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                        className="w-full px-6 py-4 rounded-xl bg-gray-900/80 text-white border border-gray-700/50 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 focus:outline-none transition-all duration-300 placeholder-gray-500 hover:border-gray-600"
                        placeholder="your@email.com"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="group/input">
                      <label className="block text-sm font-semibold text-gray-300 mb-3 group-focus-within/input:text-orange-400 transition-colors">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => handleChange("phone", e.target.value)}
                        className="w-full px-6 py-4 rounded-xl bg-gray-900/80 text-white border border-gray-700/50 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 focus:outline-none transition-all duration-300 placeholder-gray-500 hover:border-gray-600"
                        placeholder="(555) 123-4567"
                      />
                    </div>
                    <div className="group/input">
                      <label className="block text-sm font-semibold text-gray-300 mb-3 group-focus-within/input:text-orange-400 transition-colors">
                        Subject
                      </label>
                      <select
                        value={form.subject}
                        onChange={(e) =>
                          handleChange("subject", e.target.value)
                        }
                        className="w-full px-6 py-4 rounded-xl bg-gray-900/80 text-white border border-gray-700/50 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 focus:outline-none transition-all duration-300 hover:border-gray-600"
                      >
                        <option value="">Select a topic</option>
                        <option value="Store Setup">Store Setup Inquiry</option>
                        <option value="Consultation">Book Consultation</option>
                        <option value="Partnership">
                          Partnership Opportunity
                        </option>
                        <option value="Support">Technical Support</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="group/input">
                    <label className="block text-sm font-semibold text-gray-300 mb-3 group-focus-within/input:text-orange-400 transition-colors">
                      Message *
                    </label>
                    <textarea
                      value={form.message}
                      onChange={(e) => handleChange("message", e.target.value)}
                      rows={6}
                      className="w-full px-6 py-4 rounded-xl bg-gray-900/80 text-white border border-gray-700/50 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 focus:outline-none transition-all duration-300 placeholder-gray-500 hover:border-gray-600 resize-none"
                      placeholder="Tell us about your goals, timeline, and how we can help you succeed..."
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white px-8 py-4 rounded-xl font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="flex items-center justify-center">
                      {loading ? (
                        <>
                          <svg
                            className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          Sending Message...
                        </>
                      ) : (
                        <>
                          Send Message
                          <svg
                            className="w-5 h-5 ml-2"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                          </svg>
                        </>
                      )}
                    </span>
                  </button>

                  {submitMessage && (
                    <div
                      className={`p-4 rounded-xl border ${
                        submitMessage.type === "error"
                          ? "bg-red-900/20 border-red-500/30 text-red-300"
                          : "bg-green-900/20 border-green-500/30 text-green-300"
                      } flex items-center`}
                    >
                      <div
                        className={`w-5 h-5 mr-3 flex-shrink-0 ${
                          submitMessage.type === "error"
                            ? "text-red-400"
                            : "text-green-400"
                        }`}
                      >
                        {submitMessage.type === "error" ? (
                          <svg fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                          </svg>
                        ) : (
                          <svg fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                          </svg>
                        )}
                      </div>
                      <span className="font-medium">{submitMessage.text}</span>
                    </div>
                  )}
                </form>
              </div>

              {/* Contact Information */}
              <div className="space-y-8">
                {/* Get in Touch Card */}
                <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/40 border border-gray-600/40 rounded-3xl p-8 shadow-2xl">
                  <div className="flex items-center mb-6">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                      <svg
                        className="w-7 h-7 text-white"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-white">
                      Contact Information
                    </h3>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-start">
                      <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center mr-4">
                        <svg
                          className="w-6 h-6 text-orange-400"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-white font-semibold text-lg mb-1">
                          Email
                        </p>
                        <a
                          href="mailto:contact@rayone.com"
                          className="text-gray-300"
                        >
                          contact@rayone.com
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center mr-4">
                        <svg
                          className="w-6 h-6 text-green-400"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-white font-semibold text-lg mb-1">
                          Phone
                        </p>
                        <a href="tel:+15551234567" className="text-gray-300">
                          +1 (555) 123-4567
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mr-4">
                        <svg
                          className="w-6 h-6 text-purple-400"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-white font-semibold text-lg mb-1">
                          Address
                        </p>
                        <p className="text-gray-300 leading-relaxed">
                          123 Business Avenue
                          <br />
                          Suite 100
                          <br />
                          City, State 12345
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions Card */}
                <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/40 border border-gray-600/40 rounded-3xl p-8 shadow-2xl">
                  <div className="flex items-center mb-6">
                    <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                      <svg
                        className="w-7 h-7 text-white"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M7 14l5-5 5 5z" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-white">
                      Quick Actions
                    </h3>
                  </div>

                  <div className="space-y-4">
                    <button
                      onClick={() => navigate("/")}
                      className="w-full flex items-center justify-between p-4 bg-gray-700/30 rounded-xl"
                    >
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center mr-3">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5 text-orange-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.5}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M3 9.75L12 3l9 6.75V21a.75.75 0 01-.75.75H3.75A.75.75 0 013 21V9.75z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M9 22V12h6v10"
                            />
                          </svg>
                        </div>
                        <div className="text-left">
                          <p className="text-white font-medium">Back to Home</p>
                          <p className="text-gray-400 text-sm">
                            Explore our solutions
                          </p>
                        </div>
                      </div>
                      <svg
                        className="w-5 h-5 text-gray-400"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
                      </svg>
                    </button>

                    <a
                      href="tel:+15551234567"
                      className="w-full flex items-center justify-between p-4 bg-gray-700/30 rounded-xl"
                    >
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center mr-3">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5 text-green-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.5}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M2.25 6.75A2.25 2.25 0 014.5 4.5h2.25c.621 0 1.181.28 1.558.75l1.5 1.875c.27.337.32.81.166 1.162l-.9 1.5a11.344 11.344 0 005.5 5.5l1.5-.9c.38-.228.86-.17 1.35.166l1.875 1.5c.47.377.75.937.75 1.558v2.25A2.25 2.25 0 0119.5 21h-15A4.5 4.5 0 012.25 16.5V6.75z"
                            />
                          </svg>
                        </div>
                        <div className="text-left">
                          <p className="text-white font-medium">Call Now</p>
                          <p className="text-gray-400 text-sm">
                            Speak with an expert
                          </p>
                        </div>
                      </div>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-5 h-5 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Glow overlay - matching landing page */}
        <div className="pointer-events-none absolute inset-0 flex justify-center items-start z-0">
          <div
            aria-hidden
            style={{
              width: 900,
              height: 600,
              marginTop: -80,
              borderRadius: "50%",
              background:
                "radial-gradient(circle at 50% 20%, rgba(228,99,31,0.18), rgba(228,99,31,0) 40%)",
              filter: "blur(100px)",
              transform: "translate3d(0, -20px, 0)",
              mixBlendMode: "screen",
            }}
          />
        </div>
      </div>
    </>
  );
}
