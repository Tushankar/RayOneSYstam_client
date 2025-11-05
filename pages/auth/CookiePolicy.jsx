import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar.jsx";

function CookiePolicy() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("what-are-cookies");

  const sections = [
    { id: "what-are-cookies", title: "What Are Cookies" },
    { id: "how-we-use-cookies", title: "How We Use Cookies" },
    { id: "types-of-cookies", title: "Types of Cookies" },
    { id: "managing-cookies", title: "Managing Cookies" },
    { id: "third-party-cookies", title: "Third-Party Cookies" },
    { id: "updates-to-policy", title: "Updates to This Policy" },
    { id: "contact-us", title: "Contact Us" },
  ];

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
        // For navbar items that don't have sections on this page, navigate to home
        navigate("/");
      }
    } catch (e) {
      // If anything goes wrong, fallback to navigation
      if (fallback) navigate(fallback);
      else navigate("/");
    }
  };

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Handle scroll to update active section
  useEffect(() => {
    const sectionIds = sections.map((s) => s.id);
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 100; // Offset for navbar to match scrollToSection

      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const section = document.getElementById(sectionIds[i]);
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(sectionIds[i]);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [sections]);

  // Smooth scroll to section
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const offsetTop = element.offsetTop - 100; // Offset for navbar
      window.scrollTo({
        top: offsetTop,
        behavior: "smooth",
      });
    }
  };

  return (
    <>
      {/* Fixed Navbar */}
      <Navbar scrollOrNavigate={scrollOrNavigate} />

      <div
        className="min-h-screen text-white relative pt-20"
        style={{ backgroundColor: "#111111" }}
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
          {/* Hero Section */}
          <div
            id="hero"
            className="px-4 sm:px-6 py-6 sm:py-8 lg:px-12 lg:py-12"
          >
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-12">
                <div className="flex items-center justify-center space-x-0 mb-8">
                  <div
                    className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg overflow-hidden flex items-center justify-center p-0 cursor-pointer"
                    style={{ backgroundColor: "transparent" }}
                    onClick={() => navigate("/")}
                  >
                    <img
                      src="/logoPng.png"
                      alt="rayOne logo"
                      className="w-full h-full object-contain brightness-110"
                    />
                  </div>
                  <div
                    className="flex flex-col leading-tight select-none -ml-2 cursor-pointer"
                    onClick={() => navigate("/")}
                  >
                    <span className="text-2xl sm:text-3xl font-bold text-white">
                      rayOne
                    </span>
                    <span className="text-lg sm:text-xl text-orange-400 font-bold -mt-0.5">
                      System
                    </span>
                  </div>
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white mb-6">
                  Cookie Policy
                </h1>
              </div>
            </div>
          </div>

          {/* Main Content Layout */}
          <div className="px-4 sm:px-6 lg:px-12">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col lg:flex-row gap-8">
                {/* Table of Contents - Left Sidebar */}
                <div className="lg:w-1/4">
                  <div className="sticky top-24 bg-gray-900/80 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                    <h3 className="text-lg font-semibold text-white mb-4">
                      Table of Contents
                    </h3>
                    <nav className="space-y-2">
                      {sections.map((section) => (
                        <button
                          key={section.id}
                          onClick={() => scrollToSection(section.id)}
                          className={`block w-full text-left px-3 py-2 rounded-md text-sm transition-all duration-200 ${
                            activeSection === section.id
                              ? "bg-orange-500 text-white font-medium"
                              : "text-gray-300 hover:text-white hover:bg-gray-800"
                          }`}
                        >
                          {section.title}
                        </button>
                      ))}
                    </nav>
                  </div>
                </div>

                {/* Main Content - Right Side */}
                <div className="lg:w-3/4">
                  <div className="text-gray-300 space-y-12">
                    <p className="mb-8">
                      This Cookie Policy explains how Ray's Healthy Living
                      ("we," "us," or "our") uses cookies and similar
                      technologies on our website. By using our website, you
                      consent to the use of cookies in accordance with this
                      policy.
                    </p>

                    <h2
                      id="what-are-cookies"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      1. What Are Cookies
                    </h2>
                    <p className="mb-8">
                      Cookies are small text files that are stored on your
                      computer or mobile device when you visit our website. They
                      help us provide you with a better browsing experience by
                      remembering your preferences and understanding how you use
                      our site.
                    </p>
                    <p className="mb-8">
                      Cookies can be "persistent" (they remain on your device
                      for a set period or until you delete them) or "session"
                      cookies (they expire when you close your browser).
                    </p>

                    <h2
                      id="how-we-use-cookies"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      2. How We Use Cookies
                    </h2>
                    <p className="mb-8">We use cookies for several purposes:</p>
                    <ul className="list-disc list-inside mb-8 ml-4">
                      <li>
                        <strong>Essential Cookies:</strong> Required for the
                        website to function properly, such as remembering your
                        login status and shopping cart contents.
                      </li>
                      <li>
                        <strong>Analytics Cookies:</strong> Help us understand
                        how visitors interact with our website by collecting and
                        reporting information anonymously.
                      </li>
                      <li>
                        <strong>Functional Cookies:</strong> Remember your
                        preferences and settings to enhance your experience.
                      </li>
                      <li>
                        <strong>Marketing Cookies:</strong> Used to deliver
                        advertisements that are relevant to your interests.
                      </li>
                    </ul>

                    <h2
                      id="types-of-cookies"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      3. Types of Cookies We Use
                    </h2>
                    <h3 className="text-xl font-semibold text-orange-400 mb-4">
                      Strictly Necessary Cookies
                    </h3>
                    <p className="mb-8">
                      These cookies are essential for you to browse the website
                      and use its features. Without these cookies, services you
                      have asked for cannot be provided.
                    </p>

                    <h3 className="text-xl font-semibold text-orange-400 mb-4">
                      Performance Cookies
                    </h3>
                    <p className="mb-8">
                      These cookies collect information about how visitors use
                      our website, such as which pages are visited most often
                      and if visitors receive error messages. This information
                      helps us improve our website.
                    </p>

                    <h3 className="text-xl font-semibold text-orange-400 mb-4">
                      Functionality Cookies
                    </h3>
                    <p className="mb-8">
                      These cookies allow the website to remember choices you
                      make and provide enhanced, more personal features. They
                      may also be used to provide services you have asked for
                      such as watching a video or commenting on a blog.
                    </p>

                    <h3 className="text-xl font-semibold text-orange-400 mb-4">
                      Targeting Cookies
                    </h3>
                    <p className="mb-8">
                      These cookies are used to deliver advertisements that are
                      more relevant to you and your interests. They are also
                      used to limit the number of times you see an advertisement
                      and help measure the effectiveness of advertising
                      campaigns.
                    </p>

                    <h2
                      id="managing-cookies"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      4. Managing Cookies
                    </h2>
                    <p className="mb-8">
                      You have the right to decide whether to accept or reject
                      cookies. You can exercise your cookie rights by setting
                      your preferences in the Cookie Consent Manager. You can
                      also set or amend your web browser controls to accept or
                      refuse cookies.
                    </p>
                    <p className="mb-8">
                      If you choose to reject cookies, you may still use our
                      website though your access to some functionality and areas
                      of our website may be restricted.
                    </p>
                    <h3 className="text-xl font-semibold text-orange-400 mb-4">
                      Browser Settings
                    </h3>
                    <p className="mb-8">
                      Most web browsers allow you to control cookies through
                      their settings. To find out more about cookies, including
                      how to see what cookies have been set and how to manage
                      and delete them, visit www.allaboutcookies.org.
                    </p>

                    <h2
                      id="third-party-cookies"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      5. Third-Party Cookies
                    </h2>
                    <p className="mb-8">
                      Some cookies on our website are set by third-party
                      services that appear on our pages. We have no control over
                      these cookies, and they are subject to the respective
                      third party's privacy policy.
                    </p>
                    <p className="mb-8">
                      We use the following third-party services that may set
                      cookies:
                    </p>
                    <ul className="list-disc list-inside mb-8 ml-4">
                      <li>
                        <strong>Google Analytics:</strong> For website analytics
                        and performance monitoring.
                      </li>
                      <li>
                        <strong>Social Media Platforms:</strong> For social
                        sharing functionality.
                      </li>
                      <li>
                        <strong>Payment Processors:</strong> For secure payment
                        processing.
                      </li>
                    </ul>

                    <h2
                      id="updates-to-policy"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      6. Updates to This Policy
                    </h2>
                    <p className="mb-8">
                      We may update this Cookie Policy from time to time to
                      reflect changes in our practices or for other operational,
                      legal, or regulatory reasons. We will notify you of any
                      material changes by posting the updated policy on our
                      website.
                    </p>

                    <h2
                      id="contact-us"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      7. Contact Us
                    </h2>
                    <p className="mb-8">
                      If you have any questions about our use of cookies or this
                      Cookie Policy, please contact us at:
                    </p>
        
                    <div className="mt-8 text-center">
           
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          <section className="px-4 sm:px-6 lg:px-12 py-8 sm:py-12 mt-16 bg-gradient-to-r from-orange-900/20 to-red-900/20">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6">
                Back to Home
              </h2>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => navigate("/")}
                  className="px-8 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold rounded-lg transition-all duration-300 hover:scale-105 shadow-lg"
                >
                  Back to Home
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

export default CookiePolicy;
