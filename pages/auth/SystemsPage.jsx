import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle,
  Shield,
  Users,
  BookOpen,
  Sparkles,
  Calculator,
} from "lucide-react";
import Navbar from "../../components/Navbar.jsx";

const SystemsPage = () => {
  const systems = [
    {
      title: "The Referral CPA System",
      subtitle: "Accounting You Can Trust",
      content:
        "Every Ray's Healthy Living store owner gains access to a network of pre-vetted Certified Public Accountants who specialize in the wellness retail sector. These professionals understand the nuances of supplement sales, including sales tax across multiple states, depreciation of retail fixtures, and inventory write-downs. Instead of leaving owners to search blindly for accounting help, this system connects them directly with partners who already know the model.",
      features: [
        "Entity formation",
        "Bookkeeping & payroll",
        "Tax compliance",
        "Audit readiness",
      ],
      icon: Calculator,
      image:
        "https://images.unsplash.com/photo-1554224155-6726b3ff858f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      imageAlt: "Professional accountant working with documents",
    },
    {
      title: "The Referral Leasing Agent System",
      subtitle: "Negotiating Your Ground",
      content:
        "This network of leasing professionals specializes in retail health and wellness spaces. They negotiate free rent during build-out, secure tenant improvement allowances, review NNN vs. gross lease contracts, and advocate for early termination clauses. No owner signs a lease without expert guidance.",
      features: [
        "Free rent during build-out",
        "Tenant improvement allowances",
        "Contract review",
        "Early termination advocacy",
      ],
      icon: Shield,
      image:
        "https://images.unsplash.com/photo-1560520031-3a4dc4e9de0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      imageAlt: "Commercial real estate professionals reviewing property",
    },
    {
      title: "Referral Consultation & Licensing Renewal System",
      subtitle: "Compliance Without Confusion",
      content:
        "Owners gain automated reminders and access to professionals who manage annual LLC filings, local business license renewals, state resale permits, health and sanitation certifications, and insurance compliance. This keeps stores legally sound and avoids penalties.",
      features: [
        "Annual LLC filings",
        "Business license renewals",
        "Resale permits",
        "Health certifications",
      ],
      icon: CheckCircle,
      image:
        "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      imageAlt: "Legal documents and compliance paperwork",
    },
    {
      title: "Business Insurance System",
      subtitle: "Protection You Can Count On",
      content:
        "Every Ray's Healthy Living store is fully protected from day one through a curated insurance system. Coverage includes general liability, product liability, property, workers' compensation, and business interruption insurance. Owners are matched with carriers familiar with the model, ensuring competitive pricing and renewal reminders.",
      features: [
        "General liability",
        "Product liability",
        "Property coverage",
        "Workers' compensation",
      ],
      icon: Shield,
      image:
        "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      imageAlt: "Business insurance protection concept",
    },
    {
      title: "Ray's University",
      subtitle: "Training for Excellence",
      content:
        "Ray's University is a dedicated training hub for employees and managers, offering video modules, supplement education, compliance scripts, and leadership tracks. This ensures consistency, confidence, and alignment across every store.",
      features: [
        "Video training modules",
        "Supplement education",
        "Compliance scripts",
        "Leadership development",
      ],
      icon: BookOpen,
      image:
        "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      imageAlt: "Professional training and education environment",
    },
    {
      title: "Cleaning & Maintenance System",
      subtitle: "Professional Standards Every Day",
      content:
        "Through this system, owners connect with pre-screened cleaning vendors to handle daily restroom cleaning, weekly floor polishing, and monthly deep cleans. Employees arrive to a professional environment each day, boosting morale and customer trust.",
      features: [
        "Daily restroom cleaning",
        "Weekly floor polishing",
        "Monthly deep cleans",
        "Pre-screened vendors",
      ],
      icon: Sparkles,
      image:
        "https://images.unsplash.com/photo-1581578731548-c64695cc6952?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      imageAlt: "Clean, professional retail environment",
    },
  ];

  const navigate = useNavigate();

  // Scroll to an element if present, otherwise navigate to a fallback route
  const scrollOrNavigate = (id, fallback) => {
    try {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    } catch (err) {
      // ignore
    }
    if (fallback) {
      navigate(fallback);
    } else {
      // Navigate to home page with hash for sections that exist there
      navigate(`/#${id}`);
    }
  };

  // Ensure the page is scrolled to top when this route is mounted
  useEffect(() => {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    } catch (e) {
      // fallback
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white relative overflow-hidden">
      {/* Fixed Navbar */}
      <Navbar scrollOrNavigate={scrollOrNavigate} />

      {/* Background Grid Pattern with Center Glow */}
      <div className="absolute inset-0 pointer-events-none">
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

      {/* Header Section */}
      <div className="relative z-10 py-16 sm:py-20 lg:py-24">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white">
            Systems for Stress-Free Ownership
          </h1>
          <p className="text-xl md:text-2xl max-w-4xl mx-auto leading-relaxed text-gray-300">
            Every successful vitamin store is more than shelves and
            supplements—it is a system. Ray's Healthy Living was built on the
            principle that owners deserve freedom to focus on vision, not
            distractions.
          </p>
        </div>
      </div>

      {/* Introduction */}
      <div className="relative z-10 container mx-auto px-6 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-lg text-gray-300 leading-relaxed mb-8">
            The most common reason independent store owners burn out is not
            because they lack passion for health, but because they become buried
            in the small frustrations of ownership: chasing accountants,
            wrestling with paperwork, negotiating leases, or cleaning restrooms
            after closing. These seemingly minor responsibilities, when stacked,
            can drain energy that should be reserved for customer service, staff
            leadership, and strategic growth.
          </p>
          <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 backdrop-blur-sm p-8 rounded-lg border border-orange-500/30">
            <p className="text-lg font-medium text-white">
              This chapter presents the core systems that eliminate stress,
              streamline daily operations, and support long-term scalability. By
              plugging into these systems, you are not reinventing the wheel—you
              are entering a proven framework designed to handle the most
              complex back-end tasks of ownership.
            </p>
          </div>
        </div>
      </div>

      {/* Systems Sections */}
      {systems.map((system, index) => {
        const IconComponent = system.icon;
        const isReversed = index % 2 === 1;

        return (
          <div
            key={index}
            className={`relative z-10 py-16 ${
              index % 2 === 0 ? "bg-black/20" : "bg-gray-900/30"
            } backdrop-blur-sm`}
          >
            <div className="container mx-auto px-6">
              <div
                className={`flex flex-col ${
                  isReversed ? "lg:flex-row-reverse" : "lg:flex-row"
                } items-center gap-12`}
              >
                {/* Image Section */}
                <div className="w-full lg:w-1/2">
                  <div className="relative">
                    <img
                      src={system.image}
                      alt={system.imageAlt}
                      className="w-full h-96 object-cover rounded-lg shadow-2xl border border-gray-700/50"
                    />
                    <div className="absolute top-4 left-4 bg-gradient-to-r from-orange-500 to-red-500 p-3 rounded-full shadow-lg">
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </div>

                {/* Content Section */}
                <div className="w-full lg:w-1/2">
                  <div className="max-w-lg">
                    <h2 className="text-3xl font-bold text-white mb-3">
                      {system.title}
                    </h2>
                    <h3 className="text-xl font-semibold text-orange-400 mb-6">
                      {system.subtitle}
                    </h3>
                    <p className="text-gray-300 mb-8 leading-relaxed">
                      {system.content}
                    </p>

                    {/* Features List */}
                    <div className="space-y-3">
                      <h4 className="font-semibold text-white mb-4">
                        Key Services:
                      </h4>
                      {system.features.map((feature, featureIndex) => (
                        <div
                          key={featureIndex}
                          className="flex items-center space-x-3"
                        >
                          <CheckCircle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                          <span className="text-gray-300">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Conclusion Section */}
      <div className="relative z-10 bg-gradient-to-r from-orange-500/20 to-red-500/20 backdrop-blur-sm border-t border-orange-500/30 py-16">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-8 text-white">Conclusion</h2>
            <p className="text-xl leading-relaxed mb-8 text-gray-300">
              Stress-free ownership is not an illusion; it is a design. By
              leveraging the CPA System, Leasing Agent System, Licensing Renewal
              System, Business Insurance System, Ray's University, and the
              Cleaning & Maintenance System, every store owner gains confidence,
              consistency, and community.
            </p>
            <div className="bg-white/10 p-8 rounded-lg backdrop-blur-sm border border-orange-500/30">
              <p className="text-2xl font-semibold text-white">
                Ownership becomes purposeful, profitable, and aligned with the
                mission of bringing wellness to every community.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="relative z-10 bg-black/30 backdrop-blur-sm py-16">
        <div className="container mx-auto px-6 text-center">
          <h3 className="text-2xl font-bold text-white mb-6">
            Ready to Experience Stress-Free Ownership?
          </h3>
          <button
            onClick={() => {
              try {
                // Navigate to the landing page and include a hash for the
                // pre-qualification section. LandingPage listens for hash
                // navigation and will smooth-scroll to `prequal-section`.
                // We also include a small timeout fallback to attempt to
                // scroll in case the LandingPage code hasn't mounted yet.
                navigate(`/#prequal-section`);

                // Fallback: if the element exists shortly after navigation,
                // scroll to it to ensure smooth UX in all environments.
                setTimeout(() => {
                  try {
                    const el = document.getElementById("prequal-section");
                    if (el)
                      el.scrollIntoView({ behavior: "smooth", block: "start" });
                  } catch (e) {}
                }, 120);
              } catch (err) {
                console.warn("Navigation failed:", err);
                try {
                  // Last resort: change location which will load the landing
                  // page and the hash will be available for LandingPage's
                  // hash handling logic.
                  window.location.href = "/#prequal-section";
                } catch (e) {}
              }
            }}
            className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-orange-500 to-red-500 rounded-full shadow-2xl hover:shadow-orange-500/25 transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-orange-600 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full"></span>
            <span className="relative">
              Learn More About Ray's Healthy Living
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SystemsPage;
