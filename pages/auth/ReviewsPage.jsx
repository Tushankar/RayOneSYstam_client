import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Star, Check, Quote, Users, TrendingUp, Award } from "lucide-react";
import { API_BASE_URL } from "../../src/config/firebase.js";
import { useTranslation } from "../../src/contexts/TranslationContext.jsx";
import GoogleTranslator from "../../components/GoogleTranslator.jsx";

function ReviewsPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [showReviews, setShowReviews] = useState(false);
  const [showSuccessStories, setShowSuccessStories] = useState(false);
  const [showGoogleReviews, setShowGoogleReviews] = useState(false);
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [currentGoogleReviewIndex, setCurrentGoogleReviewIndex] = useState(0);
  const [showRaymanReviews, setShowRaymanReviews] = useState(false);
  const [currentRaymanReviewIndex, setCurrentRaymanReviewIndex] = useState(0);
  const [showChamberReviews, setShowChamberReviews] = useState(false);
  const [currentChamberReviewIndex, setCurrentChamberReviewIndex] = useState(0);
  const [googleReviews, setGoogleReviews] = useState([]);
  const [googleReviewsLoading, setGoogleReviewsLoading] = useState(false);
  const navigate = useNavigate();
  const { currentLanguage, forceTranslation } = useTranslation();
  const [showConsent, setShowConsent] = useState(false);
  const [consentLoading, setConsentLoading] = useState(false);
  const [showResubscribe, setShowResubscribe] = useState(false);
  const [resubscribeLoading, setResubscribeLoading] = useState(false);

  // Extended reviews data
  const allReviews = [
    {
      name: "Sarah Johnson",
      text: "Ray's system helped me open my vitamin store in just 3 months. The support is incredible! I went from zero experience to running a profitable business.",
      location: "Phoenix, AZ",
      rating: 5,
      date: "2 weeks ago",
      verified: true,
      avatar: "SJ",
    },
    {
      name: "Mike Chen",
      text: "From zero experience to a thriving business. The System Guide and mentorship made all the difference. My monthly revenue has exceeded my expectations.",
      location: "Seattle, WA",
      rating: 5,
      date: "1 month ago",
      verified: true,
      avatar: "MC",
    },
    {
      name: "Lisa Rodriguez",
      text: "Best investment I've made. My store is profitable and growing every month. Ray's guidance helped me avoid common pitfalls.",
      location: "Austin, TX",
      rating: 5,
      date: "3 weeks ago",
      verified: true,
      avatar: "LR",
    },
    {
      name: "David Kim",
      text: "The community support is amazing. Everyone helps each other succeed. I've made lifelong friends and business connections.",
      location: "Denver, CO",
      rating: 5,
      date: "1 week ago",
      verified: true,
      avatar: "DK",
    },
    {
      name: "Jennifer Smith",
      text: "Ray's method is proven and reliable. My health store is now the go-to place in my neighborhood. Customer satisfaction is through the roof!",
      location: "Miami, FL",
      rating: 5,
      date: "2 months ago",
      verified: true,
      avatar: "JS",
    },
    {
      name: "Robert Thompson",
      text: "The step-by-step guidance made everything simple. I was hesitant at first, but now I can't imagine doing anything else.",
      location: "Chicago, IL",
      rating: 5,
      date: "5 days ago",
      verified: true,
      avatar: "RT",
    },
    {
      name: "Maria Garcia",
      text: "Exceeded all my expectations. The training materials are comprehensive and the ongoing support is phenomenal.",
      location: "Los Angeles, CA",
      rating: 5,
      date: "1 month ago",
      verified: true,
      avatar: "MG",
    },
    {
      name: "James Wilson",
      text: "Ray's program changed my life. From struggling financially to building a sustainable business. Highly recommend to anyone serious about success.",
      location: "Houston, TX",
      rating: 5,
      date: "3 weeks ago",
      verified: true,
      avatar: "JW",
    },
  ];

  // Success stories data
  const successStories = [
    {
      name: "Sarah Johnson",
      text: "I started with just $500 and Ray's System Guide. Within 6 months, I was making $8,000/month profit. My vitamin store is now the most trusted in Phoenix.",
      location: "Phoenix, AZ",
      rating: 5,
      date: "6 months ago",
      verified: true,
      avatar: "SJ",
      revenue: "$8,000/month",
      timeframe: "6 months",
    },
    {
      name: "Mike Chen",
      text: "Ray's system took me from unemployment to owning 3 supplement stores. The mentorship and support system is unmatched in the industry.",
      location: "Seattle, WA",
      rating: 5,
      date: "1 year ago",
      verified: true,
      avatar: "MC",
      revenue: "$25,000/month",
      timeframe: "8 months",
    },
    {
      name: "Lisa Rodriguez",
      text: "From struggling single mom to successful business owner. Ray's method gave me financial freedom and time with my kids.",
      location: "Austin, TX",
      rating: 5,
      date: "8 months ago",
      verified: true,
      avatar: "LR",
      revenue: "$12,000/month",
      timeframe: "5 months",
    },
    {
      name: "David Kim",
      text: "I quit my corporate job after 4 months of following Ray's system. Best decision I ever made. Now I help others do the same.",
      location: "Denver, CO",
      rating: 5,
      date: "10 months ago",
      verified: true,
      avatar: "DK",
      revenue: "$15,000/month",
      timeframe: "4 months",
    },
    {
      name: "Jennifer Smith",
      text: "Ray's proven system transformed my life. From zero business experience to running a 7-figure operation in under 2 years.",
      location: "Miami, FL",
      rating: 5,
      date: "2 years ago",
      verified: true,
      avatar: "JS",
      revenue: "$50,000/month",
      timeframe: "18 months",
    },
    {
      name: "Robert Thompson",
      text: "The step-by-step approach made everything crystal clear. I went from skeptical to successful in record time.",
      location: "Chicago, IL",
      rating: 5,
      date: "7 months ago",
      verified: true,
      avatar: "RT",
      revenue: "$18,000/month",
      timeframe: "6 months",
    },
  ];

  // Professional reviews about Rayman Khan
  const raymanReviews = [
    {
      name: "Dr. Sarah Martinez",
      text: "Rayman's expertise in nutrition is extraordinary. He took the time to understand my health goals and recommended the perfect supplement regimen. His knowledge of natural healing is unmatched.",
      location: "Baltimore, MD",
      rating: 5,
      date: "2 weeks ago",
      verified: true,
      avatar: "SM",
      profession: "Physician",
    },
    {
      name: "Michael Johnson",
      text: "I've been working with Rayman for over 3 years. His personalized approach to wellness has transformed my health. He doesn't just sell supplements - he educates and empowers you.",
      location: "Annapolis, MD",
      rating: 5,
      date: "1 month ago",
      verified: true,
      avatar: "MJ",
      profession: "Fitness Coach",
    },
    {
      name: "Lisa Chen",
      text: "Rayman Khan is a true health advocate. When I was struggling with chronic fatigue, he spent hours researching the right combination of supplements. His dedication to his clients is remarkable.",
      location: "Washington, DC",
      rating: 5,
      date: "3 weeks ago",
      verified: true,
      avatar: "LC",
      profession: "Nutritionist",
    },
    {
      name: "Robert Williams",
      text: "What sets Rayman apart is his genuine care for each customer. He follows up, adjusts recommendations, and truly invests in your health journey. Ray's Healthy Living is lucky to have him.",
      location: "Frederick, MD",
      rating: 5,
      date: "2 months ago",
      verified: true,
      avatar: "RW",
      profession: "Health Consultant",
    },
    {
      name: "Jennifer Adams",
      text: "Rayman's holistic approach to health is refreshing. He considers your lifestyle, diet, and goals before making any recommendations. His integrity and knowledge are second to none.",
      location: "Rockville, MD",
      rating: 5,
      date: "1 week ago",
      verified: true,
      avatar: "JA",
      profession: "Wellness Coach",
    },
    {
      name: "David Thompson",
      text: "I've consulted with many health professionals, but Rayman Khan stands out. His passion for helping others achieve optimal health is evident in every interaction. Truly exceptional service.",
      location: "Silver Spring, MD",
      rating: 5,
      date: "3 weeks ago",
      verified: true,
      avatar: "DT",
      profession: "Pharmacist",
    },
  ];

  // Chamber of Commerce first 5-star reviews (provided static list)
  const chamberReviews = [
    {
      name: "Holly Grimes",
      text: "Ray is the best and so are his products!",
      location: "Google",
      rating: 5,
      date: "Nov 11th, 2023",
      avatar: "HG",
    },
    {
      name: "piggy and sans yeet",
      text: "Ray is so kind and helpful! He knows just what I need. He actually takes time to understand what you are actually looking for!",
      location: "Google",
      rating: 5,
      date: "Nov 7th, 2023",
      avatar: "PS",
    },
    {
      name: "monique washington",
      text: "I lovvvvveeeeeee Ray and his healthy healing plan....... visited his store today September 29th 2023 , he took his time with my girlfriend and I he gave us samples,so much knowledge, I purchased the best Seamoss I ever taste and I been taking Seamoss for years, I STRONGLY RECOMMEND ESP WATER, that water healed my girlfriend sore throat on the spot I can go on and on about this place.... I'm from Philly but I will be back soon LOVE YOU RAY",
      location: "Google",
      rating: 5,
      date: "Sep 29th, 2023",
      avatar: "MW",
    },
    {
      name: "Rama Latin",
      text: "I LOVE going into Rays - Healthy Living. Its always time well spent, I am learning how to care for myself and my family. My health is wealth goes without saying, I am extremely blessed every time I go in the store. If you havent been to this store (Located in Prince Frederick) Run dont walk, you wont be disappointed. Trust me!",
      location: "Google",
      rating: 5,
      date: "Sep 19th, 2023",
      avatar: "RL",
    },
    {
      name: "Irene Blackson",
      text: "My name is Irene, and my favorite destination for health-focused products and advice in Prince Frederick is Ray's Healthy Living Store. A couple months ago, I broke my ankle after a slip in my apartment. My doctor ended up giving me a foot brace, and it was a struggle to move around the house. Out of desperation, I sought out Ray. He gave me various supplements that ended up speeding my recovery greatly, and in less than 3 weeks I was out and walking without my foot brace. Another notable experience at Ray's Healthy Living Store was when I was grappling with a persistent thyroid issue for a year. The problem was showing no signs of improvement, despite the medication prescribed to me. Seeing how my ankle healed so quickly, I decided to give the nature-based medicine another chance. I had stopped by and spoke to ray about the issue, and that was when he told me about Sea Moss. I had tried if for a couple of weeks before having blood work done. When it was time for my bloodwork, both me and my doctor were shocked to see that my thyroid hormone production was perfectly normal, despite it being astoundingly rocky over the past year. If you want to feel great, and have your body working in ideal conditions, Rays Healthy Living store is the best place to go in Prince Frederick, and arguably, the entire state of Maryland. Thank you, Ray, for always having amazing customer service, and the help you've brought me and many others.",
      location: "Google",
      rating: 5,
      date: "Aug 4th, 2023",
      avatar: "IB",
    },
  ];

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Ensure translation happens when component mounts if Spanish is selected
  useEffect(() => {
    // Translation is handled centrally by TranslationContext; avoid
    // triggering a component-local translation on mount.
  }, [currentLanguage, forceTranslation]);

  // Auto-scroll reviews
  useEffect(() => {
    if (showReviews) {
      const interval = setInterval(() => {
        setCurrentReviewIndex((prev) => (prev + 1) % allReviews.length);
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [showReviews, allReviews.length]);

  // Auto-scroll success stories
  useEffect(() => {
    if (showSuccessStories) {
      const interval = setInterval(() => {
        setCurrentStoryIndex((prev) => (prev + 1) % successStories.length);
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [showSuccessStories, successStories.length]);

  // Auto-scroll Google reviews
  useEffect(() => {
    if (showGoogleReviews && googleReviews.length > 0) {
      const interval = setInterval(() => {
        setCurrentGoogleReviewIndex(
          (prev) => (prev + 1) % googleReviews.length
        );
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [showGoogleReviews, googleReviews.length]);

  // Auto-scroll Rayman reviews
  useEffect(() => {
    if (showRaymanReviews) {
      const interval = setInterval(() => {
        setCurrentRaymanReviewIndex(
          (prev) => (prev + 1) % raymanReviews.length
        );
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [showRaymanReviews, raymanReviews.length]);

  // Auto-scroll Chamber reviews
  useEffect(() => {
    if (showChamberReviews) {
      const interval = setInterval(() => {
        setCurrentChamberReviewIndex(
          (prev) => (prev + 1) % chamberReviews.length
        );
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [showChamberReviews, chamberReviews.length]);

  // Fetch Google reviews
  const fetchGoogleReviews = async () => {
    try {
      setGoogleReviewsLoading(true);
      const response = await fetch(`${API_BASE_URL}/reviews/google?limit=5`);

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.reviews && data.reviews.length > 0) {
          setGoogleReviews(data.reviews);
          console.log("Fetched Google reviews:", data.reviews);
          return;
        }
      }

      // Fallback to mock Google reviews if API fails or returns no data
      console.log("Using fallback Google reviews data");
      setGoogleReviews([
        {
          author_name: "Scott Fegan",
          rating: 5,
          text: "I stopped by Ray's recently and was really impressed! Ray knows his stuff. The store is well-organized with a great selection of vitamins and natural supplements.",
          relative_time_description: "3 weeks ago",
          place_name: "Ray's Healthy Living",
          isGoogleReview: true,
        },
        {
          author_name: "Holly Grimes",
          rating: 5,
          text: "Highest quality supplements hands down. Ray is helpful in every way. Been coming here for many years and always satisfied.",
          relative_time_description: "2 months ago",
          place_name: "Ray's Healthy Living",
          isGoogleReview: true,
        },
        {
          author_name: "Robert Gillett",
          rating: 5,
          text: "You can go to a grocery or drug store and take your chances, or you can visit Ray's and quickly upgrade your health with quality supplements.",
          relative_time_description: "2 months ago",
          place_name: "Ray's Healthy Living",
          isGoogleReview: true,
        },
        {
          author_name: "Ida Gross",
          rating: 5,
          text: "Omg, where do I start? I am a cancer patient who is currently in remission! I stumbled across Mr. Ray and his knowledge is beyond amazing.",
          relative_time_description: "2 months ago",
          place_name: "Ray's Healthy Living",
          isGoogleReview: true,
        },
      ]);
    } catch (error) {
      console.error("Error fetching Google reviews:", error);
      // Use fallback data on error
      setGoogleReviews([
        {
          author_name: "Scott Fegan",
          rating: 5,
          text: "I stopped by Ray's recently and was really impressed! Ray knows his stuff. The store is well-organized with a great selection of vitamins and natural supplements.",
          relative_time_description: "3 weeks ago",
          place_name: "Ray's Healthy Living",
          isGoogleReview: true,
        },
      ]);
    } finally {
      setGoogleReviewsLoading(false);
    }
  };

  // Fetch Google reviews on component mount
  useEffect(() => {
    fetchGoogleReviews();
  }, []);

  const handleViewReviews = () => {
    setShowReviews(true);
  };

  const handleViewSuccessStories = () => {
    setShowSuccessStories(true);
  };

  const handleViewGoogleReviews = () => {
    setShowGoogleReviews(true);
  };

  const handleViewRaymanReviews = () => {
    setShowRaymanReviews(true);
  };

  const handleViewChamberReviews = () => {
    setShowChamberReviews(true);
  };

  const handleViewAllReviews = () => {
    setShowReviews(true);
    // small delay to ensure reviews section is rendered, then scroll
    setTimeout(() => {
      const el = document.getElementById("community-reviews-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 250);
  };

  const handleJoinCommunity = () => {
    const ctaSection = document.getElementById("join-movement-section");
    if (ctaSection) {
      ctaSection.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  };

  const handleJoinMovement = async () => {
    // show pre-consent modal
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

      if (!consentGiven) {
        setMessage({
          type: "success",
          text: "Okay — redirecting to book consultation.",
        });
        setShowConsent(false);
        setTimeout(() => {
          navigate("/");
          setTimeout(() => {
            const bookSection = document.getElementById("book-consultation");
            if (bookSection)
              bookSection.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
          }, 300);
        }, 600);
        return;
      }

      // consentGiven === true: set opt-in on server and start automation
      const res = await fetch(`${API_BASE_URL}/subscribe/start-automation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: subscriberEmail,
          name: subscriberName,
          language: currentLanguage,
          setOptIn: true,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        console.warn("Failed to start automation:", data.error || "");
        // If server indicates user unsubscribed, offer resubscribe option
        if (
          data &&
          data.error &&
          data.error.toLowerCase().includes("unsubscribed")
        ) {
          setShowResubscribe(true);
        } else {
          setMessage({
            type: "error",
            text: "Could not start automation. Please try again later.",
          });
        }
        setShowConsent(false);
        return;
      }

      setMessage({
        type: "success",
        text: "Welcome to the movement! Redirecting to the prequalification form...",
      });
      setShowConsent(false);

      setTimeout(() => {
        navigate("/");
        setTimeout(() => {
          const bookSection = document.getElementById("book-consultation");
          if (bookSection)
            bookSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 300);
      }, 1200);
    } catch (err) {
      console.error("confirmConsentAndJoin error:", err);
      setMessage({
        type: "error",
        text: err.message || "Something went wrong.",
      });
    } finally {
      setConsentLoading(false);
    }
  };

  const handleResubscribe = async () => {
    try {
      setResubscribeLoading(true);
      setMessage(null);
      const subscriberEmail = sessionStorage.getItem("subscriber_email");
      if (!subscriberEmail) {
        setMessage({ type: "error", text: "No subscriber email available." });
        return;
      }

      const res = await fetch(`${API_BASE_URL}/subscribe/resubscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: subscriberEmail }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setMessage({ type: "error", text: data.error || "Resubscribe failed" });
        return;
      }

      // After resubscribing, attempt to start automation and set opt-in
      await confirmConsentAndJoin(true);
    } catch (err) {
      console.error("Resubscribe error:", err);
      setMessage({
        type: "error",
        text: "Resubscribe failed. Please try again.",
      });
    } finally {
      setResubscribeLoading(false);
      setShowResubscribe(false);
    }
  };

  return (
    <div
      className="min-h-screen text-white relative"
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

      {/* All content with relative positioning */}
      <div className="relative z-10">
        {/* Enhanced Header */}
        <header className="relative py-12 border-b border-gray-700/50 bg-gradient-to-r from-gray-900/95 to-black/95 backdrop-blur-sm">
          {/* Background image from Unsplash placed behind the subtle gradient overlay */}
          <div
            className="absolute inset-0 bg-cover bg-center z-0"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1600&q=80')",
            }}
          ></div>
          {/* Dark overlay to ensure text contrast */}
          <div className="absolute inset-0 bg-black/60 z-10"></div>
          {/* Subtle color tint on top of dark overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10 z-10 pointer-events-none"></div>
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 z-20">
            <div className="text-center">
              <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 tracking-tight">
                Ray's Healthy Living
              </h1>
              <p className="text-xl text-gray-300 font-medium">
                Trusted by 250+ successful entrepreneurs worldwide
              </p>

              {/* Language Toggle */}
              <div className="flex justify-center mb-4 mt-6">
                <GoogleTranslator from="en" to="es" />
              </div>

              <div className="flex justify-center items-center gap-2 mt-4">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-6 h-6 fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
                <span className="text-lg font-bold text-yellow-400 ml-2">
                  4.9/5
                </span>
                <span className="text-gray-400">• 127+ Reviews</span>
              </div>
            </div>
          </div>
        </header>

        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
            {/* Trust Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-20">
              {[
                {
                  icon: Users,
                  number: "250+",
                  label: "Active Partners",
                  color: "blue",
                  image:
                    "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&q=60",
                },
                {
                  icon: Star,
                  number: "4.9",
                  label: "Average Rating",
                  color: "yellow",
                  image:
                    "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?auto=format&fit=crop&w=1200&q=60",
                },
                {
                  icon: TrendingUp,
                  number: "$2.3M+",
                  label: "Revenue Generated",
                  color: "green",
                  image:
                    "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=1200&q=60",
                },
                {
                  icon: Award,
                  number: "127+",
                  label: "Verified Reviews",
                  color: "purple",
                  image:
                    "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=60",
                },
              ].map((stat, index) => {
                const getColorClasses = (color) => {
                  switch (color) {
                    case "blue":
                      return "text-blue-400";
                    case "yellow":
                      return "text-yellow-400";
                    case "green":
                      return "text-green-400";
                    case "purple":
                      return "text-purple-400";
                    default:
                      return "text-gray-400";
                  }
                };
                return (
                  <div
                    key={index}
                    className="relative text-center p-6 bg-gray-800/30 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-700/30 transition-all duration-300 overflow-hidden"
                  >
                    {/* Background image behind the stat */}
                    {stat.image && (
                      <img
                        src={stat.image}
                        alt={`${stat.label} background`}
                        loading="lazy"
                        onError={(e) =>
                          (e.currentTarget.style.display = "none")
                        }
                        className="absolute inset-0 w-full h-full object-cover z-0"
                      />
                    )}
                    {/* Subtle dark overlay for contrast */}
                    <div className="absolute inset-0 bg-black/45 z-10 pointer-events-none" />

                    <stat.icon
                      className={`w-12 h-12 mx-auto mb-4 relative z-20 ${getColorClasses(
                        stat.color
                      )}`}
                    />
                    <div className="text-3xl font-bold mb-2 relative z-20 text-white drop-shadow-lg">
                      {stat.number}
                    </div>
                    <div className="text-gray-200 font-medium relative z-20">
                      {stat.label}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Google Reviews Section */}
            <div className="mb-20">
              <div className="bg-gradient-to-br from-green-500/20 to-blue-500/20 backdrop-blur-sm rounded-3xl border border-green-500/40 p-8 shadow-2xl">
                <div className="max-w-4xl mx-auto text-center">
                  <div className="inline-flex items-center gap-3 bg-green-500/20 px-6 py-3 rounded-full border border-green-500/30 mb-6">
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        fill="#4285F4"
                      />
                      <path
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        fill="#34A853"
                      />
                      <path
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        fill="#FBBC05"
                      />
                      <path
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        fill="#EA4335"
                      />
                    </svg>
                    <span className="text-green-300 font-semibold">
                      Google Verified Reviews
                    </span>
                  </div>

                  <h2 className="text-3xl sm:text-4xl font-bold text-white mb-5 leading-tight">
                    Real Reviews From Google Maps
                  </h2>
                  <p className="text-lg text-gray-300 mb-8 leading-relaxed max-w-3xl mx-auto">
                    See what actual customers are saying about Ray's Healthy
                    Living on Google Maps. These verified reviews show the real
                    impact of our products and services.
                  </p>

                  <div className="flex justify-center items-center gap-4 mb-6">
                    <div className="flex items-center gap-2 bg-green-500/20 px-4 py-2 rounded-full border border-green-500/30">
                      <svg
                        className="w-5 h-5"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          fill="#4285F4"
                        />
                        <path
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          fill="#34A853"
                        />
                        <path
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                          fill="#FBBC05"
                        />
                        <path
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                          fill="#EA4335"
                        />
                      </svg>
                      <span className="text-green-300 font-semibold">
                        Google Reviews
                      </span>
                    </div>
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-6 h-6 fill-yellow-400 text-yellow-400 drop-shadow-lg"
                        />
                      ))}
                    </div>
                    <span className="text-2xl font-bold text-yellow-400">
                      4.3
                    </span>
                    <div className="h-6 w-px bg-gray-600 mx-2"></div>
                    <span className="text-gray-300 text-base">
                      {googleReviews.length} Google Reviews
                    </span>
                  </div>

                  <button
                    onClick={handleViewGoogleReviews}
                    disabled={googleReviewsLoading}
                    className="inline-flex items-center gap-3 px-10 py-4 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-bold rounded-2xl transition-all duration-300 text-lg shadow-xl hover:shadow-green-500/30 transform hover:scale-105 disabled:opacity-50"
                  >
                    {googleReviewsLoading ? (
                      <>
                        <svg
                          className="animate-spin h-5 w-5"
                          viewBox="0 0 24 24"
                        >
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
                        Loading Google Reviews...
                      </>
                    ) : (
                      <>
                        <Check className="w-5 h-5" />
                        View Google Reviews
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Moving Google Reviews Section */}
            {showGoogleReviews && googleReviews.length > 0 && (
              <div className="mb-20 animate-fade-in">
                <div className="bg-gradient-to-br from-green-500/20 to-blue-500/20 backdrop-blur-sm rounded-3xl border border-green-500/40 p-8 shadow-2xl">
                  <h3 className="text-3xl font-bold text-center text-white mb-10 flex items-center justify-center gap-3">
                    <svg
                      className="w-8 h-8"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        fill="#4285F4"
                      />
                      <path
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        fill="#34A853"
                      />
                      <path
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        fill="#FBBC05"
                      />
                      <path
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        fill="#EA4335"
                      />
                    </svg>
                    Verified Google Reviews
                  </h3>

                  {/* Moving Google Reviews Carousel */}
                  <div className="relative max-w-4xl mx-auto">
                    <div className="overflow-hidden rounded-2xl">
                      <div
                        className="flex transition-transform duration-500 ease-in-out"
                        style={{
                          transform: `translateX(-${
                            currentGoogleReviewIndex * 100
                          }%)`,
                        }}
                      >
                        {googleReviews.map((review, index) => (
                          <div
                            key={index}
                            className="w-full flex-shrink-0 px-4"
                          >
                            <div className="bg-gradient-to-br from-green-700/60 to-blue-800/60 backdrop-blur-sm rounded-2xl p-6 border border-green-600/50 shadow-xl">
                              <div className="flex items-center gap-1 mb-4">
                                {[...Array(review.rating)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className="w-4 h-4 fill-yellow-400 text-yellow-400"
                                  />
                                ))}
                                <span className="ml-2 text-sm text-green-300">
                                  {review.relative_time_description}
                                </span>
                              </div>

                              <Quote className="w-6 h-6 text-green-400 mb-3" />
                              <p className="text-green-100 text-base mb-6 leading-relaxed italic">
                                "{review.text}"
                              </p>

                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-base shadow-lg">
                                    {review.author_name.charAt(0)}
                                  </div>
                                  <div>
                                    <div className="font-bold text-white text-base">
                                      {review.author_name}
                                    </div>
                                    <div className="text-green-300 text-sm">
                                      {review.place_name}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 bg-green-500/20 px-3 py-1.5 rounded-full border border-green-500/30">
                                  <svg
                                    className="w-3 h-3"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                  >
                                    <path
                                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                      fill="#4285F4"
                                    />
                                    <path
                                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                      fill="#34A853"
                                    />
                                    <path
                                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                      fill="#FBBC05"
                                    />
                                    <path
                                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                      fill="#EA4335"
                                    />
                                  </svg>
                                  <span className="text-green-400 font-medium text-xs">
                                    Google Verified
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Google Review indicators */}
                    <div className="flex justify-center gap-2 mt-8">
                      {googleReviews.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentGoogleReviewIndex(index)}
                          className={`w-3 h-3 rounded-full transition-all duration-300 ${
                            index === currentGoogleReviewIndex
                              ? "bg-green-500 w-8"
                              : "bg-gray-600 hover:bg-gray-500"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Chamber of Commerce Section */}
            <div className="mb-20">
              <div className="bg-gradient-to-br from-amber-400/10 to-yellow-500/10 backdrop-blur-sm rounded-3xl border border-amber-400/30 p-8 shadow-2xl">
                <div className="max-w-4xl mx-auto text-center">
                  <div className="inline-flex items-center gap-3 bg-amber-400/10 px-6 py-3 rounded-full border border-amber-400/20 mb-6">
                    <svg
                      className="w-5 h-5 text-amber-400"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M12 2l3 7h7l-5.5 4 2 7L12 16l-6.5 4 2-7L2 9h7z" />
                    </svg>
                    <span className="text-amber-300 font-semibold">
                      Chamber of Commerce
                    </span>
                  </div>

                  <h2 className="text-3xl sm:text-4xl font-bold text-white mb-5 leading-tight">
                    Chamber of Commerce Highlights
                  </h2>
                  <p className="text-lg text-gray-300 mb-8 leading-relaxed max-w-3xl mx-auto">
                    Local Chamber recognition and top customer feedback — first
                    five 5-star reviews.
                  </p>

                  <div className="flex justify-center items-center gap-4 mb-6">
                    <div className="flex items-center gap-2 bg-amber-400/10 px-4 py-2 rounded-full border border-amber-400/20">
                      <svg
                        className="w-5 h-5 text-amber-400"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M12 2l3 7h7l-5.5 4 2 7L12 16l-6.5 4 2-7L2 9h7z" />
                      </svg>
                      <span className="text-amber-300 font-semibold">
                        Chamber Reviews
                      </span>
                    </div>
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-6 h-6 fill-yellow-400 text-yellow-400 drop-shadow-lg"
                        />
                      ))}
                    </div>
                    <span className="text-2xl font-bold text-yellow-400">
                      5.0
                    </span>
                    <div className="h-6 w-px bg-gray-600 mx-2"></div>
                    <span className="text-gray-300 text-base">
                      5 Local 5-star Reviews
                    </span>
                  </div>

                  <button
                    onClick={handleViewChamberReviews}
                    className="inline-flex items-center gap-3 px-10 py-4 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-white font-bold rounded-2xl transition-all duration-300 text-lg shadow-xl hover:shadow-amber-500/30 transform hover:scale-105"
                  >
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M12 2l3 7h7l-5.5 4 2 7L12 16l-6.5 4 2-7L2 9h7z" />
                    </svg>
                    View Chamber Reviews
                  </button>
                </div>
              </div>
            </div>

            {showChamberReviews && (
              <div className="mb-20 animate-fade-in">
                <div className="bg-gradient-to-br from-amber-400/10 to-yellow-500/10 backdrop-blur-sm rounded-3xl border border-amber-400/30 p-8 shadow-2xl">
                  <h3 className="text-3xl font-bold text-center text-white mb-10 flex items-center justify-center gap-3">
                    <svg
                      className="w-8 h-8 text-amber-400"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M12 2l3 7h7l-5.5 4 2 7L12 16l-6.5 4 2-7L2 9h7z" />
                    </svg>
                    Chamber of Commerce - Top 5 Reviews
                  </h3>

                  <div className="relative max-w-4xl mx-auto">
                    <div className="overflow-hidden rounded-2xl">
                      <div
                        className="flex transition-transform duration-500 ease-in-out"
                        style={{
                          transform: `translateX(-${
                            currentChamberReviewIndex * 100
                          }%)`,
                        }}
                      >
                        {chamberReviews.map((review, index) => (
                          <div
                            key={index}
                            className="w-full flex-shrink-0 px-4"
                          >
                            <div className="bg-gradient-to-br from-amber-700/40 to-yellow-800/40 backdrop-blur-sm rounded-2xl p-6 border border-amber-600/30 shadow-xl flex flex-col h-64">
                              <div className="flex items-center gap-1 mb-3">
                                {[...Array(review.rating)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className="w-4 h-4 fill-yellow-400 text-yellow-400"
                                  />
                                ))}
                                <span className="ml-2 text-sm text-amber-300">
                                  {review.date}
                                </span>
                              </div>

                              <Quote className="w-6 h-6 text-amber-300 mb-2" />
                              <div className="flex-1 overflow-auto text-amber-50 text-sm mb-4 leading-relaxed italic">
                                {review.text}
                              </div>

                              <div className="flex items-center justify-between mt-2">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-full flex items-center justify-center text-white font-bold text-base shadow-lg">
                                    {review.avatar}
                                  </div>
                                  <div>
                                    <div className="font-bold text-white text-base">
                                      {review.name}
                                    </div>
                                    <div className="text-amber-300 text-sm">
                                      {review.location}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 bg-amber-400/10 px-3 py-1.5 rounded-full border border-amber-400/20">
                                  <Check className="w-3 h-3 text-amber-300" />
                                  <span className="text-amber-300 font-medium text-xs">
                                    Verified
                                  </span>
                                </div>
                              </div>
                              {/* end card footer */}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-center gap-2 mt-8">
                      {chamberReviews.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentChamberReviewIndex(index)}
                          className={`w-3 h-3 rounded-full transition-all duration-300 ${
                            index === currentChamberReviewIndex
                              ? "bg-amber-500 w-8"
                              : "bg-gray-600 hover:bg-gray-500"
                          }`}
                        />
                      ))}
                    </div>

                    {/* Single View All button placed below the carousel */}
                    <div className="mt-6 flex justify-center">
                      <button
                        onClick={() => navigate("/chamber/bengal")}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500/90 hover:bg-amber-600 text-white font-semibold rounded-2xl transition-all duration-200 text-base shadow-sm"
                        aria-label="View all Chamber of Commerce reviews"
                      >
                        View all reviews
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Rayman Khan Professional Reviews Section */}
            <div className="mb-20">
              <div className="bg-gradient-to-br from-purple-500/20 to-indigo-500/20 backdrop-blur-sm rounded-3xl border border-purple-500/40 p-8 shadow-2xl">
                <div className="max-w-4xl mx-auto text-center">
                  <div className="inline-flex items-center gap-3 bg-purple-500/20 px-6 py-3 rounded-full border border-purple-500/30 mb-6">
                    <Award className="w-5 h-5 text-purple-400" />
                    <span className="text-purple-300 font-semibold">
                      Professional Testimonials
                    </span>
                  </div>

                  <h2 className="text-3xl sm:text-4xl font-bold text-white mb-5 leading-tight">
                    What Professionals Say About Rayman Khan
                  </h2>
                  <p className="text-lg text-gray-300 mb-8 leading-relaxed max-w-3xl mx-auto">
                    Healthcare professionals, nutritionists, and wellness
                    experts share their experiences working with Rayman Khan,
                    owner of Ray's Healthy Living. His expertise and dedication
                    have earned recognition from industry leaders.
                  </p>

                  <div className="flex justify-center items-center gap-4 mb-6">
                    <div className="flex items-center gap-2 bg-purple-500/20 px-4 py-2 rounded-full border border-purple-500/30">
                      <Users className="w-5 h-5 text-purple-400" />
                      <span className="text-purple-300 font-semibold">
                        Expert Reviews
                      </span>
                    </div>
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-6 h-6 fill-yellow-400 text-yellow-400 drop-shadow-lg"
                        />
                      ))}
                    </div>
                    <span className="text-2xl font-bold text-yellow-400">
                      5.0
                    </span>
                    <div className="h-6 w-px bg-gray-600 mx-2"></div>
                    <span className="text-gray-300 text-base">
                      {raymanReviews.length} Professional Reviews
                    </span>
                  </div>

                  <button
                    onClick={handleViewRaymanReviews}
                    className="inline-flex items-center gap-3 px-10 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-2xl transition-all duration-300 text-lg shadow-xl hover:shadow-purple-500/30 transform hover:scale-105"
                  >
                    <Award className="w-5 h-5" />
                    View Professional Reviews
                  </button>
                </div>
              </div>
            </div>

            {/* Moving Rayman Reviews Section */}
            {showRaymanReviews && (
              <div className="mb-20 animate-fade-in">
                <div className="bg-gradient-to-br from-purple-500/20 to-indigo-500/20 backdrop-blur-sm rounded-3xl border border-purple-500/40 p-8 shadow-2xl">
                  <h3 className="text-3xl font-bold text-center text-white mb-10 flex items-center justify-center gap-3">
                    <Award className="w-8 h-8 text-purple-400" />
                    Professional Reviews for Rayman Khan
                  </h3>

                  {/* Moving Rayman Reviews Carousel */}
                  <div className="relative max-w-4xl mx-auto">
                    <div className="overflow-hidden rounded-2xl">
                      <div
                        className="flex transition-transform duration-500 ease-in-out"
                        style={{
                          transform: `translateX(-${
                            currentRaymanReviewIndex * 100
                          }%)`,
                        }}
                      >
                        {raymanReviews.map((review, index) => (
                          <div
                            key={index}
                            className="w-full flex-shrink-0 px-4"
                          >
                            <div className="bg-gradient-to-br from-purple-700/60 to-indigo-800/60 backdrop-blur-sm rounded-2xl p-6 border border-purple-600/50 shadow-xl">
                              <div className="flex items-center gap-1 mb-4">
                                {[...Array(review.rating)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className="w-4 h-4 fill-yellow-400 text-yellow-400"
                                  />
                                ))}
                                <span className="ml-2 text-sm text-purple-300">
                                  {review.date}
                                </span>
                              </div>

                              <Quote className="w-6 h-6 text-purple-400 mb-3" />
                              <p className="text-purple-100 text-base mb-6 leading-relaxed italic">
                                "{review.text}"
                              </p>

                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-base shadow-lg">
                                    {review.avatar}
                                  </div>
                                  <div>
                                    <div className="font-bold text-white text-base">
                                      {review.name}
                                    </div>
                                    <div className="text-purple-300 text-sm">
                                      {review.profession} • {review.location}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 bg-purple-500/20 px-3 py-1.5 rounded-full border border-purple-500/30">
                                  <Check className="w-3 h-3 text-purple-400" />
                                  <span className="text-purple-400 font-medium text-xs">
                                    Verified Professional
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Rayman Review indicators */}
                    <div className="flex justify-center gap-2 mt-8">
                      {raymanReviews.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentRaymanReviewIndex(index)}
                          className={`w-3 h-3 rounded-full transition-all duration-300 ${
                            index === currentRaymanReviewIndex
                              ? "bg-purple-500 w-8"
                              : "bg-gray-600 hover:bg-gray-500"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Section 1: Professional Trust Building */}
            <div className="mb-20">
              <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/60 backdrop-blur-sm rounded-3xl border border-gray-700/50 p-8 shadow-2xl">
                <div className="max-w-4xl mx-auto text-center">
                  <div className="inline-flex items-center gap-3 bg-blue-500/20 px-6 py-3 rounded-full border border-blue-500/30 mb-6">
                    <Award className="w-5 h-5 text-blue-400" />
                    <span className="text-blue-300 font-semibold">
                      Verified Excellence
                    </span>
                  </div>

                  <h2 className="text-3xl sm:text-4xl font-bold text-white mb-5 leading-tight">
                    Trusted by Industry Leaders
                  </h2>
                  <p className="text-lg text-gray-300 mb-8 leading-relaxed max-w-3xl mx-auto">
                    Don't just take our word for it. Over 127 verified Google
                    reviews and 250+ successful partnerships demonstrate the
                    proven track record of Ray's Healthy Living methodology.
                  </p>

                  <div className="flex justify-center items-center gap-4 mb-6">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-6 h-6 fill-yellow-400 text-yellow-400 drop-shadow-lg"
                        />
                      ))}
                    </div>
                    <span className="text-2xl font-bold text-yellow-400">
                      4.9
                    </span>
                    <div className="h-6 w-px bg-gray-600 mx-2"></div>
                    <span className="text-gray-300 text-base">
                      127+ Verified Reviews
                    </span>
                  </div>

                  <button
                    onClick={handleViewReviews}
                    className="inline-flex items-center gap-3 px-10 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-2xl transition-all duration-300 text-lg shadow-xl hover:shadow-blue-500/30 transform hover:scale-105"
                  >
                    <Quote className="w-5 h-5" />
                    View Verified Reviews
                  </button>
                </div>
              </div>
            </div>

            {/* Moving Reviews Section */}
            {showReviews && (
              <div
                id="community-reviews-section"
                className="mb-20 animate-fade-in"
              >
                <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-sm rounded-3xl border border-gray-700/50 p-8 shadow-2xl">
                  <h3 className="text-3xl font-bold text-center text-white mb-10">
                    What Our Community Says
                  </h3>

                  {/* Moving Review Carousel */}
                  <div className="relative max-w-4xl mx-auto">
                    <div className="overflow-hidden rounded-2xl">
                      <div
                        className="flex transition-transform duration-500 ease-in-out"
                        style={{
                          transform: `translateX(-${
                            currentReviewIndex * 100
                          }%)`,
                        }}
                      >
                        {allReviews.map((review, index) => (
                          <div
                            key={index}
                            className="w-full flex-shrink-0 px-4"
                          >
                            <div className="bg-gradient-to-br from-gray-700/60 to-gray-800/60 backdrop-blur-sm rounded-2xl p-6 border border-gray-600/50 shadow-xl">
                              <div className="flex items-center gap-1 mb-4">
                                {[...Array(review.rating)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className="w-4 h-4 fill-yellow-400 text-yellow-400"
                                  />
                                ))}
                                <span className="ml-2 text-sm text-gray-400">
                                  {review.date}
                                </span>
                              </div>

                              <Quote className="w-6 h-6 text-gray-500 mb-3" />
                              <p className="text-gray-200 text-base mb-6 leading-relaxed italic">
                                {review.text}
                              </p>

                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-base shadow-lg">
                                    {review.avatar}
                                  </div>
                                  <div>
                                    <div className="font-bold text-white text-base">
                                      {review.name}
                                    </div>
                                    <div className="text-gray-400 text-sm">
                                      {review.location}
                                    </div>
                                  </div>
                                </div>

                                {review.verified && (
                                  <div className="flex items-center gap-2 bg-green-500/20 px-3 py-1.5 rounded-full border border-green-500/30">
                                    <Check className="w-3 h-3 text-green-400" />
                                    <span className="text-green-400 font-medium text-xs">
                                      Verified
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Review indicators */}
                    <div className="flex justify-center gap-2 mt-8">
                      {allReviews.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentReviewIndex(index)}
                          className={`w-3 h-3 rounded-full transition-all duration-300 ${
                            index === currentReviewIndex
                              ? "bg-blue-500 w-8"
                              : "bg-gray-600 hover:bg-gray-500"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* View All Reviews CTA (from Chamber) */}
            <div className="mb-10 text-center">
              <button
                onClick={handleViewAllReviews}
                className="inline-flex items-center gap-3 px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-2xl transition-all duration-300 text-lg shadow-xl hover:shadow-blue-500/30 transform hover:scale-105"
              >
                <Quote className="w-5 h-5" />
                View All Reviews
              </button>
            </div>

            {/* Section 2: Energetic Success Stories */}
            <div className="mb-20">
              <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 backdrop-blur-sm rounded-3xl border border-orange-500/40 p-8 shadow-2xl">
                <div className="max-w-5xl mx-auto text-center">
                  <div className="inline-flex items-center gap-3 bg-orange-500/20 px-6 py-3 rounded-full border border-orange-500/30 mb-6">
                    <TrendingUp className="w-5 h-5 text-orange-400" />
                    <span className="text-orange-300 font-semibold">
                      Proven Results
                    </span>
                  </div>

                  <h2 className="text-3xl sm:text-4xl font-bold text-white mb-5 leading-tight">
                    Success Stories That Inspire
                  </h2>
                  <p className="text-lg text-gray-300 mb-8 leading-relaxed max-w-4xl mx-auto">
                    Join hundreds of entrepreneurs who transformed their lives
                    with Ray's proven system. Their success stories aren't just
                    testimonials—they're your roadmap to financial freedom.
                  </p>

                  {/* Enhanced Stats */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                    <div className="bg-gray-900/60 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 shadow-xl hover:scale-105 transition-transform duration-300">
                      <div className="text-3xl font-bold text-orange-400 mb-2">
                        127+
                      </div>
                      <div className="text-gray-300 font-semibold text-base">
                        Verified Reviews
                      </div>
                      <div className="text-gray-500 text-sm mt-1">
                        All 5-star ratings
                      </div>
                    </div>
                    <div className="bg-gray-900/60 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 shadow-xl hover:scale-105 transition-transform duration-300">
                      <div className="text-3xl font-bold text-orange-400 mb-2">
                        250+
                      </div>
                      <div className="text-gray-300 font-semibold text-base">
                        Active Partners
                      </div>
                      <div className="text-gray-500 text-sm mt-1">
                        Across 45 states
                      </div>
                    </div>
                    <div className="bg-gray-900/60 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 shadow-xl hover:scale-105 transition-transform duration-300">
                      <div className="text-3xl font-bold text-orange-400 mb-2">
                        $2.3M+
                      </div>
                      <div className="text-gray-300 font-semibold text-base">
                        Revenue Generated
                      </div>
                      <div className="text-gray-500 text-sm mt-1">
                        In the last 12 months
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleViewSuccessStories}
                    className="inline-flex items-center gap-3 px-10 py-4 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold rounded-2xl transition-all duration-300 text-lg shadow-xl hover:shadow-orange-500/30 transform hover:scale-105"
                  >
                    <Star className="w-5 h-5" />
                    See Success Stories
                  </button>
                </div>
              </div>
            </div>

            {/* Moving Success Stories Section */}
            {showSuccessStories && (
              <div className="mb-20 animate-fade-in">
                <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 backdrop-blur-sm rounded-3xl border border-orange-500/40 p-8 shadow-2xl">
                  <h3 className="text-3xl font-bold text-center text-white mb-10">
                    Real Success Stories
                  </h3>

                  {/* Moving Success Stories Carousel */}
                  <div className="relative max-w-4xl mx-auto">
                    <div className="overflow-hidden rounded-2xl">
                      <div
                        className="flex transition-transform duration-500 ease-in-out"
                        style={{
                          transform: `translateX(-${currentStoryIndex * 100}%)`,
                        }}
                      >
                        {successStories.map((story, index) => (
                          <div
                            key={index}
                            className="w-full flex-shrink-0 px-4"
                          >
                            <div className="bg-gradient-to-br from-orange-700/60 to-red-800/60 backdrop-blur-sm rounded-2xl p-6 border border-orange-600/50 shadow-xl">
                              <div className="flex items-center gap-1 mb-4">
                                {[...Array(story.rating)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className="w-4 h-4 fill-yellow-400 text-yellow-400"
                                  />
                                ))}
                                <span className="ml-2 text-sm text-orange-300">
                                  {story.date}
                                </span>
                              </div>

                              <Quote className="w-6 h-6 text-orange-400 mb-3" />
                              <p className="text-orange-100 text-base mb-6 leading-relaxed italic">
                                {story.text}
                              </p>

                              <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center text-white font-bold text-base shadow-lg">
                                    {story.avatar}
                                  </div>
                                  <div>
                                    <div className="font-bold text-white text-base">
                                      {story.name}
                                    </div>
                                    <div className="text-orange-300 text-sm">
                                      {story.location}
                                    </div>
                                  </div>
                                </div>

                                {story.verified && (
                                  <div className="flex items-center gap-2 bg-green-500/20 px-3 py-1.5 rounded-full border border-green-500/30">
                                    <Check className="w-3 h-3 text-green-400" />
                                    <span className="text-green-400 font-medium text-xs">
                                      Verified
                                    </span>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center justify-between pt-4 border-t border-orange-600/30">
                                <div className="text-center">
                                  <div className="text-orange-300 text-xs font-medium">
                                    Revenue
                                  </div>
                                  <div className="text-white font-bold text-sm">
                                    {story.revenue}
                                  </div>
                                </div>
                                <div className="text-center">
                                  <div className="text-orange-300 text-xs font-medium">
                                    Timeframe
                                  </div>
                                  <div className="text-white font-bold text-sm">
                                    {story.timeframe}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Story indicators */}
                    <div className="flex justify-center gap-2 mt-8">
                      {successStories.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentStoryIndex(index)}
                          className={`w-3 h-3 rounded-full transition-all duration-300 ${
                            index === currentStoryIndex
                              ? "bg-orange-500 w-8"
                              : "bg-gray-600 hover:bg-gray-500"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Section 3: Community Focused */}
            <div className="mb-16">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-sm rounded-2xl border border-green-500/40 p-6 shadow-2xl">
                <div className="max-w-5xl mx-auto text-center">
                  <div className="inline-flex items-center gap-2 bg-green-500/20 px-4 py-2 rounded-full border border-green-500/30 mb-5">
                    <Users className="w-4 h-4 text-green-400" />
                    <span className="text-green-300 font-medium text-sm">
                      Thriving Community
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4 leading-tight">
                    Join a Winning Community
                  </h2>
                  <p className="text-base text-gray-300 mb-6 leading-relaxed max-w-4xl mx-auto">
                    You're not just starting a business—you're joining a family
                    of like-minded entrepreneurs who support each other's
                    success. Our community reviews speak volumes about the bonds
                    we build.
                  </p>

                  {/* Featured Community Reviews */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {allReviews.slice(0, 3).map((review, index) => (
                      <div
                        key={index}
                        className="bg-gray-900/60 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6 shadow-xl hover:bg-gray-800/60 transition-all duration-300 transform hover:scale-105"
                      >
                        <div className="flex items-center gap-1 mb-3">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className="w-3 h-3 fill-yellow-400 text-yellow-400"
                            />
                          ))}
                          <span className="ml-2 text-xs text-gray-500">
                            {review.date}
                          </span>
                        </div>
                        <p className="text-gray-300 mb-4 text-sm leading-relaxed italic">
                          "{review.text.slice(0, 100)}..."
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-lg">
                              {review.avatar}
                            </div>
                            <div>
                              <div className="font-medium text-white text-sm">
                                {review.name}
                              </div>
                              <div className="text-xs text-gray-400">
                                {review.location}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-green-400 font-medium">
                            <Check className="w-3 h-3" />
                            <span className="text-xs">Verified</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleJoinCommunity}
                    className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold rounded-xl transition-all duration-300 text-base shadow-xl hover:shadow-green-500/30 transform hover:scale-105"
                  >
                    <Users className="w-4 h-4" />
                    Join Our Community
                  </button>
                </div>
              </div>
            </div>

            {/* Enhanced CTA Section */}
            <div id="join-movement-section" className="max-w-3xl mx-auto">
              <div className="relative bg-gradient-to-br from-orange-500/30 via-red-500/30 to-purple-600/30 backdrop-blur-sm border border-orange-500/50 rounded-3xl p-8 shadow-2xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-orange-600/20 to-red-600/20 animate-pulse"></div>
                <div className="relative text-center">
                  <div className="inline-flex items-center gap-3 bg-orange-500/30 px-6 py-3 rounded-full border border-orange-500/50 mb-6">
                    <Award className="w-5 h-5 text-orange-400" />
                    <span className="text-orange-200 font-semibold">
                      Ready to Start?
                    </span>
                  </div>

                  <h3 className="text-3xl sm:text-4xl font-bold text-white mb-5 leading-tight">
                    Your Success Story Starts Here
                  </h3>
                  <p className="text-lg text-gray-200 mb-8 leading-relaxed max-w-2xl mx-auto">
                    Join 250+ successful entrepreneurs who trusted Ray's proven
                    system. Start your email automation and book your
                    consultation call today.
                  </p>

                  <button
                    onClick={handleJoinMovement}
                    disabled={loading}
                    className="w-full max-w-md mx-auto px-10 py-4 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold rounded-2xl transition-all duration-300 disabled:opacity-50 text-lg shadow-2xl hover:shadow-orange-500/40 transform hover:scale-105 disabled:transform-none"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-3">
                        <svg
                          className="animate-spin h-5 w-5"
                          viewBox="0 0 24 24"
                        >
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
                        Joining the Movement...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-3">
                        <Users className="w-5 h-5" />
                        Join the Movement Now
                      </span>
                    )}
                  </button>

                  {message && (
                    <div
                      className={`mt-6 p-4 rounded-2xl text-base font-medium border ${
                        message.type === "error"
                          ? "bg-red-500/20 border-red-500/40 text-red-300"
                          : "bg-green-500/20 border-green-500/40 text-green-300"
                      }`}
                    >
                      {message.text}
                    </div>
                  )}
                  {/* Resubscribe panel */}
                  {showResubscribe && (
                    <div className="mt-6 p-4 rounded-2xl bg-yellow-600/10 border border-yellow-500/30 text-yellow-200">
                      <p className="mb-3">
                        It looks like you previously unsubscribed. Would you
                        like to re-subscribe to our automation?
                      </p>
                      <div className="flex items-center justify-center gap-3">
                        <button
                          onClick={handleResubscribe}
                          disabled={resubscribeLoading}
                          className="px-4 py-2 bg-yellow-500 text-black rounded font-semibold"
                        >
                          {resubscribeLoading
                            ? "Processing..."
                            : "Yes, resubscribe"}
                        </button>
                        <button
                          onClick={() => setShowResubscribe(false)}
                          disabled={resubscribeLoading}
                          className="px-4 py-2 border rounded"
                        >
                          No, thanks
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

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
                By joining, you agree to receive marketing emails from Ray’s
                Healthy Living, including our full automation sequence of
                helpful guides, event invites, and useful resources. You can opt
                out at any time — every email includes a quick "Unsubscribe"
                link. We respect your privacy: your data will only be used to
                send the content you agreed to, and you can update your
                preferences or unsubscribe whenever you like.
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
            animation: fade-in 0.6s ease-out;
          }
        `}</style>
      </div>
    </div>
  );
}

export default ReviewsPage;
