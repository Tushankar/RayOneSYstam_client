import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Star,
  Users,
  Zap,
  Receipt,
  User,
  Check,
  Download,
  Headphones,
  FileText,
  Settings,
  Server,
  Clock,
  Truck,
  Shield,
  Briefcase,
} from "lucide-react";
import { API_BASE_URL } from "../../src/config/firebase.js";
import ReviewsSection from "../../components/ReviewsSection.jsx";
import Navbar from "../../components/Navbar.jsx";
import GoogleTranslator from "../../components/GoogleTranslator.jsx";
import { useTranslation } from "../../src/contexts/TranslationContext.jsx";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function EmailOptIn() {
  // Open the manual modal when user clicks download
  const handleOpenModal = (e) => {
    try {
      // Dispatch event to open the systems modal with download details
      try {
        window.dispatchEvent(
          new CustomEvent("openSystemsModal", {
            detail: {
              downloadPath: "/manuals/systemFree.pdf",
              downloadFilename: "systemFree.pdf",
            },
          })
        );
      } catch (err) {
        // Fallback for older browsers
        const ev = document.createEvent("Event");
        ev.initEvent("openSystemsModal", true, true);
        window.dispatchEvent(ev);
      }
    } catch (err) {
      console.warn("Unable to open manual modal", err);
    }
  };
  const buttonStyles = `
  @keyframes rainbow {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  .animate-rainbow {
    animation: rainbow 3s ease infinite;
  }

  .animate-rainbow::before {
    animation: rainbow 3s ease infinite;
  }
`;

  return (
    <div className="flex flex-col max-w-2xl mx-auto lg:mx-0">
      <div className="flex justify-center lg:justify-start">
        <button
          type="button"
          onClick={handleOpenModal}
          className="items-center justify-center whitespace-nowrap rounded-full text-xs sm:text-sm font-medium transition-transform duration-200 ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group relative animate-rainbow cursor-pointer border-0 bg-[linear-gradient(#fff,#fff),linear-gradient(#fff_50%,rgba(255,255,255,0.6)_80%,rgba(0,0,0,0)),linear-gradient(90deg,hsl(0,100%,63%),hsl(90,100%,63%),hsl(210,100%,63%),hsl(195,100%,63%),hsl(270,100%,63%))] bg-[length:200%] text-foreground [background-clip:padding-box,border-box,border-box] [background-origin:border-box] [border:calc(0.08*1rem)_solid_transparent] before:absolute before:bottom-[-20%] before:left-1/2 before:z-[0] before:h-[20%] before:w-[60%] before:-translate-x-1/2 before:animate-rainbow before:bg-[linear-gradient(90deg,hsl(0,100%,63%),hsl(90,100%,63%),hsl(210,100%,63%),hsl(195,100%,63%),hsl(270,100%,63%))] before:[filter:blur(calc(0.8*1rem))] dark:bg-[linear-gradient(#121213,#121213),linear-gradient(#121213_50%,rgba(18,18,19,0.6)_80%,rgba(18,18,19,0)),linear-gradient(90deg,hsl(0,100%,63%),hsl(90,100%,63%),hsl(210,100%,63%),hsl(195,100%,63%),hsl(270,100%,63%))] hover:scale-105 active:scale-95 px-4 py-2 sm:px-6 sm:py-3 inline-flex w-full sm:w-auto"
          style={{
            minWidth: 240,
            borderRadius: 9999,
            border: "1px solid rgba(255,255,255,0.12)",
            borderTop: "2px solid rgba(255,255,255,0.6)",
          }}
        >
          <div className="flex items-center">
            {/* Download SVG Icon */}
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M12 3V16M12 16L16 12M12 16L8 12M21 16V18C21 18.5304 20.7893 19.0391 20.4142 19.4142C20.0391 19.7893 19.5304 20 19 20H5C4.46957 20 3.96086 19.7893 3.58579 19.4142C3.21071 19.0391 3 18.5304 3 18V16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-black dark:text-white font-semibold text-xs sm:text-sm">
              Get the Preview
            </span>
          </div>
        </button>
      </div>
      <p className="text-xs text-gray-400 mt-2 text-center lg:text-left">
        We respect your privacy. No spam. You can unsubscribe anytime.
      </p>
    </div>
  );
}

function SystemsModal({ setShowReviews, navigate }) {
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [downloadInfo, setDownloadInfo] = useState(null);
  const { currentLanguage } = useTranslation();

  useEffect(() => {
    const handler = (e) => {
      try {
        const detail = e?.detail || {};
        setDownloadInfo(detail);
        setVisible(true);
      } catch (err) {
        console.warn("SystemsModal: error handling open event", err);
      }
    };

    window.addEventListener("openSystemsModal", handler);
    return () => window.removeEventListener("openSystemsModal", handler);
  }, []);

  const close = () => setVisible(false);

  const isValidEmail = (e) => /\S+@\S+\.\S+/.test(e);

  const handleSubmit = async (ev) => {
    ev && ev.preventDefault && ev.preventDefault();
    setMessage(null);
    if (!isValidEmail(email)) {
      setMessage({ type: "error", text: "Please enter a valid email." });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/system-manual`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, language: currentLanguage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Subscribe failed");

      setMessage({ type: "success", text: "✅ Email saved! Downloading..." });

      // perform download if downloadInfo provided
      const path =
        (downloadInfo && downloadInfo.downloadPath) ||
        "/manuals/systemFree.pdf";
      const filename =
        (downloadInfo && downloadInfo.downloadFilename) || "systemFree.pdf";

      try {
        const dlRes = await fetch(path);
        if (!dlRes.ok) throw new Error("Download not available");
        const blob = await dlRes.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      } catch (dlErr) {
        console.error("SystemsModal download error:", dlErr);
        setMessage({
          type: "error",
          text: "Subscribed but download failed. Please try the manual link.",
        });
      }

      // close modal after a short delay
      setTimeout(() => {
        setVisible(false);
        setName("");
        setEmail("");
      }, 900);
    } catch (err) {
      console.error("SystemsModal subscribe error:", err);
      setMessage({ type: "error", text: err.message || "Network error" });
    } finally {
      setLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/80" onClick={close}></div>
      <div
        className="relative w-full max-w-sm mx-2 sm:mx-4 md:mx-0"
        style={{
          backgroundColor: "rgba(17,17,17,0.96)",
          color: "white",
          borderRadius: 12,
          padding: 18,
        }}
      >
        <button
          onClick={close}
          className="absolute top-2 right-2 text-gray-300"
        >
          ✕
        </button>
        <h3 className="text-lg font-semibold mb-2">
          Learn More About Our Frame Work
        </h3>
        <p className="text-sm text-gray-300 mb-4">
          Enter your contact info to receive the free systems module and
          follow-up emails.
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name (optional)"
            className="w-full px-3 py-2 rounded bg-gray-900 text-white border border-gray-700"
          />
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full px-3 py-2 rounded bg-gray-900 text-white border border-gray-700"
          />
          <div className="flex items-center justify-between">
            <button
              type="submit"
              disabled={loading}
              className="bg-orange-500 text-white px-4 py-2 rounded disabled:opacity-50"
            >
              {loading ? "Processing..." : "Get the Preview"}
            </button>
            <button
              type="button"
              onClick={close}
              className="text-sm text-gray-300"
            >
              No thanks
            </button>
          </div>
          {message && (
            <p
              className={`text-sm ${
                message.type === "error" ? "text-red-400" : "text-green-300"
              }`}
            >
              {message.text}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

function NewsletterSubscribe() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const { currentLanguage } = useTranslation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, language: currentLanguage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Subscribe failed");

      setMessage({
        type: "success",
        text: "Thanks for subscribing! Check your email.",
      });
      setEmail("");
    } catch (err) {
      setMessage({ type: "error", text: err.message || "Network error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative z-10">
      <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          placeholder="Enter your email address"
          className="w-full px-6 py-4 rounded-full bg-gray-700 text-white text-lg placeholder-gray-400 border-2 border-gray-600 focus:border-orange-500 focus:outline-none transition-colors"
          style={{ position: "relative", zIndex: 10 }}
          required
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full px-8 py-4 rounded-full text-white font-semibold text-lg hover:bg-orange-700 transition-colors disabled:opacity-50"
          style={{ backgroundColor: "#E4631F" }}
        >
          {loading ? "Subscribing..." : "Subscribe to Newsletter"}
        </button>
      </form>
      {message && (
        <p
          className={`mt-3 text-sm text-center ${
            message.type === "error" ? "text-red-400" : "text-green-300"
          }`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}

function LaunchingSoonModal({ setShowVideoModal, showModal, setShowModal }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Show modal on initial load after 2 seconds
    if (showModal) {
      const timer = setTimeout(() => {
        setVisible(true);
      }, 2000); // Show after 2 seconds
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [showModal]);

  // Only render when visible
  if (!visible) return null;

  const closeAndOpenContact = () => {
    setVisible(false);
    try {
      // Inform parent landing page that launching modal is closed
      if (typeof setShowModal === "function") setShowModal(false);
    } catch (e) {}

    // Small delay to allow the modal disappear animation before opening contact
    setTimeout(() => {
      try {
        window.dispatchEvent(new CustomEvent("openManualModal"));
      } catch (err) {
        try {
          const ev = document.createEvent("Event");
          ev.initEvent("openManualModal", true, true);
          window.dispatchEvent(ev);
        } catch (err2) {
          // ignore
        }
      }
    }, 260);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={() => closeAndOpenContact()}
      ></div>
      <div className="relative bg-gray-900 border border-orange-500/50 rounded-lg p-6 mx-4 max-w-sm w-full shadow-xl">
        <button
          onClick={() => closeAndOpenContact()}
          className="absolute top-2 right-2 text-gray-400 hover:text-white text-lg"
        >
          ×
        </button>
        <div className="text-center">
          <div className="text-2xl mb-3">🚀</div>
          <div className="bg-orange-500 text-white px-2 py-1 rounded text-xs font-bold mb-3 inline-block">
            LAUNCHING SOON
          </div>
          <h3 className="text-lg font-bold text-white mb-2">RayOne System</h3>
          <p className="text-gray-300 text-sm mb-4">
            Revolutionary platform for wellness store management
          </p>
          <button
            onClick={() => {
              setVisible(false);
              setShowVideoModal(); // This now calls handleOpenVideoFromModal
            }}
            className="bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-500 hover:from-purple-700 hover:via-blue-700 hover:to-cyan-600 text-white px-6 py-3 rounded-full text-sm font-bold transition-all duration-300 mb-3 w-full flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105 border-2 border-gray-800"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            View Ray's Story
          </button>
          <button
            onClick={() => {
              // Close modal and scroll to pre-qualification section, then open ContactModal
              try {
                const el = document.getElementById("prequal-section");
                if (el) {
                  setTimeout(
                    () =>
                      el.scrollIntoView({ behavior: "smooth", block: "start" }),
                    120
                  );
                }
              } catch (e) {}
              // Use shared close handler which also triggers the ContactModal
              closeAndOpenContact();
            }}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded text-sm font-semibold transition-colors"
          >
            Schedule Your Pre-Qualification Call
          </button>
        </div>
      </div>
    </div>
  );
}

function ContactModal({ setShowReviews, navigate }) {
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [showFloating, setShowFloating] = useState(false);
  const [hasShownOnce, setHasShownOnce] = useState(false);
  const [userInteractingWithForm, setUserInteractingWithForm] = useState(false);
  const [redirectToReviews, setRedirectToReviews] = useState(false);
  const [optInPromotionalEmails, setOptInPromotionalEmails] = useState(false);
  // Optional URL to navigate to after successful download/subscribe
  const [redirectUrl, setRedirectUrl] = useState(null);
  const { currentLanguage } = useTranslation();

  const POPUP_DELAY_MS = 3000; // ms before showing the modal on first visit
  // Increase delay so LaunchingSoonModal (which shows after 2000ms) appears first
  // and the contact modal auto-opens after the launching soon modal.
  // NOTE: You can adjust this value if your LaunchingSoon timing changes.
  const CLOSE_DELAY_MS = 1200; // ms before auto-closing after successful subscribe

  // Show floating button after a delay if modal hasn't been shown
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!hasShownOnce && !visible) {
        setShowFloating(true);
      }
    }, 5000); // Show floating button after 5 seconds

    return () => clearTimeout(timer);
  }, [hasShownOnce, visible]);

  // Listen for explicit open requests (e.g. from other UI elements)
  useEffect(() => {
    const handler = (e) => {
      try {
        // Explicit open request: always open the modal for user-initiated
        // actions (e.g. clicking a Download button). Clear any "user
        // interacting" lock so the modal actually renders, then show it.
        setUserInteractingWithForm(false);
        setRedirectToReviews(false);
        // If caller provided a redirect URL in event.detail, store it so
        // the modal can redirect there after download/subscribe completes.
        const redirect =
          e?.detail && e.detail.redirectTo ? e.detail.redirectTo : null;
        if (redirect) {
          setRedirectUrl(redirect);
        }
        setVisible(true);
        // Don't hide floating button when opening modal explicitly
        setHasShownOnce(true);
      } catch (err) {
        console.warn("ContactModal: error handling open event", err);
      }
    };

    const handlerForReviews = (e) => {
      try {
        // Open modal specifically for "View All Reviews" action
        setUserInteractingWithForm(false);
        setRedirectToReviews(true);
        setVisible(true);
        // Don't hide floating button when opening modal for reviews
        setHasShownOnce(true);
      } catch (err) {
        console.warn("ContactModal: error handling reviews open event", err);
      }
    };

    window.addEventListener("openManualModal", handler);
    window.addEventListener("openManualModalForReviews", handlerForReviews);
    return () => {
      window.removeEventListener("openManualModal", handler);
      window.removeEventListener(
        "openManualModalForReviews",
        handlerForReviews
      );
    };
  }, []);

  // Listen for focus events on form inputs to detect user interaction
  useEffect(() => {
    const handleFocusIn = (e) => {
      if (e.target.matches("input, textarea, select")) {
        // Ignore focus events that originate from inputs inside the modal itself
        try {
          if (e.target.closest && e.target.closest("[data-manual-modal]")) {
            return; // user interacting with the modal — don't hide it
          }
        } catch (err) {}

        setUserInteractingWithForm(true);
        setVisible(false); // Hide modal when user focuses on a page-level form
      }
    };

    const handleFocusOut = (e) => {
      // Delay before allowing modal to show again
      setTimeout(() => {
        if (
          !document.activeElement ||
          !document.activeElement.matches("input, textarea, select")
        ) {
          setUserInteractingWithForm(false);
        }
      }, 500);
    };

    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);

    return () => {
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
    };
  }, []);

  // Handle URL hash navigation (for navbar links from other pages)
  useEffect(() => {
    const handleHashNavigation = () => {
      const hash = window.location.hash.substring(1); // Remove the '#'
      console.log(`Hash detected: ${hash}`);

      if (hash) {
        // Small delay to ensure the page has loaded
        setTimeout(() => {
          const element = document.getElementById(hash);
          if (element) {
            console.log(`Scrolling to element: ${hash}`);
            element.scrollIntoView({ behavior: "smooth", block: "start" });
          } else {
            console.log(`Section with id "${hash}" not found`);
          }
        }, 100);
      }
    };

    // Handle hash on initial load
    handleHashNavigation();

    // Also handle hash changes (back/forward navigation)
    window.addEventListener("hashchange", handleHashNavigation);

    return () => {
      window.removeEventListener("hashchange", handleHashNavigation);
    };
  }, []);

  const close = () => {
    setVisible(false);
    setShowFloating(true);
    try {
      sessionStorage.setItem("manual_popup_shown", "1");
    } catch (e) {}
  };

  const isValidEmail = (e) => /\S+@\S+\.\S+/.test(e);

  const handleSubscribe = async (ev) => {
    ev && ev.preventDefault && ev.preventDefault();
    setMessage(null);
    if (!isValidEmail(email)) {
      setMessage({ type: "error", text: "Please enter a valid email." });
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name,
          language: currentLanguage,
          optInPromotionalEmails: !!optInPromotionalEmails,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Subscribe failed");

      // Store subscriber info for ReviewsSection
      try {
        sessionStorage.setItem("subscriber_email", email);
        sessionStorage.setItem("subscriber_name", name || "");
      } catch (e) {
        console.warn("Could not store subscriber info:", e);
      }

      setMessage({
        type: "success",
        text: "✅ Email sent! Downloading manual and redirecting...",
      });

      // Inline download (stay on page)
      const downloadPath = "/manuals/free-business-opportunity-manual.pdf";
      try {
        const dlRes = await fetch(downloadPath);
        if (!dlRes.ok) throw new Error("Download not available");
        const blob = await dlRes.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "free-business-opportunity-manual.pdf";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      } catch (dlErr) {
        console.error("Download error:", dlErr);
        setMessage({
          type: "error",
          text: "Subscribed but download failed. Please try the manual link.",
        });
      }

      // Show loading message and redirect. If a caller supplied a
      // `redirectUrl` (via the openManualModal event), navigate there after
      // download. Otherwise keep the original reviews behavior.
      try {
        sessionStorage.setItem("manual_popup_shown", "1");
        // persist opt-in choice for later usage in UI or analytics
        sessionStorage.setItem(
          "subscriber_opt_in_promos",
          JSON.stringify(!!optInPromotionalEmails)
        );
      } catch (e) {}

      if (redirectUrl) {
        setMessage({
          type: "success",
          text: "🔄 Manual downloaded! Redirecting...",
        });

        setTimeout(() => {
          setVisible(false);
          setShowFloating(false);
          setName("");
          setEmail("");
          // Navigate to provided URL
          try {
            navigate(redirectUrl);
          } catch (navErr) {
            console.warn("Navigation failed for redirectUrl:", navErr);
            // Fallback to reviews
            navigate("/reviews");
          }
          // Clear redirect after use
          setRedirectUrl(null);
        }, 1200);
      } else if (redirectToReviews) {
        setMessage({
          type: "success",
          text: "🔄 Manual downloaded! Redirecting to reviews...",
        });

        setTimeout(() => {
          setVisible(false);
          setShowFloating(false); // Don't show floating button
          setName("");
          setEmail("");

          // Navigate to reviews page
          navigate("/reviews");
        }, 1500); // Show loading for 1.5 seconds
      } else {
        // Default: redirect to the reviews route so behavior is consistent
        setMessage({
          type: "success",
          text: "🔄 Manual downloaded! Redirecting to reviews...",
        });

        setTimeout(() => {
          setVisible(false);
          setShowFloating(false);
          setName("");
          setEmail("");

          try {
            navigate("/reviews");
          } catch (navErr) {
            console.warn("Navigation to /reviews failed:", navErr);
            // Fallback: show reviews section on same page
            setTimeout(() => {
              setShowReviews(true);
              const reviewsElement = document.getElementById("reviews-section");
              if (reviewsElement) {
                reviewsElement.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }
            }, 150);
          }
        }, 1200);
      }
    } catch (err) {
      console.error("Subscribe error:", err);
      setMessage({ type: "error", text: err.message || "Network error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Modal Overlay & Panel */}
      {visible && !userInteractingWithForm && (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/80" onClick={close}></div>

          <div
            data-manual-modal
            className="relative w-full max-w-sm mx-2 sm:mx-4 md:mx-0"
            style={{
              transform: visible ? "translateY(0)" : "translateY(24px)",
              opacity: visible ? 1 : 0,
              transition:
                "transform 420ms cubic-bezier(.22,.9,.35,1), opacity 320ms ease",
              backgroundColor: "rgba(17,17,17,0.96)",
              color: "white",
              borderRadius: 12,
              padding: 18,
              boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
            }}
          >
            <button
              onClick={close}
              className="absolute top-2 right-2 text-gray-300"
            >
              ✕
            </button>
            <h3 className="text-lg font-semibold mb-2">
              Learn More About Our Frame Work
            </h3>
            <p className="text-sm text-gray-300 mb-4">
              Enter your contact info to receive the preview instantly.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-3">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name (optional)"
                className="w-full px-3 py-2 rounded bg-gray-900 text-white border border-gray-700"
              />
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full px-3 py-2 rounded bg-gray-900 text-white border border-gray-700"
              />
              {/* Opt-in checkbox for promotional emails (unchecked by default) */}
              <div className="flex items-center space-x-2">
                <input
                  id="opt-in-promos"
                  type="checkbox"
                  checked={optInPromotionalEmails}
                  onChange={(e) => setOptInPromotionalEmails(e.target.checked)}
                  className="w-4 h-4"
                />
                <label
                  htmlFor="opt-in-promos"
                  className="text-sm text-gray-300"
                >
                  I agree to receive marketing emails from Ray’s Healthy Living.
                  I understand I can unsubscribe anytime by clicking the link in
                  the email.
                </label>
              </div>
              <div className="flex items-center justify-between">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-orange-500 text-white px-4 py-2 rounded disabled:opacity-50"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Processing...
                    </span>
                  ) : (
                    "Get the preview"
                  )}
                </button>
                <button
                  type="button"
                  onClick={close}
                  className="text-sm text-gray-300"
                >
                  No thanks
                </button>
              </div>
              {message && (
                <p
                  className={`text-sm ${
                    message.type === "error" ? "text-red-400" : "text-green-300"
                  }`}
                >
                  {message.text}
                </p>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Floating pill in bottom-right after close */}
      {showFloating && (
        <div className="fixed z-40 bottom-6 right-6">
          <button
            onClick={() => {
              setVisible(true);
              setShowFloating(false);
            }}
            className="bg-orange-500 text-white px-4 py-2 rounded-full shadow-lg flex items-center space-x-2"
            style={{
              transform: "translateY(12px)",
              animation: "floatIn 420ms cubic-bezier(.22,.9,.35,1) forwards",
            }}
          >
            <span className="text-sm">Preview System</span>
          </button>
        </div>
      )}

      <style>{`
        @keyframes floatIn { from { opacity: 0; transform: translateY(14px) scale(.98);} to { opacity: 1; transform: translateY(0) scale(1);} }
        @keyframes slideInFromLeft {
          from { opacity: 0; transform: translateX(-100px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slide-in-left {
          animation: slideInFromLeft 0.8s ease-out forwards;
        }
      `}</style>
    </>
  );
}

function PreQualForm({ onQualified }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    interestType: "Owner",
    businessExperience: "No",
    financialReadiness: "not ready",
    timeline: "exploring",
    commitment: "No",
    seriousness: 5,
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const { currentLanguage } = useTranslation();

  const isValid = () => {
    return (
      form.name && form.email && form.phone && /\S+@\S+\.\S+/.test(form.email)
    );
  };

  const handleChange = (k, v) => setForm((s) => ({ ...s, [k]: v }));

  const handleSubmit = async (e) => {
    e && e.preventDefault && e.preventDefault();
    if (!isValid()) {
      setMessage({ type: "error", text: "Please fill name, email and phone." });
      return;
    }

    try {
      setLoading(true);
      setMessage(null);

      console.log("📤 Submitting form data:", form);
      console.log("🌐 API URL:", `${API_BASE_URL}/prequal`);

      const res = await fetch(`${API_BASE_URL}/prequal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, language: currentLanguage }),
      });

      console.log("📡 Response status:", res.status, res.statusText);

      const data = await res.json();
      console.log("📥 Response data:", data);

      if (!res.ok) throw new Error(data.error || "Submission failed");

      console.log("✅ Pre-qualification response:", data);
      console.log("🆔 Generated lead ID:", data.id);

      setMessage({
        type: "success",
        text: "Pre-qualification saved. Opening booking page...",
      });

      // Call onQualified with all the necessary data
      const leadData = { id: data.id, ...form };
      console.log("🔄 Calling onQualified with:", leadData);
      onQualified && onQualified(leadData);
    } catch (err) {
      console.error("❌ Prequal submit error:", err);
      setMessage({ type: "error", text: err.message || "Network error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="max-w-2xl mx-auto text-left"
      style={{
        backgroundColor: "#222222",
        padding: "2rem",
        borderRadius: "0.5rem",
      }}
    >
      <h3 className="text-2xl font-semibold text-orange-600 mb-4">
        Basic Pre-Qualification
      </h3>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            value={form.name}
            onChange={(e) => handleChange("name", e.target.value)}
            placeholder="Full name"
            className="px-3 py-2 rounded bg-gray-900 text-white border border-gray-700 relative z-10"
            style={{ pointerEvents: "auto" }}
          />
          <input
            value={form.email}
            onChange={(e) => handleChange("email", e.target.value)}
            placeholder="Email"
            className="px-3 py-2 rounded bg-gray-900 text-white border border-gray-700 relative z-10"
            style={{ pointerEvents: "auto" }}
          />
        </div>
        <input
          value={form.phone}
          onChange={(e) => handleChange("phone", e.target.value)}
          placeholder="Phone"
          className="w-full px-3 py-2 rounded bg-gray-900 text-white border border-gray-700 relative z-10"
          style={{ pointerEvents: "auto" }}
        />

        {/* Helpful context for dropdowns */}
        <div className="text-sm text-gray-300 mb-2">
          <span className="font-semibold text-white">Quick note:</span> Tell us
          a bit about your role and prior experience so we can tailor the
          recommendations and next steps to your situation.
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <div className="text-xs text-gray-400 mb-1">
              Your role — tells us how you interact with the business
            </div>
            <select
              name="interestType"
              aria-label="Interest Type"
              value={form.interestType}
              onChange={(e) => handleChange("interestType", e.target.value)}
              className="w-full px-3 py-2 rounded bg-gray-900 text-white border border-gray-700 relative z-10"
              style={{ pointerEvents: "auto" }}
            >
              <option value="Owner">Owner</option>
              <option value="Customer">Customer</option>
              <option value="Partner">Partner</option>
            </select>
          </div>

          <div>
            <div className="text-xs text-gray-400 mb-1">
              Prior experience — helps us recommend the right starting steps
            </div>
            <select
              name="businessExperience"
              aria-label="Business Experience"
              value={form.businessExperience}
              onChange={(e) =>
                handleChange("businessExperience", e.target.value)
              }
              className="w-full px-3 py-2 rounded bg-gray-900 text-white border border-gray-700 relative z-10"
              style={{ pointerEvents: "auto" }}
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <div className="text-xs text-gray-400 mb-1">
              Financial readiness — how do you plan to fund setup?
            </div>
            <select
              value={form.financialReadiness}
              onChange={(e) =>
                handleChange("financialReadiness", e.target.value)
              }
              className="w-full px-3 py-2 rounded bg-gray-900 text-white border border-gray-700 relative z-10"
              style={{ pointerEvents: "auto" }}
            >
              <option value="full">Full</option>
              <option value="partial">Partial</option>
              <option value="financing">Financing</option>
              <option value="not ready">Not ready</option>
            </select>
          </div>

          <div>
            <div className="text-xs text-gray-400 mb-1">
              Timeline — when do you want to start?
            </div>
            <select
              name="timeline"
              aria-label="Timeline"
              value={form.timeline}
              onChange={(e) => handleChange("timeline", e.target.value)}
              className="w-full px-3 py-2 rounded bg-gray-900 text-white border border-gray-700 relative z-10"
              style={{ pointerEvents: "auto" }}
            >
              <option value="1-3 months">1–3 months</option>
              <option value="3-6 months">3–6 months</option>
              <option value="6-12 months">6–12 months</option>
              <option value="exploring">Exploring</option>
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 items-center">
          <div>
            <div className="text-xs text-gray-400 mb-1">
              Commitment — are you ready to commit time and resources?
            </div>
            <select
              name="commitment"
              aria-label="Commitment"
              value={form.commitment}
              onChange={(e) => handleChange("commitment", e.target.value)}
              className="w-full px-3 py-2 rounded bg-gray-900 text-white border border-gray-700 relative z-10"
              style={{ pointerEvents: "auto" }}
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </div>

          <div className="flex flex-col">
            <div className="text-sm font-medium text-orange-400 mb-1">
              Curious — Committed
            </div>
            <div className="text-xs text-gray-400 mb-2">
              Slide from 1 (just exploring) to 10 (ready to act now)
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={form.seriousness}
              onChange={(e) =>
                handleChange("seriousness", parseInt(e.target.value))
              }
              className="relative z-10"
              style={{ pointerEvents: "auto" }}
            />
            <div className="text-center text-sm text-orange-400 font-semibold mt-1">
              {form.seriousness}/10
            </div>
          </div>
        </div>

        <div className="flex justify-center items-center space-x-3">
          <button
            type="submit"
            disabled={loading}
            aria-disabled={loading}
            onClick={(ev) => {
              // fallback in case form onSubmit is not firing due to event issues
              try {
                ev && ev.preventDefault && ev.preventDefault();
              } catch (err) {}
              handleSubmit(ev);
            }}
            className="px-6 py-3 rounded-full bg-orange-600 text-white font-semibold transition transform hover:scale-105 hover:brightness-110 disabled:opacity-50 cursor-pointer relative z-10"
            style={{ pointerEvents: "auto" }}
          >
            {loading ? "Saving..." : "Submit Pre-Qualification"}
          </button>
          <div className="text-sm text-gray-300">
            {message && (
              <span
                className={
                  message.type === "error" ? "text-red-400" : "text-green-300"
                }
              >
                {message.text}
              </span>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

function PreQualWrapper() {
  const [qualified, setQualified] = useState(false);
  const [lead, setLead] = useState(null);
  const [popupBlocked, setPopupBlocked] = useState(false);
  const CALENDLY_URL = "https://calendly.com/sahatushankar234/30min"; // user-provided scheduling link

  const openBookingPage = (leadData) => {
    console.log("📋 Lead data for Calendly:", leadData);

    // Construct the Calendly URL with lead parameters
    const leadParam = leadData?.id
      ? `leadId=${encodeURIComponent(leadData.id)}`
      : null;
    const emailParam = leadData?.email
      ? `email=${encodeURIComponent(leadData.email)}`
      : null;
    const nameParam = leadData?.name
      ? `name=${encodeURIComponent(leadData.name)}`
      : null;

    const parts = [leadParam, emailParam, nameParam].filter(Boolean).join("&");
    const url = parts ? `${CALENDLY_URL}?${parts}` : CALENDLY_URL;

    console.log("🔗 Opening Calendly URL:", url);
    console.log("📧 Lead ID being passed:", leadData.id);

    // Try to open in new tab first
    try {
      const newWindow = window.open(url, "_blank", "noopener,noreferrer");

      // Check if popup was blocked
      if (
        !newWindow ||
        newWindow.closed ||
        typeof newWindow.closed == "undefined"
      ) {
        console.warn("⚠️ Popup blocked, redirecting in same tab");
        // Fallback: redirect in same tab after a short delay
        setTimeout(() => {
          window.location.href = url;
        }, 1000);
        return false; // Indicate popup was blocked
      }

      // Focus the new window
      newWindow.focus();
      return true; // Success
    } catch (error) {
      console.error("❌ Error opening booking page:", error);
      // Fallback: redirect in same tab
      window.location.href = url;
      return false;
    }
  };

  useEffect(() => {
    if (qualified && lead) {
      // Redirect user to scheduling page in a new tab, preserving app state
      const success = openBookingPage(lead);
      if (!success) {
        setPopupBlocked(true);
      }
    }
  }, [qualified, lead]);

  return (
    <div id="prequal-section" className="relative z-10">
      {!qualified ? (
        <PreQualForm
          onQualified={(data) => {
            setQualified(true);
            setLead(data);
          }}
        />
      ) : (
        <div className="text-center">
          <p className="text-green-300 mb-3">
            Thank you — you are pre-qualified. Choose a time below to book your
            30-minute call.
          </p>
          {/* Calendly is opened in a new tab after qualification; do not embed inline */}
          <div
            style={{ minHeight: 160 }}
            className="flex flex-col items-center justify-center"
          >
            {popupBlocked ? (
              <div className="text-center">
                <p className="text-sm text-yellow-300 mb-4">
                  ⚠️ Popup blocked! Please allow popups for this site or click
                  the button below to open your booking page.
                </p>
                <p className="text-xs text-gray-400 mb-4">
                  You'll be redirected to schedule your consultation in a few
                  seconds...
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-300 mb-4">
                We've saved your pre-qualification. A booking page should open
                in a new tab so you can pick a slot.
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                const success = openBookingPage(lead);
                if (!success) {
                  setPopupBlocked(true);
                }
              }}
              className={`px-6 py-3 text-white rounded-md font-semibold transition-all ${
                popupBlocked
                  ? "bg-yellow-600 hover:bg-yellow-700 animate-pulse"
                  : "bg-orange-600 hover:brightness-110"
              }`}
            >
              {popupBlocked
                ? "🚀 Click to Book Your Consultation"
                : "Open booking page"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LandingPage() {
  // Prevent horizontal scroll
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";
    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const [isReadOnly, setIsReadOnly] = useState(true);
  const [showReviews, setShowReviews] = useState(true); // Show reviews by default
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showLaunchingModal, setShowLaunchingModal] = useState(true); // Control LaunchingSoonModal
  const [videoOpenedFromModal, setVideoOpenedFromModal] = useState(false); // Track if video was opened from modal
  const reviewsRef = useRef(null);
  const videoRef = useRef(null);
  const navigate = useNavigate();
  const { forceTranslation, currentLanguage } = useTranslation();

  // Custom function to handle opening video from modal
  const handleOpenVideoFromModal = () => {
    setShowLaunchingModal(false);
    setVideoOpenedFromModal(true);
    setShowVideoModal(true);
  };

  // Custom function to handle closing video
  const handleCloseVideo = () => {
    setShowVideoModal(false);
    // If video was opened from modal, show manual modal instead of launching soon modal
    if (videoOpenedFromModal) {
      setTimeout(() => {
        // Dispatch event to open the manual modal (ContactModal)
        window.dispatchEvent(new CustomEvent("openManualModal"));
        setVideoOpenedFromModal(false);
      }, 300); // Small delay for smooth transition
    }
  };

  // GSAP Animation Setup
  useEffect(() => {
    gsap.set(
      [
        ".review-card",
        ".opportunity-card",
        ".what-they-get-card",
        ".systems-card",
        ".framework-card",
        ".market-stat-card",
      ],
      {
        opacity: 0,
        x: (i) => (i % 2 === 0 ? -60 : 60),
      }
    );

    const animations = [
      {
        selector: ".review-card",
        trigger: ".review-cards-container",
        stagger: 0.08,
      },
      {
        selector: ".opportunity-card",
        trigger: ".opportunity-cards-container",
        stagger: 0.1,
      },
      { selector: ".what-they-get-card", trigger: ".what-they-get-container" },
      { selector: ".systems-card", trigger: ".systems-cards-container" },
      {
        selector: ".framework-card",
        trigger: ".framework-cards-container",
        stagger: 0.2,
      },
      {
        selector: ".market-stat-card",
        trigger: ".market-stats-container",
        stagger: 0.1,
      },
    ];

    animations.forEach(({ selector, trigger, stagger = 0.15 }) => {
      gsap.to(selector, {
        opacity: 1,
        x: 0,
        duration: 0.6,
        stagger,
        ease: "power2.out",
        force3D: true,
        scrollTrigger: {
          trigger,
          start: "top 90%",
          end: "bottom 10%",
          toggleActions: "play none none reverse",
        },
      });
    });

    return () => ScrollTrigger.getAll().forEach((t) => t.kill());
  }, []);

  // Ensure translation happens when component mounts if Spanish is selected
  useEffect(() => {
    // Translation is handled globally by TranslationContext; avoid
    // triggering a page-local forceTranslation on mount which can race
    // with other translation handlers and cause duplicate work.
    // If you need an explicit translation here, call `forceTranslation`
    // from the context after confirming the user intent.
  }, [currentLanguage, forceTranslation]);

  // If user arrived with ?openManual=1&redirectTo=..., open the manual modal
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const openManual = params.get("openManual");
      const openManualForReviews = params.get("openManualForReviews");
      const redirectTo = params.get("redirectTo");

      if (openManual || openManualForReviews) {
        // Dispatch after a tiny delay so ContactModal has a chance to mount
        setTimeout(() => {
          try {
            if (openManualForReviews) {
              // Request the landing modal open in 'reviews' mode
              window.dispatchEvent(
                new CustomEvent("openManualModalForReviews")
              );
            } else {
              const ev = new CustomEvent("openManualModal", {
                detail: redirectTo
                  ? { redirectTo: decodeURIComponent(redirectTo) }
                  : undefined,
              });
              window.dispatchEvent(ev);
            }
          } catch (e) {
            try {
              const ev2 = document.createEvent("Event");
              ev2.initEvent(
                openManualForReviews
                  ? "openManualModalForReviews"
                  : "openManualModal",
                true,
                true
              );
              window.dispatchEvent(ev2);
            } catch (err) {
              console.warn("Could not dispatch openManualModal event", err);
            }
          }
        }, 60);

        // Remove the query params from the URL so refresh/back do not re-open modal
        try {
          const url = new URL(window.location.href);
          url.searchParams.delete("openManual");
          url.searchParams.delete("openManualForReviews");
          url.searchParams.delete("redirectTo");
          window.history.replaceState(
            {},
            document.title,
            url.pathname + url.search + url.hash
          );
        } catch (err) {
          // ignore
        }
      }
    } catch (err) {
      // ignore
    }
  }, []);
  const scrollOrNavigate = (id, fallback) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (fallback) {
      navigate(fallback);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  // Mirror package data from admin PackageManagement so we can show pricing on the landing page
  const packages = [
    {
      id: 1,
      name: "Basic Plan",
      slug: "basic-plan",
      price: 29.99,
      duration: "monthly",
      features: [
        "Basic KYC Processing",
        "Standard Support",
        "5 Document Downloads",
        "Expert Downloads",
      ],
      activeUsers: 45,
      status: "active",
    },
    {
      id: 2,
      name: "Professional Plan",
      slug: "professional-plan",
      price: 89.99,
      duration: "one-time",
      features: [
        "Full KYC Processing",
        "Priority Support",
        "Unlimited Downloads",
        "Expert Consultation",
      ],
      activeUsers: 89,
      status: "active",
    },
    {
      id: 3,
      name: "Enterprise Plan",
      slug: "enterprise-plan",
      price: 199.99,
      duration: "monthly",
      features: [
        "Advanced KYC Processing",
        "24/7 Support",
        "Custom Integration",
        "Dedicated Manager",
      ],
      activeUsers: 22,
      status: "active",
    },
  ];
  const featureIcons = [
    Download,
    Headphones,
    FileText,
    Settings,
    Server,
    Clock,
    Truck,
    Shield,
    Briefcase,
  ];

  // Show a scroll-up arrow when the user scrolls down
  const [showScrollUp, setShowScrollUp] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      try {
        setShowScrollUp(window.scrollY > 300);

        // Animate RayOne trust card
        const card = document.getElementById("rayone-trust-card");
        if (card) {
          const rect = card.getBoundingClientRect();
          const isVisible = rect.top < window.innerHeight && rect.bottom > 0;

          if (isVisible) {
            card.classList.remove("translate-x-full", "opacity-0");
            card.classList.add("translate-x-0", "opacity-100");
          }
        }

        // Animate review cards
        if (reviewsRef.current) {
          const reviewsRect = reviewsRef.current.getBoundingClientRect();
          const reviewsVisible =
            reviewsRect.top < window.innerHeight && reviewsRect.bottom > 0;

          if (reviewsVisible) {
            const reviewCards = reviewsRef.current.querySelectorAll(
              ".animate-slide-in-left"
            );
            reviewCards.forEach((card, index) => {
              setTimeout(() => {
                card.style.opacity = "1";
              }, index * 200);
            });
          }
        }
      } catch (e) {}
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    // initialize
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToHero = () => {
    const el = document.getElementById("hero");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  return (
    <div style={{ width: "100vw", overflowX: "hidden" }}>
      {/* Fixed Navbar */}
      <Navbar scrollOrNavigate={scrollOrNavigate} />

      <div
        className="min-h-screen text-white relative pt-16 sm:pt-20"
        style={{ backgroundColor: "#111111", minWidth: "100vw" }}
      >
        {/* Background Grid Pattern with Center Glow */}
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
        <div className="relative z-10 pb-4 sm:pb-6 lg:pb-8">
          {/* Main Content */}
          <div
            id="hero"
            className="px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8 lg:px-12 lg:py-12 relative"
          >
            {/* Enhanced Background Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-orange-900/20 via-purple-900/10 to-blue-900/20 rounded-3xl blur-3xl opacity-30"></div>
            <div className="relative z-10">
              <div className="max-w-7xl mx-auto">
                <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                  {/* Left Content */}
                  <div className="space-y-6 lg:space-y-8 order-1 lg:order-1">
                    <div className="space-y-4 sm:space-y-6 mb-6 sm:mb-10">
                      <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight text-white text-left animate-fade-in-up">
                        <span className="bg-gradient-to-r from-white via-orange-100 to-white bg-clip-text text-transparent drop-shadow-2xl">
                          We Build Vitamin Stores.
                        </span>
                        <br className="hidden sm:block" />
                        <span className="block sm:inline">
                          <span className="bg-gradient-to-r from-orange-400 via-red-400 to-orange-500 bg-clip-text text-transparent font-extrabold drop-shadow-2xl">
                            Want One?
                          </span>{" "}
                          <span className="text-white drop-shadow-lg">
                            Build With Us.
                          </span>
                        </span>
                      </h1>

                      <p className="text-base sm:text-lg md:text-xl text-gray-200 leading-relaxed text-left max-w-4xl mt-4 sm:mt-6 animate-fade-in-up animation-delay-200">
                        Introducing the{" "}
                        <span className="text-orange-400 font-semibold bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
                          RayOne System
                        </span>{" "}
                        – a bold new platform in development, designed to become
                        the #1 choice for wellness store growth and ownership.
                        Be among the first to explore how this system will
                        simplify success, create clarity, and set a new standard
                        in the industry.
                      </p>

                      {/* Language Toggle */}
                      <div className="flex justify-start mb-4 animate-fade-in-up animation-delay-400">
                        <GoogleTranslator from="en" to="es" />
                      </div>

                      {/* Description text removed per request */}
                    </div>

                    {/* Reviews removed per request */}
                  </div>

                  {/* Right Content - Dashboard Mockup with Floating Objects */}
                  <div className="relative order-2 lg:order-2">
                    {/* Floating cards removed per request */}

                    {/* Main Dashboard Container */}
                    <div
                      className="relative rounded-2xl p-4 sm:p-8 transform rotate-1 sm:rotate-2"
                      style={{ background: "transparent" }}
                    >
                      <div
                        className="relative rounded-xl overflow-hidden shadow-2xl transform -rotate-1 sm:-rotate-2"
                        style={{ backgroundColor: "#111111" }}
                      >
                        {/* Dashboard header removed per request */}

                        {/* Video in place of images/profile */}
                        <div
                          className="relative flex justify-center items-center p-0 w-full cursor-pointer"
                          style={{ backgroundColor: "#111111" }}
                          onClick={handleOpenVideoFromModal}
                        >
                          <video
                            ref={videoRef}
                            id="rayOneVideo"
                            src="/demoRaygpt.mp4"
                            className="block rounded-md shadow-lg w-full h-96"
                            style={{
                              maxWidth: "120%",
                              aspectRatio: "16/9",
                              objectFit: "cover",
                            }}
                            autoPlay
                            muted
                            loop
                            playsInline
                            preload="auto"
                            onContextMenu={(e) => e.preventDefault()}
                          >
                            Your browser does not support the video tag.
                          </video>
                          {/* Play Button Overlay */}
                          <div className="absolute inset-0 flex items-center justify-center group">
                            <div className="flex flex-col items-center justify-center transition-all duration-200">
                              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-orange-500 rounded-full flex items-center justify-center mb-2 sm:mb-3">
                                <svg
                                  className="w-6 h-6 sm:w-8 sm:h-8 text-white"
                                  fill="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path d="M8 5v14l11-7z" />
                                </svg>
                              </div>
                              <span className="text-white text-xs sm:text-sm font-medium bg-gray-800 bg-opacity-70 px-2 py-1 sm:px-3 sm:py-1.5 rounded-full border border-gray-600 text-center">
                                View Video
                              </span>
                            </div>
                          </div>
                          {/* Fullscreen Button */}
                          <div className="absolute bottom-4 right-4 group">
                            <div className="w-8 h-8 bg-black/60 backdrop-blur-sm rounded flex items-center justify-center hover:bg-black/80 transition-all duration-200 shadow-lg border border-white/20">
                              <svg
                                className="w-4 h-4 text-white"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                                />
                              </svg>
                            </div>
                            <div className="absolute -bottom-6 right-0 bg-black/80 text-white px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              Fullscreen
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Reviews Section - Shows after email subscription */}
          {showReviews && (
            <section
              ref={reviewsRef}
              id="reviews-section"
              className="pt-0 pb-2 sm:pb-4 text-white"
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12">
                <div className="text-center mb-12">
                  {/* Explore Reviews & Unlock Growth Button - positioned slightly higher */}
                  <div className="mb-1">
                    <button
                      onClick={() =>
                        window.dispatchEvent(
                          new CustomEvent("openManualModalForReviews")
                        )
                      }
                      className="items-center justify-center whitespace-nowrap rounded-full text-base sm:text-lg font-bold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 hover:scale-105 active:scale-95 px-6 py-2 sm:px-8 sm:py-3 inline-flex w-auto shadow-2xl hover:shadow-orange-500/25"
                      style={{
                        minWidth: 320,
                        borderRadius: 9999,
                        border: "2px solid rgba(255,255,255,0.2)",
                      }}
                    >
                      <span className="text-white font-extrabold text-base sm:text-lg tracking-wide drop-shadow-lg">
                        Explore Reviews & Unlock Growth
                      </span>
                    </button>
                  </div>

                  <p className="text-sm text-gray-300 mb-8">
                    Discover what they're saying and fuel your growth.
                  </p>

                  {/* Client Testimonial Section */}
                  <div className="mb-8">
                    <h3 className="text-2xl font-bold text-white mb-4">
                      Look What Customers Are Saying
                    </h3>
                    <p className="text-lg text-gray-200 mb-4 max-w-4xl mx-auto leading-relaxed">
                      "Working with Ray's team has been transformational for our
                      business. Their expertise, dedication, and proven systems
                      have helped us achieve results we never thought possible."
                    </p>
                    {/* <p className="text-base text-gray-300 max-w-3xl mx-auto">
                      Join hundreds of successful entrepreneurs who have trusted
                      us to build and scale their vitamin store businesses with
                      our comprehensive support system and proven methodologies.
                    </p> */}
                  </div>
                </div>

                {/* Sample Review Cards */}
                <div className="review-cards-container grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {[
                    {
                      name: "Sarah Johnson",
                      text: "Working with Rayman Khan was amazing! He guided me step by step and went above and beyond to make sure my vitamin store launched successfully. Truly supportive!",
                      location: "Phoenix, AZ",
                    },
                    {
                      name: "Mike Chen",
                      text: "Ray is incredible! I had zero experience, but with his mentorship, knowledge, and patience, I built a thriving business. He genuinely cares about his clients’ success.",
                      location: "Seattle, WA",
                    },
                    {
                      name: "Lisa Rodriguez",
                      text: "Rayman Khan is the best! He provides a ton of valuable information and never hesitates to help. My store is growing every month thanks to his guidance and support.",
                      location: "Austin, TX",
                    },
                  ].map((review, index) => (
                    <div
                      key={index}
                      className={`review-card group bg-gradient-to-br from-gray-900/90 to-gray-800/80 border border-gray-600/30 rounded-2xl p-6 text-left shadow-xl hover:shadow-2xl hover:shadow-orange-500/5 transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 backdrop-blur-md`}
                    >
                      <div className="flex items-center gap-1 mb-4">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-4 h-4 fill-yellow-400 text-yellow-400 drop-shadow-sm"
                          />
                        ))}
                      </div>
                      <p className="text-gray-200 text-sm mb-4 leading-relaxed group-hover:text-gray-100 transition-colors">
                        "{review.text}"
                      </p>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md group-hover:shadow-lg transition-shadow">
                          {review.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold text-white text-sm group-hover:text-orange-200 transition-colors">
                            {review.name}
                          </div>
                          <div className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors">
                            {review.location}
                          </div>
                        </div>
                        <div className="ml-auto flex items-center gap-1 text-xs text-green-400 group-hover:text-green-300 transition-colors">
                          <Check className="w-3 h-3" />
                          Verified
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* RayOne System Introduction */}
          <section className="py-12 sm:py-16 text-white">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-12 text-center">
              <p className="text-lg sm:text-xl text-orange-300 mb-8 leading-relaxed">
                Be among the first entrepreneurs to experience the RayOne System
                — a next-generation platform designed to transform how wellness
                stores launch, grow, and thrive.
              </p>

              <div
                className="group bg-gradient-to-br from-gray-900/90 to-gray-800/70 border border-orange-500/30 rounded-2xl p-8 sm:p-10 shadow-2xl hover:shadow-3xl hover:shadow-orange-500/20 backdrop-blur-sm transform translate-x-full opacity-0 transition-all duration-1000 ease-out hover:scale-105"
                id="rayone-trust-card"
              >
                <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500/40 to-orange-600/30 rounded-full mb-8 mx-auto shadow-lg group-hover:shadow-orange-500/50 transition-shadow">
                  <svg
                    className="w-10 h-10 text-orange-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>

                <h3 className="text-3xl sm:text-4xl font-bold text-white mb-8 text-center group-hover:text-orange-100 transition-colors">
                  Why You Can Trust the RayOne System
                </h3>

                <p className="text-gray-200 leading-relaxed text-center mb-8 text-lg group-hover:text-gray-100 transition-colors">
                  RayOne may be a new platform, but it's{" "}
                  <span className="text-orange-300 font-semibold bg-gradient-to-r from-orange-300 to-red-300 bg-clip-text text-transparent">
                    built on proven experience
                  </span>
                  . For over{" "}
                  <span className="text-orange-300 font-semibold bg-gradient-to-r from-orange-300 to-red-300 bg-clip-text text-transparent">
                    three decades
                  </span>
                  , Ray has been building and operating successful vitamin and
                  wellness stores — refining every process from retail logistics
                  to customer engagement.
                </p>

                <p className="text-gray-200 leading-relaxed text-center mb-10 text-lg group-hover:text-gray-100 transition-colors">
                  That hard-earned knowledge has now been transformed into a{" "}
                  <span className="text-orange-300 font-semibold bg-gradient-to-r from-orange-300 to-red-300 bg-clip-text text-transparent">
                    step-by-step system
                  </span>{" "}
                  designed to help new owners launch with confidence, avoid
                  costly mistakes, and scale faster. With RayOne, you're not
                  just buying into a concept — you're gaining access to a{" "}
                  <span className="text-orange-300 font-semibold bg-gradient-to-r from-orange-300 to-red-300 bg-clip-text text-transparent">
                    framework tested in real stores, with real results
                  </span>
                  .
                </p>

                <div className="text-center">
                  <button
                    onClick={() => {
                      try {
                        window.dispatchEvent(
                          new CustomEvent("openManualModal")
                        );
                      } catch (err) {
                        const ev = document.createEvent("Event");
                        ev.initEvent("openManualModal", true, true);
                        window.dispatchEvent(ev);
                      }
                    }}
                    className="group/btn items-center justify-center whitespace-nowrap rounded-full text-lg font-bold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 hover:scale-110 active:scale-95 px-8 py-4 inline-flex w-auto shadow-2xl hover:shadow-orange-500/40 border-2 border-orange-400/30"
                  >
                    <span className="text-white font-extrabold text-lg tracking-wide drop-shadow-lg group-hover/btn:text-orange-100 transition-colors">
                      Join the Movement
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* About the Opportunity section */}
          <section id="about-opportunity" className="py-12 sm:py-16 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
              <div className="text-center mb-8 sm:mb-10">
                <h2 className="text-2xl sm:text-3xl font-bold text-white">
                  About the Opportunity
                </h2>
                <p className="text-gray-300 mt-2 max-w-2xl mx-auto text-sm sm:text-base">
                  Discover the four pillars that drive successful vitamin store
                  businesses.
                </p>
              </div>

              <div className="opportunity-cards-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                <div className="opportunity-card group p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-blue-900/40 to-blue-800/30 border border-blue-500/20 shadow-xl hover:shadow-2xl hover:shadow-blue-500/10 text-center transition-all duration-300 hover:scale-[1.03] hover:-translate-y-1 backdrop-blur-md">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg group-hover:shadow-blue-500/50 transition-shadow">
                    <Settings className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-3 group-hover:text-blue-200 transition-colors">
                    System
                  </h3>
                  <p className="text-sm sm:text-base text-gray-300 group-hover:text-gray-200 transition-colors leading-relaxed">
                    Remove guesswork with repeatable operations that deliver
                    consistent results every time.
                  </p>
                  <p className="text-sm sm:text-base text-gray-300 group-hover:text-gray-200 transition-colors mt-3 leading-relaxed">
                    Step-by-step playbooks, clear SOPs, and checklists your
                    staff can follow so quality and execution never depend on
                    memory.
                  </p>
                </div>

                <div className="opportunity-card group p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-green-900/40 to-green-800/30 border border-green-500/20 shadow-xl hover:shadow-2xl hover:shadow-green-500/10 text-center transition-all duration-300 hover:scale-[1.03] hover:-translate-y-1 backdrop-blur-md">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg group-hover:shadow-green-500/50 transition-shadow">
                    <Zap className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-3 group-hover:text-green-200 transition-colors">
                    Growth
                  </h3>
                  <p className="text-sm sm:text-base text-gray-300 group-hover:text-gray-200 transition-colors leading-relaxed">
                    Scalable marketing and sales strategies to grow your
                    customer base and increase revenue predictably.
                  </p>
                  <p className="text-sm sm:text-base text-gray-300 group-hover:text-gray-200 transition-colors mt-3 leading-relaxed">
                    Proven acquisition and retention playbooks — local ads,
                    repeat-customer funnels, and upsell sequences tuned for
                    supplement retail.
                  </p>
                </div>

                <div className="opportunity-card group p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-purple-900/40 to-purple-800/30 border border-purple-500/20 shadow-xl hover:shadow-2xl hover:shadow-purple-500/10 text-center transition-all duration-300 hover:scale-[1.03] hover:-translate-y-1 backdrop-blur-md">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:shadow-purple-500/50 transition-shadow">
                    <Briefcase className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-3 group-hover:text-purple-200 transition-colors">
                    Strategy
                  </h3>
                  <p className="text-sm sm:text-base text-gray-300 group-hover:text-gray-200 transition-colors leading-relaxed">
                    Clear positioning and go-to-market plans that make your
                    wellness brand stand out and attract loyal customers.
                  </p>
                  <p className="text-sm sm:text-base text-gray-300 group-hover:text-gray-200 transition-colors mt-3 leading-relaxed">
                    Brand messaging, product mix, and pricing guidance that
                    helps you win the right customers and improve margins.
                  </p>
                </div>

                <div className="opportunity-card group p-6 sm:p-8 rounded-xl bg-gradient-to-br from-orange-900/30 to-orange-800/20 border border-orange-500/30 shadow-lg hover:shadow-2xl hover:shadow-orange-500/20 text-center transition-all duration-300 hover:scale-105 hover:-translate-y-2 backdrop-blur-sm">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg group-hover:shadow-orange-500/50 transition-shadow">
                    <Shield className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-3 group-hover:text-orange-200 transition-colors">
                    Legacy
                  </h3>
                  <p className="text-sm sm:text-base text-gray-300 group-hover:text-gray-200 transition-colors leading-relaxed">
                    Build a sustainable business that supports your family today
                    and creates generational wealth tomorrow.
                  </p>
                  <p className="text-sm sm:text-base text-gray-300 group-hover:text-gray-200 transition-colors mt-3 leading-relaxed">
                    We focus on profitability, predictable cash flow, and
                    repeatable operations so your store becomes a real financial
                    asset.
                  </p>
                </div>
              </div>

              {/* Visuals section */}
              <div className="mt-8 sm:mt-12 text-center">
                <h3 className="text-xl sm:text-2xl font-bold text-white mb-4 sm:mb-6">
                  Real Results from Real Stores
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 mb-4">
                  Real stores, measurable outcomes — inventory that sells,
                  trusted products, and customers who return.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                  <div className="group rounded-xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-blue-500/20 transition-all duration-300 hover:scale-105">
                    <img
                      src="/store-shelves.jpg"
                      alt="Store shelves"
                      className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => (e.target.style.display = "none")}
                    />
                    <div className="p-6 bg-gradient-to-br from-blue-900/90 to-purple-900/90 backdrop-blur-sm border-t border-blue-500/30">
                      <div className="flex items-center mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mr-4 shadow-lg group-hover:shadow-blue-500/50 transition-shadow">
                          <Briefcase className="w-6 h-6 text-white" />
                        </div>
                        <h4 className="text-lg font-bold text-white group-hover:text-blue-200 transition-colors">
                          Premium Inventory
                        </h4>
                      </div>
                      <p className="text-sm text-gray-200 leading-relaxed group-hover:text-gray-100 transition-colors">
                        Well-stocked shelves filled with top-tier supplements
                        that customers actively seek and purchase with
                        confidence.
                      </p>
                    </div>
                  </div>
                  <div className="group rounded-xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-green-500/20 transition-all duration-300 hover:scale-105">
                    <img
                      src="/products.jpg"
                      alt="Products"
                      className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => (e.target.style.display = "none")}
                    />
                    <div className="p-6 bg-gradient-to-br from-green-900/90 to-teal-900/90 backdrop-blur-sm border-t border-green-500/30">
                      <div className="flex items-center mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mr-4 shadow-lg group-hover:shadow-green-500/50 transition-shadow">
                          <Shield className="w-6 h-6 text-white" />
                        </div>
                        <h4 className="text-lg font-bold text-white group-hover:text-green-200 transition-colors">
                          Trusted Quality
                        </h4>
                      </div>
                      <p className="text-sm text-gray-200 leading-relaxed group-hover:text-gray-100 transition-colors">
                        Premium-grade products backed by rigorous testing and
                        certifications that build lasting customer confidence
                        and loyalty.
                      </p>
                    </div>
                  </div>
                  <div className="group rounded-xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-orange-500/20 transition-all duration-300 hover:scale-105">
                    <img
                      src="/happy-customers.jpg"
                      alt="Happy customers"
                      className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => (e.target.style.display = "none")}
                    />
                    <div className="p-6 bg-gradient-to-br from-orange-900/90 to-red-900/90 backdrop-blur-sm border-t border-orange-500/30">
                      <div className="flex items-center mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center mr-4 shadow-lg group-hover:shadow-orange-500/50 transition-shadow">
                          <Users className="w-6 h-6 text-white" />
                        </div>
                        <h4 className="text-lg font-bold text-white group-hover:text-orange-200 transition-colors">
                          Loyal Customer Base
                        </h4>
                      </div>
                      <p className="text-sm text-gray-200 leading-relaxed group-hover:text-gray-100 transition-colors">
                        A thriving community of satisfied customers who return
                        monthly, refer friends, and become your strongest
                        advocates.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Case Study/Story Block */}
          <section id="case-study" className="py-12 sm:py-16 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
              <div className="text-center mb-8 sm:mb-10">
                <h2 className="text-2xl sm:text-3xl font-bold text-white">
                  Ray's Story: From Family Support to Business Success
                </h2>
                <p className="text-gray-300 mt-2 max-w-2xl mx-auto text-sm sm:text-base">
                  How helping my mom launch vitamin stores turned into a proven
                  system for entrepreneurs everywhere.
                </p>
              </div>

              <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                <div className="space-y-4 sm:space-y-6 order-2 lg:order-1">
                  <div className="space-y-3 sm:space-y-4">
                    <h3 className="text-xl sm:text-2xl font-semibold text-white">
                      The Beginning
                    </h3>
                    <p className="text-gray-300 leading-relaxed text-sm sm:text-base">
                      It all started when my mom wanted to open her first
                      vitamin store. She had the passion for health and
                      wellness, but lacked the business know-how. I helped her
                      navigate the complexities of store setup, inventory
                      management, and customer acquisition.
                    </p>
                  </div>

                  <div className="space-y-3 sm:space-y-4">
                    <h3 className="text-xl sm:text-2xl font-semibold text-white">
                      The Breakthrough
                    </h3>
                    <p className="text-gray-300 leading-relaxed text-sm sm:text-base">
                      What began as family support evolved into a systematic
                      approach that not only made her store profitable within 6
                      months, but also attracted other family members and
                      friends who wanted to replicate the success.
                    </p>
                  </div>

                  <div className="space-y-3 sm:space-y-4">
                    <h3 className="text-xl sm:text-2xl font-semibold text-white">
                      The Mission
                    </h3>
                    <p className="text-gray-300 leading-relaxed text-sm sm:text-base">
                      Today, I've helped dozens of entrepreneurs launch
                      successful vitamin stores using the same proven systems.
                      Each store becomes not just a business, but a legacy that
                      supports families and promotes healthier communities.
                    </p>
                  </div>

                  <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-4 sm:p-6">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-orange-600 flex items-center justify-center overflow-hidden relative">
                        <span className="text-white font-bold text-base sm:text-lg">
                          R
                        </span>
                        <img
                          src="/selfie.jpg"
                          alt="Ray Thompson"
                          className="absolute inset-0 w-full h-full object-cover"
                          onError={(e) => (e.target.style.display = "none")}
                        />
                      </div>
                      <div>
                        <div className="text-white font-semibold text-sm sm:text-base">
                          Ray Thompson
                        </div>
                        <div className="text-gray-400 text-xs sm:text-sm">
                          Founder, rayOne
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-300 italic text-sm sm:text-base">
                      "Every successful store I've helped launch started with
                      the same foundation: clear systems, strategic growth
                      planning, smart positioning, and a focus on building
                      something that lasts."
                    </p>
                  </div>
                </div>

                <div className="relative order-1 lg:order-2">
                  {/* Video or Image */}
                  <div className="relative rounded-2xl overflow-hidden shadow-2xl max-w-lg mx-auto lg:mx-0">
                    <img
                      src="/Story.jpg"
                      alt="Ray's story - Business success"
                      className="w-full h-[400px] sm:h-[500px] lg:h-[620px] object-cover block"
                      onError={(e) => (e.target.style.display = "none")}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                    <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 text-white">
                      <h4 className="text-lg sm:text-xl font-semibold mb-2">
                        Real Results from Real Stores
                      </h4>
                      <p className="text-xs sm:text-sm text-gray-200 mb-3 sm:mb-4 font-medium">
                        Premium inventory management with products that
                        consistently deliver results and drive repeat sales.
                      </p>
                      <div className="space-y-2">
                        <p className="text-xs sm:text-sm text-gray-200 flex items-start">
                          <span className="text-green-400 mr-2 sm:mr-3 text-sm sm:text-lg mt-0.5">
                            ✓
                          </span>
                          <span>
                            Scientifically-backed supplements with proven
                            efficacy and customer satisfaction ratings
                          </span>
                        </p>
                        <p className="text-xs sm:text-sm text-gray-200 flex items-start">
                          <span className="text-green-400 mr-2 sm:mr-3 text-sm sm:text-lg mt-0.5">
                            ✓
                          </span>
                          <span>
                            Established customer relationships that generate
                            consistent monthly revenue and referrals
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Meet the Mastermind Section */}
          <section
            id="meet-mastermind"
            className="py-12 sm:py-16 text-white relative"
          >
            {/* Background Grid Pattern */}
            <div className="absolute inset-0">
              <svg
                width="100%"
                height="100%"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <pattern
                    id="grid-mastermind"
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
                  <radialGradient
                    id="centerGlow-mastermind"
                    cx="50%"
                    cy="50%"
                    r="50%"
                  >
                    <stop offset="0%" stopColor="rgba(255,255,255,0.15)" />
                    <stop offset="30%" stopColor="rgba(255,255,255,0.08)" />
                    <stop offset="70%" stopColor="rgba(255,255,255,0.03)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                  </radialGradient>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid-mastermind)" />
                <rect
                  width="100%"
                  height="100%"
                  fill="url(#centerGlow-mastermind)"
                />
              </svg>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
              {/* Header */}
              <div className="text-center mb-12">
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-8">
                  The Visionary Behind
                  <br />
                  Ray's Healthy Living
                </h2>

                {/* Profile Photo */}
                <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full overflow-hidden mx-auto mb-6 border-4 border-orange-500 shadow-2xl">
                  <img
                    src="/selfie.jpg"
                    alt="Rayman Khan"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.nextElementSibling.style.display = "flex";
                    }}
                  />
                  <div
                    className="w-full h-full bg-orange-600 flex items-center justify-center"
                    style={{ display: "none" }}
                  >
                    <span className="text-white font-bold text-4xl">R</span>
                  </div>
                </div>

                {/* Name and Title */}
                <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                  Rayman Khan
                </h3>
                <p className="text-lg text-gray-300 mb-1">
                  Founder & Visionary, Ray's Healthy Living
                </p>
                <p className="text-base text-gray-400 mb-6">
                  Architect of the Vitamin Store Ownership System
                </p>

                {/* Learn More About the Mastermind Button */}
                <button
                  onClick={() => navigate("/rayman")}
                  className="group relative inline-flex items-center justify-center px-8 py-3 text-lg font-semibold text-white bg-gradient-to-r from-orange-500 to-red-500 rounded-full shadow-2xl hover:shadow-orange-500/25 transition-all duration-300 hover:scale-105 active:scale-95 overflow-hidden"
                  style={{ zIndex: 9999999999 }}
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-orange-600 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                  <span className="relative flex items-center">
                    Learn More About the Mastermind
                    <svg
                      className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform duration-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M17 8l4 4m0 0l-4 4m4-4H3"
                      />
                    </svg>
                  </span>
                </button>
              </div>

              {/* Four Key Areas Grid */}
              <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                {/* Decorative arrows from Mastermind down to two cards (hidden on small screens) */}
                <div
                  className="absolute inset-0 hidden md:block pointer-events-none z-0"
                  style={{ top: "-120px", height: "calc(100% + 120px)" }}
                >
                  <svg
                    width="100%"
                    height="100%"
                    viewBox="0 0 1000 520"
                    preserveAspectRatio="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      {/* make marker a bit larger and position ref closer to tip */}
                      <marker
                        id="arrowhead"
                        markerWidth="14"
                        markerHeight="12"
                        refX="13"
                        refY="6"
                        orient="auto"
                        markerUnits="userSpaceOnUse"
                      >
                        {/* triangle arrow where the tip (13,6) maps to the path endpoint */}
                        <polygon points="0 0, 14 6, 0 12" fill="#F97316" />
                      </marker>
                    </defs>
                    {/* Left curved arrow: raised even further upward */}
                    <path
                      d="M500 0 C500 60, 320 100, 300 120"
                      stroke="#F97316"
                      strokeWidth="4"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.98"
                    />
                    {/* tiny transparent extension to push the marker tip slightly forward for visual alignment */}
                    <path
                      d="M300 120 L296 116"
                      stroke="none"
                      strokeWidth="0"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      markerEnd="url(#arrowhead)"
                    />
                    {/* Right curved arrow: raised even further upward */}
                    <path
                      d="M500 0 C500 60, 680 100, 700 120"
                      stroke="#F97316"
                      strokeWidth="4"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.98"
                    />
                    {/* tiny transparent extension to push the marker tip slightly forward for visual alignment */}
                    <path
                      d="M700 120 L704 116"
                      stroke="none"
                      strokeWidth="0"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      markerEnd="url(#arrowhead)"
                    />
                    {/* Short vertical ticks aligned to top edge of cards (moved up further) */}
                    <line
                      x1="300"
                      y1="110"
                      x2="300"
                      y2="120"
                      stroke="#F97316"
                      strokeWidth="2"
                      opacity="0.98"
                    />
                    <line
                      x1="700"
                      y1="110"
                      x2="700"
                      y2="120"
                      stroke="#F97316"
                      strokeWidth="2"
                      opacity="0.98"
                    />
                  </svg>
                </div>

                {/* Connecting Lines (kept for compatibility) */}
                <div className="absolute inset-0 hidden md:block pointer-events-none">
                  {/* Vertical line from Operations down */}
                  <div className="absolute left-1/4 top-1/2 w-px h-16 bg-orange-400 transform -translate-x-1/2 -translate-y-8">
                    {/* Downward arrow */}
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2">
                      <svg
                        className="w-3 h-3 text-orange-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 3a1 1 0 011 1v10.586l3.293-3.293a1 1 0 111.414 1.414l-5 5a1 1 0 01-1.414 0l-5-5a1 1 0 111.414-1.414L9 14.586V4a1 1 0 011-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  </div>
                  {/* Vertical line from Marketing down */}
                  <div className="absolute right-1/4 top-1/2 w-px h-16 bg-orange-400 transform translate-x-1/2 -translate-y-8">
                    {/* Downward arrow */}
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2">
                      <svg
                        className="w-3 h-3 text-orange-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 3a1 1 0 011 1v10.586l3.293-3.293a1 1 0 111.414 1.414l-5 5a1 1 0 01-1.414 0l-5-5a1 1 0 111.414-1.414L9 14.586V4a1 1 0 011-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Operations & Logistics */}
                <div className="text-center p-6 bg-gray-800/50 rounded-lg border border-gray-700 relative z-10">
                  <h4 className="text-xl font-bold text-orange-400 mb-4">
                    Operations
                    <br />& Logistics
                  </h4>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    A proven framework for store flow, shelving, and precision
                    in retail
                  </p>
                </div>

                {/* Marketing & Growth */}
                <div className="text-center p-6 bg-gray-800/50 rounded-lg border border-gray-700 relative z-10">
                  <h4 className="text-xl font-bold text-orange-400 mb-4">
                    Marketing
                    <br />& Growth
                  </h4>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    Community-driven strategies that connect your store with
                    customers
                  </p>
                </div>

                {/* Financial & Compliance */}
                <div className="text-center p-6 bg-gray-800/50 rounded-lg border border-gray-700 relative z-10">
                  <h4 className="text-xl font-bold text-orange-400 mb-4">
                    Financial &<br />
                    Compliance
                  </h4>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    Built-in guidance for structure, reporting, and confidence
                    in management
                  </p>
                </div>

                {/* Retail Systems & Technology */}
                <div className="text-center p-6 bg-gray-800/50 rounded-lg border border-gray-700 relative z-10">
                  <h4 className="text-xl font-bold text-orange-400 mb-4">
                    Retail Systems
                    <br />& Technology
                  </h4>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    POS integrations, automation, and tools to keep your store
                    ahead
                  </p>
                </div>
              </div>

              {/* Bottom Message */}
              <div className="text-center">
                <p className="text-lg font-semibold text-white mb-4">
                  When you choose Ray's Healthy Living, you're choosing a
                  system,
                  <br />
                  not just a store.
                </p>
                <p className="text-gray-300 text-sm leading-relaxed max-w-3xl mx-auto">
                  Every process has been tested and refined by Ray to help you
                  succeed with profitable store, a lasting business, and a
                  healthier community.
                </p>
              </div>
            </div>
          </section>

          {/* What They Get */}
          <section id="what-they-get" className="py-12 sm:py-16 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
              <div className="text-center mb-8 sm:mb-10">
                <h2 className="text-2xl sm:text-3xl font-bold text-white">
                  What You Get When You Join
                </h2>
                <p className="text-gray-300 mt-2 max-w-2xl mx-auto text-sm sm:text-base">
                  Exclusive resources and ongoing support to accelerate your
                  vitamin store success.
                </p>
              </div>

              <div className="what-they-get-container grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                <div className="what-they-get-card text-center p-4 sm:p-6 rounded-lg bg-gray-900/50 border border-gray-800">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 rounded-full bg-blue-600 flex items-center justify-center">
                    <FileText className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-white mb-3">
                    System for Stress Free Ownership
                  </h3>
                  <p className="text-gray-300 mb-4 text-sm sm:text-base">
                    Every successful vitamin store is more than shelves and
                    supplements—it is a system. The most common reason
                    independent store owners burn out is not because they lack
                    passion for health.
                  </p>
                  <button
                    onClick={() => {
                      try {
                        window.dispatchEvent(
                          new CustomEvent("openManualModal")
                        );
                      } catch (err) {
                        const ev = document.createEvent("Event");
                        ev.initEvent("openManualModal", true, true);
                        window.dispatchEvent(ev);
                      }
                    }}
                    className="px-6 py-2 rounded-full bg-orange-600 text-white font-medium hover:bg-orange-700 transition-colors"
                  >
                    Download PDF
                  </button>
                </div>

                <div className="what-they-get-card text-center p-4 sm:p-6 rounded-lg bg-gray-900/50 border border-gray-800">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 rounded-full bg-green-600 flex items-center justify-center">
                    <Download className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-white mb-3">
                    Weekly Newsletter
                  </h3>
                  <p className="text-gray-300 mb-4 text-sm sm:text-base">
                    Get weekly insights, success stories, and actionable tips
                    delivered straight to your inbox.
                  </p>
                  <div className="text-sm text-gray-400">
                    <Check className="w-4 h-4 inline mr-2" />
                    Industry trends & analysis
                    <br />
                    <Check className="w-4 h-4 inline mr-2" />
                    Success case studies
                    <br />
                    <Check className="w-4 h-4 inline mr-2" />
                    Exclusive strategies
                  </div>
                </div>

                <div className="what-they-get-card text-center p-4 sm:p-6 rounded-lg bg-gray-900/50 border border-gray-800">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 rounded-full bg-purple-600 flex items-center justify-center">
                    <Headphones className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-white mb-3">
                    Webinar Invitations
                  </h3>
                  <p className="text-gray-300 mb-4 text-sm sm:text-base">
                    Exclusive access to live webinars with industry experts and
                    successful store owners.
                  </p>
                  <div className="text-sm text-gray-400">
                    <Check className="w-4 h-4 inline mr-2" />
                    Live Q&A sessions
                    <br />
                    <Check className="w-4 h-4 inline mr-2" />
                    Expert interviews
                    <br />
                    <Check className="w-4 h-4 inline mr-2" />
                    Strategy workshops
                  </div>
                </div>
              </div>

              {/* Stats Section - Matching the provided image design */}
              <div className="mt-8 sm:mt-12">
                <div className="text-center mb-8">
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4">
                    Be part of the movement that's
                    <br />
                    shaping the future of wellness retail.
                  </h3>
                  <p className="text-base sm:text-lg text-orange-300 mb-8 max-w-4xl mx-auto leading-relaxed">
                    Be among the first entrepreneurs to experience the RayOne
                    System — a<br className="hidden sm:block" />
                    next-generation platform designed to transform how wellness
                    <br className="hidden sm:block" />
                    stores launch, grow, and thrive
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 max-w-6xl mx-auto">
                  {/* 10K Entrepreneurs */}
                  <div className="text-center group">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-orange-500/20 to-orange-600/10 border border-orange-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg
                        className="w-10 h-10 sm:w-12 sm:h-12 text-orange-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                    </div>
                    <div className="text-4xl sm:text-5xl lg:text-6xl font-bold text-orange-400 mb-2">
                      10K
                    </div>
                    <div className="text-lg sm:text-xl font-semibold text-white mb-2">
                      Entrepreneurs
                    </div>
                    <div className="text-sm text-gray-300">
                      Our long-term vision
                    </div>
                  </div>

                  {/* 500 Stores */}
                  <div className="text-center group">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-orange-500/20 to-orange-600/10 border border-orange-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg
                        className="w-10 h-10 sm:w-12 sm:h-12 text-orange-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                        />
                      </svg>
                    </div>
                    <div className="text-4xl sm:text-5xl lg:text-6xl font-bold text-orange-400 mb-2">
                      500
                    </div>
                    <div className="text-lg sm:text-xl font-semibold text-white mb-2">
                      Stores
                    </div>
                    <div className="text-sm text-gray-300">
                      The path we're building
                    </div>
                  </div>

                  {/* $50M+ in Growth */}
                  <div className="text-center group">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-orange-500/20 to-orange-600/10 border border-orange-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg
                        className="w-10 h-10 sm:w-12 sm:h-12 text-orange-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                        />
                      </svg>
                    </div>
                    <div className="text-4xl sm:text-5xl lg:text-6xl font-bold text-orange-400 mb-2">
                      $50M+
                    </div>
                    <div className="text-lg sm:text-xl font-semibold text-white mb-2">
                      in Growth
                    </div>
                    <div className="text-sm text-gray-300">
                      Our bold goal for the future
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Market Opportunity */}
          <section
            id="market-opportunity"
            className="py-12 sm:py-16 lg:py-20 text-white"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
              <div className="text-center mb-8 sm:mb-10">
                <h2 className="text-2xl sm:text-3xl font-bold text-white">
                  The Supplement Industry Boom
                </h2>
                <p className="text-gray-300 mt-2 max-w-2xl mx-auto text-sm sm:text-base">
                  Why now is the perfect time to start your vitamin store
                  business.
                </p>
              </div>

              <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center mb-8 sm:mb-12">
                <div className="space-y-6 sm:space-y-8">
                  <div className="market-stats-container grid grid-cols-2 gap-3 sm:gap-6">
                    <div className="market-stat-card text-center p-3 sm:p-6 rounded-lg bg-gray-900/50 border border-gray-800">
                      <div className="text-xl sm:text-3xl font-bold text-orange-400 mb-1 sm:mb-2">
                        $72B+
                      </div>
                      <div className="text-xs sm:text-sm text-gray-300">
                        US Market Size (2025)
                      </div>
                    </div>
                    <div className="market-stat-card text-center p-3 sm:p-6 rounded-lg bg-gray-900/50 border border-gray-800">
                      <div className="text-xl sm:text-3xl font-bold text-green-400 mb-1 sm:mb-2">
                        6.5–7%
                      </div>
                      <div className="text-xs sm:text-sm text-gray-300">
                        Annual Growth Rate
                      </div>
                    </div>
                    <div className="market-stat-card text-center p-3 sm:p-6 rounded-lg bg-gray-900/50 border border-gray-800">
                      <div className="text-xl sm:text-3xl font-bold text-blue-400 mb-1 sm:mb-2">
                        77%
                      </div>
                      <div className="text-xs sm:text-sm text-gray-300">
                        Americans Take Supplements
                      </div>
                    </div>
                    <div className="market-stat-card text-center p-3 sm:p-6 rounded-lg bg-gray-900/50 border border-gray-800">
                      <div className="text-xl sm:text-3xl font-bold text-purple-400 mb-1 sm:mb-2">
                        $705B
                      </div>
                      <div className="text-xs sm:text-sm text-gray-300">
                        Global Market (2030)
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 sm:space-y-4">
                    <h3 className="text-lg sm:text-xl font-semibold text-white">
                      Key Industry Trends
                    </h3>
                    <ul className="space-y-2 sm:space-y-3 text-gray-300 text-sm sm:text-base">
                      <li className="flex items-start">
                        <svg
                          className="w-4 h-4 sm:w-5 sm:h-5 text-green-400 mr-2 sm:mr-3 mt-0.5 flex-shrink-0"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            stroke="currentColor"
                            strokeWidth="2"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>
                          Increasing consumer focus on preventive health
                        </span>
                      </li>
                      <li className="flex items-start">
                        <svg
                          className="w-4 h-4 sm:w-5 sm:h-5 text-green-400 mr-2 sm:mr-3 mt-0.5 flex-shrink-0"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M12 2l3.09 6.26L22 9l-5 4.87L18.18 20 12 16.77 5.82 20 7 13.87 2 9l6.91-.74L12 2z" />
                        </svg>
                        <span>
                          Rising demand for natural and organic supplements
                        </span>
                      </li>
                      <li className="flex items-start">
                        <svg
                          className="w-4 h-4 sm:w-5 sm:h-5 text-green-400 mr-2 sm:mr-3 mt-0.5 flex-shrink-0"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17M17 13v4a2 2 0 01-2 2H9a2 2 0 01-2-2v-4m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01"
                            stroke="currentColor"
                            strokeWidth="2"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>
                          Growth of e-commerce and direct-to-consumer models
                        </span>
                      </li>
                      <li className="flex items-start">
                        <svg
                          className="w-4 h-4 sm:w-5 sm:h-5 text-green-400 mr-2 sm:mr-3 mt-0.5 flex-shrink-0"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span>
                          Expansion of personalized nutrition solutions
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="relative">
                  {/* Market Growth Chart */}
                  <div className="relative rounded-lg overflow-hidden bg-gray-900/50 border border-gray-800 p-3 sm:p-6 mb-4">
                    <div className="text-left">
                      <h4 className="text-lg font-bold text-white mb-1">
                        Nutritional Supplements Market
                      </h4>
                      <p className="text-sm text-gray-300 mb-6">
                        Size, by Region, 2018 - 2030
                      </p>

                      {/* Chart */}
                      <div className="relative h-48 sm:h-64 md:h-80">
                        <style>{`
                          .chart-scroll { 
                            -ms-overflow-style: none; 
                            scrollbar-width: none; 
                            -webkit-overflow-scrolling: touch;
                          } 
                          .chart-scroll::-webkit-scrollbar { 
                            display: none; 
                          }
                        `}</style>
                        {/* Y-axis labels */}
                        <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-300 pr-2 hidden sm:flex">
                          <span>800B</span>
                          <span>600B</span>
                          <span>400B</span>
                          <span>200B</span>
                          <span>0B</span>
                        </div>

                        {/* Chart area: horizontal scroll on mobile, flex on desktop */}
                        <div className="ml-0 sm:ml-12 h-full pb-4 overflow-hidden">
                          <div
                            className="flex items-end gap-1 sm:gap-2 chart-scroll overflow-x-auto pb-1"
                            style={{
                              width: "100%",
                              maxWidth: "100%",
                              minWidth: "fit-content",
                            }}
                          >
                            {[
                              {
                                year: "2018",
                                total: 320,
                                na: 96,
                                eu: 32,
                                ap: 128,
                                la: 48,
                                mea: 16,
                              },
                              {
                                year: "2019",
                                total: 340,
                                na: 102,
                                eu: 34,
                                ap: 136,
                                la: 51,
                                mea: 17,
                              },
                              {
                                year: "2020",
                                total: 360,
                                na: 108,
                                eu: 36,
                                ap: 144,
                                la: 54,
                                mea: 18,
                              },
                              {
                                year: "2021",
                                total: 380,
                                na: 114,
                                eu: 38,
                                ap: 152,
                                la: 57,
                                mea: 19,
                              },
                              {
                                year: "2022",
                                total: 420,
                                na: 126,
                                eu: 42,
                                ap: 168,
                                la: 63,
                                mea: 21,
                              },
                              {
                                year: "2023",
                                total: 450,
                                na: 135,
                                eu: 45,
                                ap: 180,
                                la: 67.5,
                                mea: 22.5,
                              },
                              {
                                year: "2024",
                                total: 485.6,
                                na: 145.7,
                                eu: 48.6,
                                ap: 194.2,
                                la: 72.8,
                                mea: 24.3,
                                label: "$485.6B",
                              },
                              {
                                year: "2025",
                                total: 516,
                                na: 154.8,
                                eu: 51.6,
                                ap: 206.4,
                                la: 77.4,
                                mea: 25.8,
                                label: "$516.0B",
                              },
                              {
                                year: "2026",
                                total: 540,
                                na: 162,
                                eu: 54,
                                ap: 216,
                                la: 81,
                                mea: 27,
                              },
                              {
                                year: "2027",
                                total: 580,
                                na: 174,
                                eu: 58,
                                ap: 232,
                                la: 87,
                                mea: 29,
                              },
                              {
                                year: "2028",
                                total: 620,
                                na: 186,
                                eu: 62,
                                ap: 248,
                                la: 93,
                                mea: 31,
                              },
                              {
                                year: "2029",
                                total: 660,
                                na: 198,
                                eu: 66,
                                ap: 264,
                                la: 99,
                                mea: 33,
                              },
                              {
                                year: "2030",
                                total: 704.3,
                                na: 211.3,
                                eu: 70.4,
                                ap: 281.7,
                                la: 105.6,
                                mea: 35.3,
                                label: "$704.3B",
                              },
                            ].map((data, index) => {
                              const maxHeight =
                                window.innerWidth < 640
                                  ? 160
                                  : window.innerWidth < 768
                                  ? 200
                                  : 240;
                              const barHeight = (data.total / 800) * maxHeight;
                              return (
                                <div
                                  key={data.year}
                                  className="flex-shrink-0 w-8 sm:w-6 md:w-8 lg:w-12 flex flex-col items-center mx-0.5 sm:mx-1"
                                >
                                  {/* Value label */}
                                  {data.label && (
                                    <div className="text-xs font-semibold text-white mb-1 sm:mb-2">
                                      {data.label}
                                    </div>
                                  )}

                                  {/* Stacked bar */}
                                  <div
                                    className="w-full relative rounded-t-sm"
                                    style={{ height: `${barHeight}px` }}
                                  >
                                    {/* North America - Dark purple (bottom) */}
                                    <div
                                      className="absolute bottom-0 w-full"
                                      style={{
                                        height: `${
                                          (data.na / data.total) * barHeight
                                        }px`,
                                        backgroundColor: "#2d1b69",
                                      }}
                                    ></div>
                                    {/* Europe - Teal blue */}
                                    <div
                                      className="absolute w-full"
                                      style={{
                                        bottom: `${
                                          (data.na / data.total) * barHeight
                                        }px`,
                                        height: `${
                                          (data.eu / data.total) * barHeight
                                        }px`,
                                        backgroundColor: "#0891b2",
                                      }}
                                    ></div>
                                    {/* Asia Pacific - Light blue */}
                                    <div
                                      className="absolute w-full"
                                      style={{
                                        bottom: `${
                                          ((data.na + data.eu) / data.total) *
                                          barHeight
                                        }px`,
                                        height: `${
                                          (data.ap / data.total) * barHeight
                                        }px`,
                                        backgroundColor: "#67e8f9",
                                      }}
                                    ></div>
                                    {/* Latin America - Light purple */}
                                    <div
                                      className="absolute w-full"
                                      style={{
                                        bottom: `${
                                          ((data.na + data.eu + data.ap) /
                                            data.total) *
                                          barHeight
                                        }px`,
                                        height: `${
                                          (data.la / data.total) * barHeight
                                        }px`,
                                        backgroundColor: "#d8b4fe",
                                      }}
                                    ></div>
                                    {/* MEA - Purple (top) */}
                                    <div
                                      className="absolute w-full rounded-t-sm"
                                      style={{
                                        bottom: `${
                                          ((data.na +
                                            data.eu +
                                            data.ap +
                                            data.la) /
                                            data.total) *
                                          barHeight
                                        }px`,
                                        height: `${
                                          (data.mea / data.total) * barHeight
                                        }px`,
                                        backgroundColor: "#9333ea",
                                      }}
                                    ></div>
                                  </div>

                                  {/* Year label */}
                                  <div className="text-xs text-gray-300 mt-1 sm:mt-2">
                                    {data.year}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Legend */}
                      <div className="flex flex-wrap justify-center gap-4 mt-4 text-xs">
                        <div className="flex items-center gap-1">
                          <div
                            className="w-3 h-3"
                            style={{ backgroundColor: "#9333ea" }}
                          ></div>
                          <span className="text-gray-300">MEA</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div
                            className="w-3 h-3"
                            style={{ backgroundColor: "#d8b4fe" }}
                          ></div>
                          <span className="text-gray-300">Latin America</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div
                            className="w-3 h-3"
                            style={{ backgroundColor: "#67e8f9" }}
                          ></div>
                          <span className="text-gray-300">Asia Pacific</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div
                            className="w-3 h-3"
                            style={{ backgroundColor: "#0891b2" }}
                          ></div>
                          <span className="text-gray-300">Europe</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div
                            className="w-3 h-3"
                            style={{ backgroundColor: "#2d1b69" }}
                          ></div>
                          <span className="text-gray-300">North America</span>
                        </div>
                      </div>

                      <div className="mt-4 text-xs text-gray-400">
                        *Projected growth based on industry reports
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Market Summary */}
              <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-6 mb-8">
                <h3 className="text-xl font-bold text-white mb-4">
                  Nutritional Supplements Market Summary
                </h3>
                <p className="text-gray-300 mb-6 leading-relaxed">
                  The global nutritional supplements market size was estimated
                  at USD 485.62 billion in 2024 and is projected to reach USD
                  704.28 billion by 2030, growing at a CAGR of 6.42% from 2025
                  to 2030. The increasing focus on health has greatly
                  contributed to the market's growth.
                </p>

                {/* Key Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 bg-gray-800/50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-400">
                      $485.62B
                    </div>
                    <div className="text-xs text-gray-400">
                      2024 Market Size
                    </div>
                  </div>
                  <div className="text-center p-4 bg-gray-800/50 rounded-lg">
                    <div className="text-2xl font-bold text-green-400">
                      $704.28B
                    </div>
                    <div className="text-xs text-gray-400">2030 Projected</div>
                  </div>
                  <div className="text-center p-4 bg-gray-800/50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-400">
                      6.42%
                    </div>
                    <div className="text-xs text-gray-400">
                      CAGR (2025-2030)
                    </div>
                  </div>
                  <div className="text-center p-4 bg-gray-800/50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-400">
                      39.63%
                    </div>
                    <div className="text-xs text-gray-400">
                      Asia Pacific Share
                    </div>
                  </div>
                </div>

                {/* Key Insights */}
                <div className="space-y-3">
                  <h4 className="text-lg font-semibold text-white">
                    Key Market Trends & Insights
                  </h4>
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li className="flex items-start">
                      <svg
                        className="w-4 h-4 text-blue-400 mr-2 mt-0.5 flex-shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Asia Pacific nutritional supplements market held the
                      largest market share of 39.63% in 2024
                    </li>
                    <li className="flex items-start">
                      <svg
                        className="w-4 h-4 text-green-400 mr-2 mt-0.5 flex-shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
                      </svg>
                      Functional foods and beverages segment dominated with
                      49.76% revenue share
                    </li>
                    <li className="flex items-start">
                      <svg
                        className="w-4 h-4 text-purple-400 mr-2 mt-0.5 flex-shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Powder formulation segment led with 37.97% market share
                    </li>
                    <li className="flex items-start">
                      <svg
                        className="w-4 h-4 text-orange-400 mr-2 mt-0.5 flex-shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Adult consumer segment dominated with 51.62% revenue share
                    </li>
                  </ul>
                </div>
              </div>

              <div className="text-center">
                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                  Don't Miss This Opportunity
                </h3>
                <p className="text-gray-300 mb-4 max-w-3xl mx-auto text-sm sm:text-base">
                  With the wellness industry growing at unprecedented rates,
                  vitamin stores represent one of the most accessible and
                  profitable business opportunities available today. Our proven
                  system helps you capitalize on this growth.
                </p>
              </div>
            </div>
          </section>

          {/* Systems for Stress-Free Ownership Section */}
          <section className="py-4 sm:py-6 lg:py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
              <div className="text-center mb-4">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
                  Systems for Stress-Free Ownership
                </h2>
                <p className="text-lg text-gray-300 mb-4 max-w-4xl mx-auto">
                  Our comprehensive business systems are designed to eliminate
                  stress and maximize your success
                </p>
                <button
                  onClick={() => navigate("/systems")}
                  className="group relative inline-flex items-center justify-center px-8 py-3 text-lg font-semibold text-white bg-gradient-to-r from-orange-500 to-red-500 rounded-full shadow-2xl hover:shadow-orange-500/25 transition-all duration-300 hover:scale-105 active:scale-95 overflow-hidden"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-orange-600 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                  <span className="relative flex items-center">
                    Learn More About Our Systems
                    <svg
                      className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform duration-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M17 8l4 4m0 0l-4 4m4-4H3"
                      />
                    </svg>
                  </span>
                </button>
              </div>

              <div className="systems-cards-container grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
                {/* The Referral CPA System */}
                <div className="systems-card group cursor-pointer relative bg-gradient-to-br from-blue-500/10 to-blue-600/5 backdrop-blur-sm rounded-2xl border border-blue-500/20 p-6 shadow-xl hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-500 hover:scale-105 hover:rotate-1 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500/30 to-blue-600/20 rounded-2xl mb-6 mx-auto group-hover:scale-110 transition-transform duration-300 shadow-lg">
                      <svg
                        className="w-10 h-10 text-blue-300 group-hover:text-blue-200 transition-colors duration-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-white text-center mb-3 group-hover:text-blue-100 transition-colors duration-300">
                      The Referral CPA System
                    </h3>
                    <p className="text-sm text-blue-200 text-center group-hover:text-blue-100 transition-colors duration-300 leading-relaxed">
                      Professional accounting services you can trust for your
                      business success
                    </p>
                  </div>
                </div>

                {/* The Referral Leasing Agent System */}
                <div className="systems-card group cursor-pointer relative bg-gradient-to-br from-green-500/10 to-green-600/5 backdrop-blur-sm rounded-2xl border border-green-500/20 p-6 shadow-xl hover:shadow-2xl hover:shadow-green-500/30 transition-all duration-500 hover:scale-105 hover:-rotate-1 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500/30 to-green-600/20 rounded-2xl mb-6 mx-auto group-hover:scale-110 transition-transform duration-300 shadow-lg">
                      <svg
                        className="w-10 h-10 text-green-300 group-hover:text-green-200 transition-colors duration-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                        />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-white text-center mb-3 group-hover:text-green-100 transition-colors duration-300">
                      The Referral Leasing Agent System
                    </h3>
                    <p className="text-sm text-green-200 text-center group-hover:text-green-100 transition-colors duration-300 leading-relaxed">
                      Expert negotiation services to secure the perfect location
                      for your store
                    </p>
                  </div>
                </div>

                {/* Referral Consultation & Licensing Renewal System */}
                <div className="systems-card group cursor-pointer relative bg-gradient-to-br from-purple-500/10 to-purple-600/5 backdrop-blur-sm rounded-2xl border border-purple-500/20 p-6 shadow-xl hover:shadow-2xl hover:shadow-purple-500/30 transition-all duration-500 hover:scale-105 hover:rotate-1 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-500/30 to-purple-600/20 rounded-2xl mb-6 mx-auto group-hover:scale-110 transition-transform duration-300 shadow-lg">
                      <svg
                        className="w-10 h-10 text-purple-300 group-hover:text-purple-200 transition-colors duration-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-white text-center mb-3 group-hover:text-purple-100 transition-colors duration-300">
                      Consultation & Licensing Renewal System
                    </h3>
                    <p className="text-sm text-purple-200 text-center group-hover:text-purple-100 transition-colors duration-300 leading-relaxed">
                      Stay compliant with expert guidance and automated renewal
                      processes
                    </p>
                  </div>
                </div>

                {/* Business Insurance System */}
                <div className="systems-card group cursor-pointer relative bg-gradient-to-br from-orange-500/10 to-orange-600/5 backdrop-blur-sm rounded-2xl border border-orange-500/20 p-6 shadow-xl hover:shadow-2xl hover:shadow-orange-500/30 transition-all duration-500 hover:scale-105 hover:-rotate-1 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500/30 to-orange-600/20 rounded-2xl mb-6 mx-auto group-hover:scale-110 transition-transform duration-300 shadow-lg">
                      <svg
                        className="w-10 h-10 text-orange-300 group-hover:text-orange-200 transition-colors duration-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-white text-center mb-3 group-hover:text-orange-100 transition-colors duration-300">
                      Business Insurance System
                    </h3>
                    <p className="text-sm text-orange-200 text-center group-hover:text-orange-100 transition-colors duration-300 leading-relaxed">
                      Comprehensive protection and risk management for your
                      business
                    </p>
                  </div>
                </div>

                {/* Ray's University */}
                <div className="systems-card group cursor-pointer relative bg-gradient-to-br from-red-500/10 to-red-600/5 backdrop-blur-sm rounded-2xl border border-red-500/20 p-6 shadow-xl hover:shadow-2xl hover:shadow-red-500/30 transition-all duration-500 hover:scale-105 hover:rotate-1 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-br from-red-500/30 to-red-600/20 rounded-2xl mb-6 mx-auto group-hover:scale-110 transition-transform duration-300 shadow-lg">
                      <svg
                        className="w-10 h-10 text-red-300 group-hover:text-red-200 transition-colors duration-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                        />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-white text-center mb-3 group-hover:text-red-100 transition-colors duration-300">
                      Ray's University
                    </h3>
                    <p className="text-sm text-red-200 text-center group-hover:text-red-100 transition-colors duration-300 leading-relaxed">
                      Comprehensive training programs for business excellence
                      and growth
                    </p>
                  </div>
                </div>
              </div>

              {/* Additional Systems Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
                {/* Cleaning & Maintenance System */}
                <div className="group cursor-pointer relative bg-gradient-to-br from-teal-500/10 to-teal-600/5 backdrop-blur-sm rounded-2xl border border-teal-500/20 p-8 shadow-xl hover:shadow-2xl hover:shadow-teal-500/30 transition-all duration-500 hover:scale-105 hover:-rotate-1 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-teal-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-center w-24 h-24 bg-gradient-to-br from-teal-500/30 to-teal-600/20 rounded-2xl mb-8 mx-auto group-hover:scale-110 transition-transform duration-300 shadow-lg">
                      <svg
                        className="w-12 h-12 text-teal-300 group-hover:text-teal-200 transition-colors duration-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-white text-center mb-4 group-hover:text-teal-100 transition-colors duration-300">
                      Cleaning & Maintenance System
                    </h3>
                    <p className="text-base text-teal-200 text-center group-hover:text-teal-100 transition-colors duration-300 leading-relaxed">
                      Professional cleaning and maintenance services to keep
                      your store pristine and inviting every single day
                    </p>
                  </div>
                </div>

                {/* Stay Ahead of the Curve */}
                <div className="group cursor-pointer relative bg-gradient-to-br from-indigo-500/10 to-indigo-600/5 backdrop-blur-sm rounded-2xl border border-indigo-500/20 p-8 shadow-xl hover:shadow-2xl hover:shadow-indigo-500/30 transition-all duration-500 hover:scale-105 hover:rotate-1 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-center w-24 h-24 bg-gradient-to-br from-indigo-500/30 to-indigo-600/20 rounded-2xl mb-8 mx-auto group-hover:scale-110 transition-transform duration-300 shadow-lg">
                      <svg
                        className="w-12 h-12 text-indigo-300 group-hover:text-indigo-200 transition-colors duration-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                        />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-white text-center mb-4 group-hover:text-indigo-100 transition-colors duration-300">
                      Stay Ahead of the Curve
                    </h3>
                    <p className="text-base text-indigo-200 text-center group-hover:text-indigo-100 transition-colors duration-300 leading-relaxed">
                      Strategic innovation and market insights to ensure your
                      business thrives in an ever-evolving industry
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom Description */}
              <div className="text-center">
                <p className="text-gray-300 text-sm max-w-6xl mx-auto leading-relaxed">
                  Stress-free ownership is not an illusion; it is a design. By
                  leveraging the CPA System, Leasing Agent System, Licensing &
                  Renewal System, Business Insurance System, Ray's University,
                  and the Cleaning & Maintenance System, every store owner gains
                  confidence, consistency, and community. Ownership becomes
                  purposeful, profitable, and aligned with the mission of
                  bringing wellness to every community.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Second Lead Capture Block */}
        <section
          id="newsletter"
          className="py-12 sm:py-16 lg:py-20 text-white bg-gradient-to-r from-[#0f1112] to-[#0b0b0b]"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-12 text-center">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4">
              Stay Ahead of the Curve
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-gray-300 mb-6 sm:mb-8">
              Get weekly insights, exclusive strategies, and be the first to
              know about new opportunities in the wellness industry.
            </p>

            <div className="max-w-md mx-auto mb-8">
              <NewsletterSubscribe />
            </div>

            <div className="flex flex-col sm:flex-row justify-center items-center space-y-3 sm:space-y-0 sm:space-x-6 lg:space-x-8 text-xs sm:text-sm text-gray-400">
              <div className="flex items-center">
                <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-400 mr-2" />
                <span>No spam, ever</span>
              </div>
              <div className="flex items-center">
                <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-400 mr-2" />
                <span>Unsubscribe anytime</span>
              </div>
              <div className="flex items-center">
                <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-400 mr-2" />
                <span>Weekly value-packed content</span>
              </div>
            </div>

            <div className="mt-6 sm:mt-8 text-gray-500 text-xs sm:text-sm">
              Join 10,000+ entrepreneurs already getting ahead
            </div>
          </div>
        </section>

        {/* Conversion CTA */}
        <section
          id="book-consultation"
          className="py-12 sm:py-16 lg:py-20 text-white"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-12 text-center">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4">
              Ready to Start Your Vitamin Store?
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-gray-300 mb-6 sm:mb-8">
              Book a free 30-minute consultation call with our experts. We'll
              help you assess your opportunity and create a personalized action
              plan.
            </p>

            <div
              className="border border-gray-600 rounded-lg p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8"
              style={{ backgroundColor: "#222222" }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
                <div className="text-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 sm:mb-3 rounded-full bg-blue-600 flex items-center justify-center">
                    <Check className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <h4 className="font-semibold text-white mb-1 sm:mb-2 text-sm sm:text-base">
                    Free Consultation
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-300">
                    No cost, no obligation
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 sm:mb-3 rounded-full bg-green-600 flex items-center justify-center">
                    <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <h4 className="font-semibold text-white mb-1 sm:mb-2 text-sm sm:text-base">
                    30 Minutes
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-300">
                    Focused discussion
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 sm:mb-3 rounded-full bg-orange-600 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <h4 className="font-semibold text-white mb-1 sm:mb-2 text-sm sm:text-base">
                    Action Plan
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-300">
                    Customized next steps
                  </p>
                </div>
              </div>

              <div className="space-y-4 sm:space-y-6">
                <p className="text-xs sm:text-sm text-gray-400">
                  Please complete a short pre-qualification form to book a
                  consultation.
                </p>
                <PreQualWrapper />
              </div>
            </div>

            <p className="text-gray-400 text-xs sm:text-sm">
              Limited spots available. Book now to secure your preferred time.
            </p>
          </div>
        </section>

        {/* Footer */}
        <footer
          className="border-t border-gray-700/50 mt-6 sm:mt-8 relative z-10 w-full footer-hover-root"
          style={{
            backgroundColor: "#222222",
            paddingBottom: "env(safe-area-inset-bottom, 16px)",
            minWidth: "100vw",
          }}
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-12 py-6 sm:py-8">
            <div className="flex flex-wrap items-center justify-between gap-10">
              {/* Logo and Social Media */}
              <div className="flex items-center space-x-8">
                <div
                  className="flex items-center space-x-0 cursor-pointer"
                  onClick={() => navigate("/")}
                  role="button"
                  aria-label="Go to homepage"
                >
                  <div
                    className="w-9 h-9 sm:w-12 sm:h-12 rounded-lg overflow-hidden flex items-center justify-center p-0"
                    style={{ backgroundColor: "transparent" }}
                  >
                    <img
                      src="/logoPng.png"
                      alt="rayOne logo"
                      className="w-full h-full object-contain brightness-110"
                    />
                  </div>
                  <div className="flex flex-col leading-tight select-none -ml-2">
                    <span className="text-lg sm:text-xl font-bold text-white">
                      ayOne
                    </span>
                    <span className="text-sm text-orange-400 font-bold -mt-0.5">
                      System
                    </span>
                  </div>
                </div>

                {/* Social Media Icons */}
                <div className="flex items-center space-x-3">
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group"
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center hover:scale-110 transition-transform duration-200">
                      <svg
                        className="w-3 h-3 text-white"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                      </svg>
                    </div>
                  </a>

                  <a
                    href="https://youtube.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group"
                  >
                    <div className="w-6 h-6 rounded-full bg-red-600 flex items-center justify-center hover:scale-110 transition-transform duration-200">
                      <svg
                        className="w-3 h-3 text-white"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                      </svg>
                    </div>
                  </a>

                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group"
                  >
                    <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center hover:scale-110 transition-transform duration-200">
                      <svg
                        className="w-3 h-3 text-white"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                      </svg>
                    </div>
                  </a>

                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group"
                  >
                    <div className="w-6 h-6 rounded-full bg-blue-700 flex items-center justify-center hover:scale-110 transition-transform duration-200">
                      <svg
                        className="w-3 h-3 text-white"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                    </div>
                  </a>

                  <a
                    href="https://x.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group"
                  >
                    <div className="w-6 h-6 rounded-full bg-black flex items-center justify-center hover:scale-110 transition-transform duration-200">
                      <svg
                        className="w-3 h-3 text-white"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
                      </svg>
                    </div>
                  </a>
                </div>
              </div>

              {/* Navigation Links */}
              <nav className="flex flex-wrap items-center gap-8 justify-center sm:justify-start">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollOrNavigate("about-opportunity", "/business-setup");
                  }}
                  className="footer-hoverable text-orange-400 hover:text-orange-500 transition-colors duration-200 text-base sm:text-lg font-extrabold tracking-wide drop-shadow-lg underline decoration-orange-400 hover:decoration-orange-500 underline-offset-2"
                >
                  About Opportunity
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollOrNavigate("case-study");
                  }}
                  className="footer-hoverable text-orange-400 hover:text-orange-500 transition-colors duration-200 text-base sm:text-lg font-extrabold tracking-wide drop-shadow-lg underline decoration-orange-400 hover:decoration-orange-500 underline-offset-2"
                >
                  Case Study
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollOrNavigate("what-they-get");
                  }}
                  className="footer-hoverable text-orange-400 hover:text-orange-500 transition-colors duration-200 text-base sm:text-lg font-extrabold tracking-wide drop-shadow-lg underline decoration-orange-400 hover:decoration-orange-500 underline-offset-2"
                >
                  What They Get
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollOrNavigate("market-opportunity");
                  }}
                  className="footer-hoverable text-orange-400 hover:text-orange-500 transition-colors duration-200 text-base sm:text-lg font-extrabold tracking-wide drop-shadow-lg underline decoration-orange-400 hover:decoration-orange-500 underline-offset-2"
                >
                  Market Opportunity
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollOrNavigate("book-consultation");
                  }}
                  className="footer-hoverable text-orange-400 hover:text-orange-500 transition-colors duration-200 text-base sm:text-lg font-extrabold tracking-wide drop-shadow-lg underline decoration-orange-400 hover:decoration-orange-500 underline-offset-2"
                >
                  Book Consultation
                </button>
              </nav>

              {/* Contact and Copyright */}
              <div className="flex items-center space-x-6">
                <button
                  type="button"
                  onClick={() => navigate("/contact")}
                  className="footer-hoverable bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-base sm:text-lg font-extrabold tracking-wide drop-shadow-lg transition-all duration-200"
                >
                  Contact us
                </button>
                <button
                  type="button"
                  onClick={() =>
                    window.scrollTo({ top: 0, behavior: "smooth" })
                  }
                  className="footer-hoverable text-sm text-white hover:text-orange-500 transition-colors font-semibold tracking-wide drop-shadow-md"
                >
                  © {new Date().getFullYear()} RayOne System
                </button>
              </div>
            </div>
          </div>
        </footer>

        {/* Legal Compliance */}
        <div
          className="text-center text-gray-500 text-xs py-6 bg-gradient-to-r from-[#0a0a0a] via-[#111111] to-[#0a0a0a] border-t border-gray-800/50 relative z-20"
          style={{ minWidth: "100vw" }}
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-4">
            <div className="flex flex-col sm:flex-row flex-wrap justify-center items-center gap-4 sm:gap-8 text-gray-400">
              <span className="text-sm sm:text-xs">
                © 2025 RayOne System. All rights reserved.
              </span>
              <span className="hidden sm:inline text-gray-600">|</span>
              <button
                type="button"
                onClick={() => {
                  console.log("Privacy Policy clicked");
                  navigate("/legal-compliance");
                }}
                className="text-white hover:text-orange-500 transition-colors duration-200 bg-transparent border-none cursor-pointer px-3 py-1 relative z-30 pointer-events-auto"
                style={{ pointerEvents: "auto" }}
              >
                Privacy Policy
              </button>
              <span className="hidden sm:inline text-gray-600">|</span>
              <button
                type="button"
                onClick={() => {
                  console.log("Cookie Policy clicked");
                  navigate("/cookie-policy");
                }}
                className="text-white hover:text-orange-500 transition-colors duration-200 bg-transparent border-none cursor-pointer px-3 py-1 relative z-30 pointer-events-auto"
                style={{ pointerEvents: "auto" }}
              >
                Cookie Policy
              </button>
            </div>
          </div>
        </div>

        {/* Video Modal */}
        {showVideoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90">
            <div className="relative w-full h-full max-w-6xl max-h-[90vh] mx-2 sm:mx-4">
              <button
                onClick={handleCloseVideo}
                className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10 w-8 h-8 sm:w-10 sm:h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
              <video
                className="w-full h-full object-contain rounded-lg"
                src="/raygpt.mp4"
                controls
                autoPlay
                preload="auto"
                onContextMenu={(e) => e.preventDefault()}
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        )}

        {/* Email Popup Modal */}
        <ContactModal setShowReviews={setShowReviews} navigate={navigate} />
        <SystemsModal setShowReviews={setShowReviews} navigate={navigate} />
        <LaunchingSoonModal
          setShowVideoModal={handleOpenVideoFromModal}
          showModal={showLaunchingModal}
          setShowModal={setShowLaunchingModal}
        />

        {/* Scroll-up arrow (appears after scrolling) */}
        {showScrollUp && (
          <button
            onClick={scrollToHero}
            aria-label="Scroll to top of page"
            title="Back to top"
            className="fixed z-50 bg-orange-500 hover:bg-orange-600 text-white p-2 sm:p-3 rounded-full shadow-lg focus:outline-none transition-transform transform hover:scale-105"
            style={{ right: 16, bottom: 96 }}
          >
            {/* Up arrow SVG */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-4 h-4 sm:w-5 sm:h-5"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden
            >
              <path
                fillRule="evenodd"
                d="M3.293 9.707a1 1 0 011.414 0L9 4.414V17a1 1 0 102 0V4.414l4.293 5.293a1 1 0 001.414-1.414l-6-7a1 1 0 00-1.414 0l-6 7a1 1 0 010 1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        )}
        {/* Glow overlay above content (subtle, non-interactive) */}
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
    </div>
  );
}
