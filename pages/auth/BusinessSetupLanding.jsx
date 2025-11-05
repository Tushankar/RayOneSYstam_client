import React from "react";
import { useNavigate } from "react-router-dom";
import { Star, Users, Zap, Receipt, User } from "lucide-react";

export default function BusinessSetupLanding() {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen text-white relative overflow-hidden"
      style={{ backgroundColor: "#111111" }}
    >
      <div className="relative z-10">
        <nav className="flex items-center justify-between px-6 py-4 lg:px-12">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center">
              <img
                src="/logoPng.png"
                alt="rayOne logo"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-xl font-bold text-white">rayOne</span>
          </div>

          <div className="hidden md:flex items-center space-x-6">
            <span className="text-gray-400 hover:text-white transition-colors cursor-pointer">
              Business Setup Guide
            </span>
            <span className="text-gray-400 hover:text-white transition-colors cursor-pointer">
              Setup Store
            </span>
            <span className="text-gray-400 hover:text-white transition-colors cursor-pointer">
              Hire Experts
            </span>
            <span className="text-gray-400 hover:text-white transition-colors cursor-pointer">
              Pricing
            </span>
            <span className="text-gray-400 hover:text-white transition-colors cursor-pointer">
              Contact Us
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <button className="text-gray-400 font-semibold hover:text-white transition-colors">
              Admin
            </button>
            <button
              onClick={() => navigate("/login")}
              className="text-gray-400 font-semibold hover:text-white transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate("/signup")}
              className="bg-white text-black px-3 py-1 rounded-md font-medium text-sm hover:bg-gray-100 transition-colors"
              style={{ minWidth: 84 }}
            >
              Start Free
            </button>
          </div>
        </nav>

        <div className="px-6 py-12 lg:px-12 lg:py-20">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                <div className="space-y-6">
                  <h1 className="text-5xl lg:text-6xl font-bold leading-tight text-white">
                    How I set up my{" "}
                    <span style={{ color: "#E4631F" }}>business</span>
                  </h1>
                  <p className="text-xl text-gray-400 leading-relaxed">
                    A concise walkthrough showing the steps, tools and choices I
                    used to launch a store and scale it.
                  </p>
                </div>

                <div className="flex max-w-md">
                  <input
                    type="text"
                    placeholder="Enter your email"
                    className="flex-1 placeholder-gray-400 px-6 py-3 rounded-l-full dark-input focus:outline-none"
                  />
                  <button
                    className="text-white px-6 py-3 rounded-r-full font-medium transition-all hover:opacity-90 whitespace-nowrap"
                    style={{ backgroundColor: "#E4631F" }}
                  >
                    Get the Guide
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-8">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">G</span>
                    </div>
                    <div>
                      <div className="flex items-center space-x-1 mb-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-4 h-4 fill-yellow-400 text-yellow-400"
                          />
                        ))}
                      </div>
                      <p className="text-sm text-gray-400">
                        Real steps I followed
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                      <Zap className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-1 mb-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-4 h-4 fill-yellow-400 text-yellow-400"
                          />
                        ))}
                      </div>
                      <p className="text-sm text-gray-400">
                        Tools, templates and checklists
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div
                  className="relative rounded-2xl p-8"
                  style={{
                    background: "linear-gradient(135deg, #E4631F, #d55a1c)",
                  }}
                >
                  <div
                    className="relative rounded-xl overflow-hidden shadow-2xl"
                    style={{
                      backgroundImage:
                        "url('https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1400&q=80')",
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  >
                    <div className="absolute inset-0 bg-black/50 pointer-events-none"></div>
                    <div className="px-6 py-4 border-b relative">
                      <div className="relative flex items-center justify-between">
                        <h3 className="text-white font-semibold">
                          My Setup Snapshot
                        </h3>
                        <div className="flex space-x-2">
                          <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                          <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                          <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 relative">
                      <div className="flex items-center space-x-4 mb-6">
                        <img
                          src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face"
                          alt="Profile"
                          className="w-16 h-16 rounded-full object-cover"
                        />
                        <div>
                          <h4 className="text-white font-semibold">
                            Jane Developer
                          </h4>
                          <p className="text-gray-200">Founder & Operator</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="rounded-lg p-4 flex items-center justify-between bg-transparent">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-gray-700 rounded flex items-center justify-center">
                              <span className="text-white text-xs">💰</span>
                            </div>
                            <span className="text-white">
                              First month revenue
                            </span>
                          </div>
                          <span className="font-semibold text-white">
                            $1,200
                          </span>
                        </div>

                        <div className="rounded-lg p-4 flex items-center space-x-3 bg-transparent">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: "#E4631F" }}
                          >
                            <Users className="w-4 h-4 text-white" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-200">
                              First 100 customers
                            </p>
                            <p className="font-semibold text-white">
                              Milestone reached
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="pt-6">
                        <button
                          onClick={() =>
                            navigate("/dashboard/business-setup-guide")
                          }
                          className="bg-white text-black px-6 py-3 rounded-lg font-medium hover:bg-gray-100"
                        >
                          View full setup guide
                        </button>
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
  );
}
