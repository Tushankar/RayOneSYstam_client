import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import GoogleTranslator from "./GoogleTranslator.jsx";

const Navbar = ({ scrollOrNavigate }) => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 text-white"
      style={{
        backgroundColor: "#76A13D",
        width: "100vw",
        overflowX: "hidden",
      }}
    >
      {/* Background Grid Pattern */}
      <div className="absolute inset-0">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="navbar-grid"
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
          </defs>
          <rect width="100%" height="100%" fill="url(#navbar-grid)" />
        </svg>
      </div>

      {/* Navigation Content */}
      <nav
        className="relative z-10 flex items-center justify-between px-2 sm:px-4 md:px-6 py-3 sm:py-4 lg:px-12"
        style={{ maxWidth: "100vw", overflowX: "hidden" }}
      >
        <div
          className="flex items-center space-x-0 cursor-pointer"
          onClick={() => scrollOrNavigate("hero")}
          role="button"
          aria-label="Go to top"
        >
          {/* Slight translucent background and larger size so logo is visible without a white border */}
          <div
            className="w-9 h-9 sm:w-12 sm:h-12 rounded-lg overflow-hidden flex items-center justify-center p-1 sm:p-1.5 drop-shadow-lg"
            style={{ backgroundColor: "rgba(255,255,255,0.18)" }}
          >
            <img
              src="/logoPng.png"
              alt="rayOne logo"
              className="w-full h-full object-contain drop-shadow-lg brightness-110"
            />
          </div>
          <div className="flex flex-col leading-tight select-none -ml-0.5">
            <span className="text-lg sm:text-xl font-bold text-white">
              ayOne
            </span>
            <span className="text-sm text-orange-400 font-bold -mt-0.5">
              System
            </span>
          </div>
        </div>

        <div className="hidden lg:flex items-center space-x-4 xl:space-x-8">
          <span
            onClick={() =>
              scrollOrNavigate("about-opportunity", "/business-setup")
            }
            className="text-gray-200 hover:text-orange-400 text-base sm:text-lg font-extrabold tracking-wide drop-shadow-lg transition-colors transform duration-200 ease-out hover:scale-105 cursor-pointer whitespace-nowrap flex-shrink-0 nav-underline"
          >
            About the Opportunity
          </span>
          <span
            onClick={() => scrollOrNavigate("case-study")}
            className="text-gray-200 hover:text-orange-400 text-base sm:text-lg font-extrabold tracking-wide drop-shadow-lg transition-colors transform duration-200 ease-out hover:scale-105 cursor-pointer whitespace-nowrap flex-shrink-0 nav-underline"
          >
            Case Study
          </span>
          <span
            onClick={() => scrollOrNavigate("what-they-get")}
            className="text-gray-200 hover:text-orange-400 text-base sm:text-lg font-extrabold tracking-wide drop-shadow-lg transition-colors transform duration-200 ease-out hover:scale-105 cursor-pointer whitespace-nowrap flex-shrink-0 nav-underline"
          >
            What They Get
          </span>
          <span
            onClick={() => scrollOrNavigate("market-opportunity")}
            className="text-gray-200 hover:text-orange-400 text-base sm:text-lg font-extrabold tracking-wide drop-shadow-lg transition-colors transform duration-200 ease-out hover:scale-105 cursor-pointer whitespace-nowrap flex-shrink-0 nav-underline"
          >
            Market Opportunity
          </span>

          <span
            onClick={() => scrollOrNavigate("book-consultation")}
            className="text-gray-200 hover:text-orange-400 text-base sm:text-lg font-extrabold tracking-wide drop-shadow-lg transition-colors transform duration-200 ease-out hover:scale-105 cursor-pointer whitespace-nowrap flex-shrink-0 nav-underline"
          >
            Book Consultation
          </span>
          <button
            onClick={() =>
              window.open(
                "https://retailer-wholesaler-website.netlify.app/",
                "_blank"
              )
            }
            className="items-center justify-center whitespace-nowrap rounded-md text-xs xl:text-sm font-bold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 cursor-pointer bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 hover:scale-105 active:scale-95 px-3 xl:px-4 py-0.5 xl:py-1 inline-flex w-auto shadow-2xl hover:shadow-orange-400/25"
            style={{ minWidth: 80, border: "2px solid white" }}
          >
            <span className="text-white font-extrabold text-sm tracking-wide drop-shadow-lg">
              Retail Store
            </span>
          </button>
        </div>

        <div className="flex items-center space-x-1 sm:space-x-2 lg:space-x-4">
          <GoogleTranslator />

          <button
            onClick={() => navigate("/login")}
            className="hidden lg:block items-center justify-center whitespace-nowrap rounded-md text-xs xl:text-sm font-bold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 cursor-pointer bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 hover:scale-105 active:scale-95 px-3 xl:px-4 py-0.5 xl:py-1 inline-flex w-auto shadow-2xl hover:shadow-orange-500/25"
            style={{ minWidth: 80, border: "2px solid rgba(255,255,255,0.08)" }}
          >
            <span className="text-white font-extrabold text-sm tracking-wide drop-shadow-lg">
              Start Free
            </span>
          </button>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden text-white p-1 sm:p-1.5"
            aria-label="Toggle menu"
          >
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={
                  mobileMenuOpen
                    ? "M6 18L18 6M6 6l12 12"
                    : "M4 6h16M4 12h16M4 18h16"
                }
              />
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/95"
          style={{ minWidth: "100vw" }}
        >
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-3 sm:p-4">
              <div
                className="flex items-center space-x-0.5 cursor-pointer"
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollOrNavigate("hero");
                }}
                role="button"
                aria-label="Go to top"
              >
                <div
                  className="w-9 h-9 rounded-lg overflow-hidden flex items-center justify-center p-1 drop-shadow-lg"
                  style={{ backgroundColor: "rgba(255,255,255,0.18)" }}
                >
                  <img
                    src="/logoPng.png"
                    alt="rayOne logo"
                    className="w-full h-full object-contain drop-shadow-lg brightness-110"
                  />
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="text-lg font-bold text-white">rayOne</span>
                  <span className="text-xs text-orange-400 font-bold -mt-0.5">
                    System
                  </span>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="text-white p-2"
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
            </div>
            <nav className="flex-1 px-3 sm:px-4 py-6 sm:py-8 space-y-4 sm:space-y-6">
              <button
                onClick={() => {
                  scrollOrNavigate("about-opportunity", "/business-setup");
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left text-white hover:text-orange-400 text-lg font-extrabold tracking-wide drop-shadow-lg py-2 transition-colors nav-underline"
              >
                About the Opportunity
              </button>
              <button
                onClick={() => {
                  scrollOrNavigate("case-study");
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left text-white hover:text-orange-400 text-lg font-extrabold tracking-wide drop-shadow-lg py-2 transition-colors nav-underline"
              >
                Case Study
              </button>
              <button
                onClick={() => {
                  scrollOrNavigate("what-they-get");
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left text-white hover:text-orange-400 text-lg font-extrabold tracking-wide drop-shadow-lg py-2 transition-colors nav-underline"
              >
                What They Get
              </button>
              <button
                onClick={() => {
                  scrollOrNavigate("market-opportunity");
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left text-white hover:text-orange-400 text-lg font-extrabold tracking-wide drop-shadow-lg py-2 transition-colors nav-underline"
              >
                Market Opportunity
              </button>

              <button
                onClick={() => {
                  scrollOrNavigate("book-consultation");
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left text-white hover:text-orange-400 text-lg font-extrabold tracking-wide drop-shadow-lg py-2 transition-colors nav-underline"
              >
                Book Consultation
              </button>
              <button
                onClick={() => {
                  window.open(
                    "https://retailer-wholesaler-website.netlify.app/",
                    "_blank"
                  );
                  setMobileMenuOpen(false);
                }}
                className="w-full items-center justify-center whitespace-nowrap rounded-md text-sm font-bold transition-all duration-300 cursor-pointer bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 px-4 py-2 inline-flex shadow-2xl hover:shadow-orange-400/25"
                style={{ border: "2px solid white" }}
              >
                <span className="text-white font-extrabold text-sm tracking-wide drop-shadow-lg">
                  Retail Store
                </span>
              </button>
            </nav>
            <div className="p-3 sm:p-4 space-y-3 sm:space-y-4 border-t border-gray-800">
              <div className="flex justify-center py-1 sm:py-2">
                <GoogleTranslator />
              </div>

              <button
                onClick={() => {
                  navigate("/login");
                  setMobileMenuOpen(false);
                }}
                className="w-full items-center justify-center whitespace-nowrap rounded-md text-sm font-bold transition-all duration-300 cursor-pointer bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 px-4 py-1 inline-flex w-auto shadow-2xl hover:shadow-orange-500/25"
              >
                <span className="text-white font-extrabold text-sm tracking-wide drop-shadow-lg">
                  Start Free
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
