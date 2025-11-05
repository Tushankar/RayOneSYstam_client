import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar.jsx";

function LegalCompliance() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("overview");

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
    const sectionIds = [
      "introduction",
      "information-we-collect",
      "how-we-use-your-information",
      "consent-for-marketing-communications",
      "your-rights",
      "data-security",
      "data-sharing",
      "cookies-tracking",
      "legal-compliance",
      "childrens-privacy",
      "policy-updates",
      "contact-us",
    ];
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200; // Offset for navbar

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
  }, []);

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

  const sections = [
    { id: "introduction", title: "Introduction" },
    { id: "information-we-collect", title: "Information We Collect" },
    { id: "how-we-use-your-information", title: "How We Use Your Information" },
    {
      id: "consent-for-marketing-communications",
      title: "Consent for Marketing Communications",
    },
    { id: "your-rights", title: "Your Rights" },
    { id: "data-security", title: "Data Security" },
    { id: "data-sharing", title: "Data Sharing" },
    { id: "cookies-tracking", title: "Cookies & Tracking" },
    { id: "legal-compliance", title: "Legal Compliance" },
    { id: "childrens-privacy", title: "Children's Privacy" },
    { id: "policy-updates", title: "Policy Updates" },
    { id: "contact-us", title: "Contact Us" },
  ];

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
                  Privacy Policy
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
                      Ray's Healthy Living respects your privacy and is
                      committed to protecting your personal information. This
                      Privacy & Consent Policy explains how we collect, use, and
                      protect your data when you:
                    </p>
                    <ul className="list-disc list-inside mb-8 ml-4">
                      <li>Visit or use our website.</li>
                      <li>Create a wholesale/business account.</li>
                      <li>
                        Engage with our sales funnel, including email and text
                        marketing.
                      </li>
                    </ul>
                    <p className="mb-8">
                      By accessing our services, submitting forms, or providing
                      your information, you consent to the practices described
                      in this Policy.
                    </p>

                    <h2
                      id="introduction"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      1. Introduction
                    </h2>
                    <p className="mb-8">
                      Ray's Healthy Living respects your privacy and is
                      committed to protecting your personal information. This
                      Privacy & Consent Policy explains how we collect, use, and
                      protect your data when you visit or use our website,
                      create a wholesale/business account, or engage with our
                      sales funnel, including email and text marketing. By
                      accessing our services, submitting forms, or providing
                      your information, you consent to the practices described
                      in this Policy.
                    </p>

                    <h2
                      id="information-we-collect"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      2. Information We Collect
                    </h2>
                    <ul className="list-disc list-inside mb-8 ml-4">
                      <li>
                        <strong>Directly Provided Information:</strong> Name,
                        email, phone number, billing/shipping address, company
                        details (for wholesale accounts), payment details.
                      </li>
                      <li>
                        <strong>Automatically Collected Data:</strong> IP
                        address, device type, browser, cookies, website
                        activity.
                      </li>
                      <li>
                        <strong>Marketing Funnel Data:</strong> Contact details
                        you provide via lead capture forms (e.g., opt-ins for
                        emails, SMS).
                      </li>
                    </ul>

                    <h2
                      id="how-we-use-your-information"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      3. How We Use Your Information
                    </h2>
                    <ul className="list-disc list-inside mb-8 ml-4">
                      <li>To process and fulfill orders.</li>
                      <li>To verify wholesale account eligibility.</li>
                      <li>
                        To send order confirmations, invoices, and important
                        account updates.
                      </li>
                      <li>
                        To send marketing emails or SMS only if you have given
                        consent.
                      </li>
                      <li>
                        To improve website experience, analytics, and customer
                        support.
                      </li>
                    </ul>

                    <h2
                      id="consent-for-marketing-communications"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      4. Consent for Marketing Communications
                    </h2>
                    <h3 className="text-xl font-semibold text-orange-400 mb-4">
                      Email Marketing
                    </h3>
                    <ul className="list-disc list-inside mb-8 ml-4">
                      <li>
                        We require your explicit opt-in before sending
                        promotional emails.
                      </li>
                      <li>Every email contains an unsubscribe link.</li>
                    </ul>
                    <h3 className="text-xl font-semibold text-orange-400 mb-4">
                      Text/SMS Marketing
                    </h3>
                    <ul className="list-disc list-inside mb-8 ml-4">
                      <li>
                        We require your prior express written consent for SMS.
                      </li>
                      <li>
                        You will see clear disclosure when providing your phone
                        number.
                      </li>
                      <li>You may opt out anytime by replying "STOP."</li>
                    </ul>
                    <h3 className="text-xl font-semibold text-orange-400 mb-4">
                      Wholesale Updates
                    </h3>
                    <ul className="list-disc list-inside mb-8 ml-4">
                      <li>
                        Business accounts may receive account-related updates by
                        default.
                      </li>
                      <li>Promotional messages require explicit consent.</li>
                    </ul>

                    <h2
                      id="your-rights"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      5. Your Rights
                    </h2>
                    <p className="mb-8">
                      Depending on your location, you may have the right to:
                    </p>
                    <ul className="list-disc list-inside mb-8 ml-4">
                      <li>Access the personal data we hold about you.</li>
                      <li>Correct or update your information.</li>
                      <li>
                        Request deletion of your personal data ("right to be
                        forgotten").
                      </li>
                      <li>
                        Withdraw consent for marketing communications at any
                        time.
                      </li>
                      <li>
                        Opt out of data sharing with third parties (where
                        applicable under law).
                      </li>
                    </ul>

                    <h2
                      id="data-security"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      6. Data Security
                    </h2>
                    <ul className="list-disc list-inside mb-8 ml-4">
                      <li>
                        We use encryption, secure servers, and access controls.
                      </li>
                      <li>
                        Only authorized staff and vendors may access necessary
                        data.
                      </li>
                      <li>We regularly review our security practices.</li>
                    </ul>

                    <h2
                      id="data-sharing"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      7. Data Sharing
                    </h2>
                    <ul className="list-disc list-inside mb-8 ml-4">
                      <li>We do not sell or rent personal data.</li>
                      <li>We may share limited data with:</li>
                    </ul>
                    <ul className="list-disc list-inside mb-8 ml-8">
                      <li>Payment processors (for transactions).</li>
                      <li>Shipping providers (for order fulfillment).</li>
                      <li>
                        Service providers (email/SMS platforms) with strict
                        contracts in place.
                      </li>
                    </ul>
                    <ul className="list-disc list-inside mb-8 ml-4">
                      <li>
                        Wholesale account information is used solely for order
                        processing, compliance, and communication.
                      </li>
                    </ul>

                    <h2
                      id="cookies-tracking"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      8. Cookies & Tracking
                    </h2>
                    <p className="mb-8">Our website may use cookies to:</p>
                    <ul className="list-disc list-inside mb-8 ml-4">
                      <li>Improve site functionality.</li>
                      <li>Analyze visitor traffic.</li>
                      <li>
                        Deliver targeted content or ads (with your consent,
                        where required).
                      </li>
                    </ul>
                    <p className="mb-8">
                      You may disable cookies in your browser, but some features
                      may not function properly.
                    </p>

                    <h2
                      id="legal-compliance"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      9. Legal Compliance
                    </h2>
                    <p className="mb-8">
                      This Policy is designed to comply with applicable laws,
                      including:
                    </p>
                    <ul className="list-disc list-inside mb-8 ml-4">
                      <li>CAN-SPAM Act (U.S.)</li>
                      <li>Telephone Consumer Protection Act (TCPA, U.S.)</li>
                      <li>General Data Protection Regulation (GDPR, EU/UK)</li>
                      <li>California Consumer Privacy Act (CCPA/CPRA, U.S.)</li>
                      <li>Canada's Anti-Spam Legislation (CASL)</li>
                    </ul>

                    <h2
                      id="childrens-privacy"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      10. Children's Privacy
                    </h2>
                    <p className="mb-8">
                      We do not knowingly collect information from individuals
                      under the age of 18.
                    </p>

                    <h2
                      id="policy-updates"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      11. Policy Updates
                    </h2>
                    <p className="mb-8">
                      We may update this Policy from time to time. Changes will
                      be posted on this page with a new effective date.
                    </p>

                    <h2
                      id="contact-us"
                      className="text-2xl font-bold text-white mb-4"
                    >
                      12. Contact Us
                    </h2>
                    <p className="mb-8">
                      If you have questions about this Policy or wish to
                      exercise your rights, contact us at:
                    </p>
                    <p className="mb-8">
                      Ray's Healthy Living [Email Address] [Business Address]
                      [Phone Number]
                    </p>
                    <div className="mt-8 text-center">
                      <button
                        onClick={() => navigate("/contact")}
                        className="px-8 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold rounded-lg transition-all duration-300 hover:scale-105 shadow-lg"
                      >
                        Contact Us
                      </button>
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

export default LegalCompliance;
