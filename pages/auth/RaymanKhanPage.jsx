import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";

export default function RaymanKhanPage() {
  const navigate = useNavigate();

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const scrollOrNavigate = (id, fallback) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      // For most sections, navigate to the main landing page
      if (id === "about-opportunity") {
        navigate("/#about-opportunity");
      } else if (fallback) {
        navigate(fallback);
      } else {
        // Navigate to the main landing page which has these sections
        navigate("/#" + id);
      }
    }
  };

  return (
    <div
      className="min-h-screen p-4 text-white relative"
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

      {/* Navbar */}
      <Navbar scrollOrNavigate={scrollOrNavigate} />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header Section with Author Photo */}
        <div className="relative p-8 flex flex-col items-center justify-center">
          {/* Decorative background elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-20 -left-20 w-40 h-40 bg-emerald-200/30 rounded-full blur-3xl animate-pulse"></div>
            <div
              className="absolute -bottom-20 -right-20 w-40 h-40 bg-blue-200/30 rounded-full blur-3xl animate-pulse"
              style={{ animationDelay: "1s" }}
            ></div>
          </div>

          {/* Center - Author Photo */}
          <div className="relative text-center flex-shrink-0 z-10">
            <div className="relative w-40 h-48 mx-auto mb-6 rounded-2xl shadow-2xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 transform hover:scale-105 transition-all duration-300 group">
              <img
                src="/selfie.jpg"
                alt="Author photo"
                className="w-full h-full object-cover block group-hover:scale-110 transition-transform duration-500"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.style.display = "none";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              {/* Decorative ring */}
              <div className="absolute -inset-2 rounded-2xl border-2 border-emerald-200/50 animate-pulse"></div>
            </div>
            <h2 className="text-xl font-bold text-white mt-3 mb-2">
              Rayman Khan
            </h2>
            <h1 className="text-3xl font-bold italic bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent mt-4 tracking-wide animate-fade-in">
              About the Author
            </h1>
            <div className="w-24 h-1 bg-gradient-to-r from-emerald-500 to-blue-500 mx-auto mt-2 rounded-full"></div>
          </div>
        </div>

        {/* Biography Section - Alternating Layout */}
        <div className="relative">
          {/* Subtle background pattern */}
          <div className="absolute inset-0 opacity-5">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `radial-gradient(circle at 2px 2px, #10b981 1px, transparent 0)`,
                backgroundSize: "40px 40px",
              }}
            ></div>
          </div>

          {/* Section 1: Card Left, Text Right */}
          <div className="relative py-12 px-8">
            <div className="max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                {/* Card on Left */}
                <div className="order-1">
                  <div className="relative">
                    <img
                      src="/left.png"
                      alt="Ray's Healthy Living Business Card"
                      className="w-full h-96 object-cover rounded-2xl shadow-2xl"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-emerald-600/20 to-transparent rounded-2xl"></div>
                  </div>
                </div>
                {/* Text on Right */}
                <div className="order-2">
                  <div className="bg-gradient-to-br from-emerald-900/40 to-blue-900/40 p-8 rounded-2xl border border-emerald-500/30 shadow-xl">
                    <h3 className="text-2xl font-bold text-emerald-400 mb-4">
                      Visionary Entrepreneur & Health Advocate
                    </h3>
                    <p className="text-lg text-gray-200 leading-relaxed mb-4">
                      Rayman Khan is a visionary entrepreneur, author, and
                      health advocate whose work has redefined how communities
                      access wellness, entrepreneurship, and purpose-driven
                      retail. As the founder of Ray's Healthy Living, he has
                      pioneered a transformational hybrid model that blends
                      personalized customer experience with cutting-edge digital
                      infrastructure.
                    </p>
                    <p className="text-gray-300 mb-4">
                      His approach goes beyond traditional vitamin retail—Ray
                      has created systems that educate customers, build
                      long-term relationships, and deliver measurable health
                      outcomes. Through Ray's Healthy Living, he has served over
                      4,000+ clients, helping them navigate their wellness
                      journeys with products backed by science and supported by
                      genuine care.
                    </p>
                    <p className="text-gray-300">
                      What sets Rayman apart is his ability to merge the art of
                      relationship-building with the precision of scalable
                      business systems, creating a model that other
                      entrepreneurs can replicate and adapt to their own
                      communities.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Text Left, Card Right */}
          <div className="relative py-12 px-8 bg-gray-800/20">
            <div className="max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                {/* Text on Left */}
                <div className="order-1">
                  <div className="bg-gradient-to-br from-blue-900/40 to-emerald-900/40 p-8 rounded-2xl border border-blue-500/30 shadow-xl">
                    <h3 className="text-2xl font-bold text-blue-400 mb-4">
                      The Journey & Philosophy
                    </h3>
                    <p className="text-lg text-gray-200 leading-relaxed mb-4">
                      Rayman's journey into the health and wellness industry
                      began not just from a desire to sell vitamins, but from a
                      deeper calling: to help people reclaim their health
                      through informed choices and systems built for
                      sustainability.
                    </p>
                    <p className="text-gray-300 mb-4">
                      Early in his career, he recognized that most health
                      businesses operate on transactional models—quick sales
                      with little follow-up or education. Ray's approach flipped
                      this paradigm entirely. Instead of pushing products, he
                      invested in building trust, providing education, and
                      creating long-term relationships that prioritize customer
                      outcomes over short-term profits.
                    </p>
                    <p className="text-gray-300 mb-4">
                      His philosophy is simple yet revolutionary: "Health is not
                      just wealth—it is freedom. And freedom, when shared,
                      becomes legacy." This belief drives every aspect of his
                      business operations, from product selection to customer
                      service protocols.
                    </p>
                    <div className="bg-emerald-900/40 p-4 rounded-xl border border-emerald-500/30">
                      <p className="text-emerald-300 font-medium">
                        <span className="text-2xl font-bold text-emerald-400">
                          4,000+ clients
                        </span>{" "}
                        served with proven systems and genuine care.
                      </p>
                    </div>
                  </div>
                </div>
                {/* Card on Right */}
                <div className="order-2">
                  <div className="relative">
                    <img
                      src="/Story.jpg"
                      alt="Rayman's Story and Journey"
                      className="w-full h-96 object-cover rounded-2xl shadow-2xl"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-blue-600/20 to-transparent rounded-2xl"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Card Left, Text Right */}
          <div className="relative py-12 px-8">
            <div className="max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                {/* Card on Left */}
                <div className="order-1">
                  <div className="relative">
                    <img
                      src="/right.png"
                      alt="Ray's Health Is Wealth Book"
                      className="w-full h-96 object-cover rounded-2xl shadow-2xl"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-emerald-600/20 to-transparent rounded-2xl"></div>
                  </div>
                </div>
                {/* Text on Right */}
                <div className="order-2">
                  <div className="bg-gradient-to-br from-emerald-900/40 to-blue-900/40 p-8 rounded-2xl border border-emerald-500/30 shadow-xl">
                    <h3 className="text-2xl font-bold text-emerald-400 mb-4">
                      Published Author & Business System Guide Creator
                    </h3>
                    <p className="text-lg text-gray-200 leading-relaxed mb-4">
                      In{" "}
                      <em className="text-emerald-400 font-semibold">
                        Ray's Health Is Wealth
                      </em>
                      , his first published playbook, Rayman opens the doors to
                      his proven strategies for building a profitable,
                      community-rooted vitamin store.
                    </p>
                    <p className="text-gray-300 mb-4">
                      The System Guide weaves together his years of hands-on retail
                      experience, deep market analysis, startup blueprinting,
                      and systems-building expertise. More than just a how-to
                      guide, it's a call to action for aspiring store owners who
                      want to create businesses that genuinely serve their
                      communities while generating sustainable revenue.
                    </p>
                    <p className="text-gray-300 mb-4">
                      What makes Ray's System Guide unique is its focus on
                      relationship-driven retail. He provides detailed
                      frameworks for customer education, inventory management,
                      supplier relationships, and community engagement—all
                      backed by real-world case studies from his own successful
                      vitamin store operations.
                    </p>
                    <p className="text-gray-300">
                      The System Guide includes step-by-step implementation guides,
                      financial projections, marketing strategies, and
                      operational systems that new store owners can immediately
                      apply to their own ventures.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Text Left, Card Right */}
          <div className="relative py-12 px-8 bg-gray-800/20">
            <div className="max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                {/* Text on Left */}
                <div className="order-1">
                  <div className="bg-gradient-to-br from-blue-900/40 to-emerald-900/40 p-8 rounded-2xl border border-blue-500/30 shadow-xl">
                    <h3 className="text-2xl font-bold text-blue-400 mb-4">
                      U20X Platform & Innovation
                    </h3>
                    <p className="text-lg text-gray-200 leading-relaxed mb-4">
                      Outside of retail, Rayman is also the creator of the U20X
                      Platform—an innovative initiative that merges behavioral
                      transformation, structured health challenges, and
                      relationship alignment into a scalable system.
                    </p>
                    <p className="text-gray-300 mb-4">
                      Through U20X, he addresses the missing link in modern
                      health programs: the emotional and behavioral patterns
                      that determine long-term success. The platform combines
                      cutting-edge technology with personalized coaching
                      methodologies to create lasting lifestyle changes.
                    </p>
                    <p className="text-gray-300 mb-4">
                      U20X represents Rayman's vision for the future of
                      wellness—where technology amplifies human connection
                      rather than replacing it. The platform includes
                      habit-tracking systems, community support networks, expert
                      consultations, and progress monitoring tools that work
                      together to create sustainable health transformations.
                    </p>
                    <p className="text-gray-300">
                      This innovative approach has been tested with hundreds of
                      participants, showing remarkable success rates in areas
                      like weight management, energy optimization, and overall
                      wellness goal achievement.
                    </p>
                  </div>
                </div>
                {/* Card on Right */}
                <div className="order-2">
                  <div className="relative">
                    <div className="w-full h-96 rounded-2xl shadow-2xl flex items-center justify-center relative overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1551434678-e076c223a692?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
                        alt="Technology and Innovation Platform"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40"></div>
                      <div className="text-center text-white z-10">
                        <h4 className="text-4xl font-bold mb-4">U20X</h4>
                        <p className="text-xl mb-2">Platform</p>
                        <p className="text-sm opacity-90">
                          Behavioral Transformation
                        </p>
                        <p className="text-sm opacity-90">
                          • Health Challenges
                        </p>
                        <p className="text-sm opacity-90">
                          • Community Support
                        </p>
                        <p className="text-sm opacity-90">
                          • Progress Tracking
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 5: Card Left, Text Right - Current Work */}
          <div className="relative py-12 px-8">
            <div className="max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                {/* Card on Left */}
                <div className="order-1">
                  <div className="relative">
                    <div className="w-full h-96 rounded-2xl shadow-2xl flex items-center justify-center relative overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1557804506-669a67965ba0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2074&q=80"
                        alt="Team collaboration and business growth"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40"></div>
                      <div className="text-center text-white z-10">
                        <h4 className="text-3xl font-bold mb-4">
                          Current Impact
                        </h4>
                        <p className="text-lg mb-2">Training Entrepreneurs</p>
                        <p className="text-lg mb-2">Building Systems</p>
                        <p className="text-lg">Expanding Reach</p>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Text on Right */}
                <div className="order-2">
                  <div className="bg-gradient-to-br from-emerald-900/40 to-blue-900/40 p-8 rounded-2xl border border-emerald-500/30 shadow-xl">
                    <h3 className="text-2xl font-bold text-emerald-400 mb-4">
                      Current Work & Impact
                    </h3>
                    <p className="text-lg text-gray-200 leading-relaxed mb-4">
                      Today, Rayman continues to expand his impact through
                      multiple channels. He actively mentors aspiring vitamin
                      store owners, providing them with the tools, systems, and
                      guidance needed to build successful, community-focused
                      businesses.
                    </p>
                    <p className="text-gray-300 mb-4">
                      His work extends beyond individual consulting. Rayman has
                      developed comprehensive training programs that cover
                      everything from store setup and inventory management to
                      customer relationship building and digital marketing
                      strategies specifically tailored for the health and
                      wellness retail space.
                    </p>
                    <p className="text-gray-300 mb-4">
                      Through speaking engagements, workshops, and online
                      courses, he shares his proven methodologies with
                      entrepreneurs across the country, helping them avoid
                      common pitfalls and accelerate their path to
                      profitability.
                    </p>
                    <p className="text-gray-300">
                      Rayman currently resides in the United States, where he
                      continues to develop innovative vitamin store systems,
                      train new wellness entrepreneurs, and expand the reach of
                      Ray's Healthy Living philosophy.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 6: Text Left, Card Right - Philosophy & Vision */}
          <div className="relative py-12 px-8 bg-gray-800/20">
            <div className="max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                {/* Text on Left */}
                <div className="order-1">
                  <div className="bg-gradient-to-br from-blue-900/40 to-emerald-900/40 p-8 rounded-2xl border border-blue-500/30 shadow-xl">
                    <h3 className="text-2xl font-bold text-blue-400 mb-4">
                      Philosophy & Future Vision
                    </h3>
                    <p className="text-lg text-gray-200 leading-relaxed mb-4">
                      Rayman's core philosophy centers on the belief that true
                      health transformation happens through education, community
                      support, and sustainable systems rather than quick fixes
                      or miracle products.
                    </p>
                    <p className="text-gray-300 mb-4">
                      He envisions a future where every community has access to
                      knowledgeable health advocates who prioritize customer
                      education over sales volumes. His goal is to train a
                      network of wellness entrepreneurs who share his values and
                      commitment to genuine customer care.
                    </p>
                    <p className="text-gray-300 mb-4">
                      Looking ahead, Rayman plans to expand his training
                      programs internationally, develop new technological tools
                      for health retailers, and continue innovating in the
                      intersection of business systems and wellness delivery.
                    </p>
                    <p className="text-gray-300">
                      His ultimate vision is to create a global movement of
                      purpose-driven health entrepreneurs who measure success
                      not just by profit margins, but by the positive health
                      outcomes they create in their communities.
                    </p>
                  </div>
                </div>
                {/* Card on Right */}
                <div className="order-2">
                  <div className="relative">
                    <div className="w-full h-96 rounded-2xl shadow-2xl flex items-center justify-center relative overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2072&q=80"
                        alt="Future vision and global connectivity"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40"></div>
                      <div className="text-center text-white z-10">
                        <h4 className="text-3xl font-bold mb-4">
                          Future Vision
                        </h4>
                        <p className="text-lg mb-2">Global Impact</p>
                        <p className="text-lg mb-2">Community Health</p>
                        <p className="text-lg">Sustainable Systems</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Final Quote Section */}
          <div className="relative py-12 px-8">
            <div className="max-w-4xl mx-auto text-center">
              <div className="bg-gradient-to-br from-emerald-900/40 via-gray-800/50 to-blue-900/40 p-8 rounded-2xl border border-emerald-500/30 shadow-xl">
                <blockquote className="text-2xl font-medium text-white mb-6 italic">
                  "Health is not just wealth—it is freedom. And freedom, when
                  shared, becomes legacy."
                </blockquote>
                <p className="text-lg text-gray-300 mb-4">
                  This guiding principle drives every aspect of Rayman's work,
                  from individual customer interactions to the broader systems
                  he designs for sustainable health business success.
                </p>
                <p className="text-gray-300">
                  Through his continued efforts, Rayman Khan is not just
                  building businesses—he's building a movement that prioritizes
                  genuine health transformation and community wellness over
                  short-term profits.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="relative mt-16 py-12 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border-t border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center justify-center space-y-8">
              {/* Logo and Text */}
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
                    alt="RayGpt logo"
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
              <div className="flex items-center space-x-4">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center hover:scale-110 transition-transform duration-200">
                    <svg
                      className="w-4 h-4 text-white"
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
                  <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center hover:scale-110 transition-transform duration-200">
                    <svg
                      className="w-4 h-4 text-white"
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
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center hover:scale-110 transition-transform duration-200">
                    <svg
                      className="w-4 h-4 text-white"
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
                  <div className="w-8 h-8 rounded-full bg-blue-700 flex items-center justify-center hover:scale-110 transition-transform duration-200">
                    <svg
                      className="w-4 h-4 text-white"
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
                  <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center hover:scale-110 transition-transform duration-200">
                    <svg
                      className="w-4 h-4 text-white"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
                    </svg>
                  </div>
                </a>
              </div>

              {/* Contact Us Button */}
              <button
                onClick={() => navigate("/contact")}
                className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-blue-500 text-white font-semibold rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 hover:from-emerald-600 hover:to-blue-600"
              >
                Contact Us
              </button>

              {/* Copyright */}
              <div className="text-center text-gray-400 text-sm">
                <p>&copy; 2025 RayGpt. All rights reserved.</p>
              </div>
            </div>
          </div>
        </footer>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }
      `}</style>
    </div>
  );
}
