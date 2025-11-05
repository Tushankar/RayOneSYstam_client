import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Phone,
  Building,
  Target,
  DollarSign,
  Upload,
  Camera,
  Home,
  Link,
  ChevronDown,
  CheckCircle,
  Download,
  Headphones,
  FileText,
  Settings,
  Server,
  Clock,
  Truck,
  ShieldCheck,
  Briefcase,
  Lock,
  Loader2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import Header from "./Header"; // Adjust path if needed
import Sidebar from "./Sidebar"; // Adjust path if needed
import { useAuth } from "../../src/contexts/AuthContext";
import { kycService } from "../../src/services/kycService"; // Make sure this service exists
import { useToast } from "../../src/contexts/ToastContext";

const KycVerification = () => {
  const navigate = useNavigate();
  const { user, userStage, setUserStage } = useAuth();
  const { showToast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    businessName: "",
    industry: "technology",
    targetAudience: "",
    businessModel: "",
    shortTermGoals: "",
    longTermGoals: "",
    netWorth: "",
    businessLinks: "",
  });
  const [kycStatus, setKycStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [documents, setDocuments] = useState({
    governmentId: null,
    selfie: null, // proofOfAddress: null, // Commented out
  });
  const [previews, setPreviews] = useState({
    governmentId: null,
    selfie: null, // proofOfAddress: null, // Commented out
  });
  const [availablePackages, setAvailablePackages] = useState([]);
  const [packagesLoading, setPackagesLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchKYCStatus();
    } else {
      setLoading(false);
    }
  }, [user]);

  // When KYC is approved/verified, load available packages from backend
  useEffect(() => {
    const status = (kycStatus && kycStatus.status) || null;
    if (!status) return;
    const s = String(status).toLowerCase();
    if (s === "approved" || s === "verified") {
      setPackagesLoading(true);
      const apiUrl = import.meta.env.VITE_API_URL;
      fetch(`${apiUrl}/packages`)
        .then((r) => r.json())
        .then((data) => {
          if (data && data.success) {
            setAvailablePackages(data.packages || []);
          } else {
            setAvailablePackages([]);
            console.warn("Failed to load packages:", data?.error);
          }
        })
        .catch((err) => {
          console.error("Error loading packages:", err);
          setAvailablePackages([]);
        })
        .finally(() => setPackagesLoading(false));
    }
  }, [kycStatus]);

  // Handle query params on return from Stripe Checkout
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("purchase_success") === "1" && params.get("purchase_id")) {
      // Navigate to business manual generator after successful purchase
      navigate("/dashboard/business-manual");
    }
  }, []);

  // If userStage becomes 'complete' after auth checks, redirect immediately
  useEffect(() => {
    if (userStage === "complete") {
      navigate("/dashboard/business-manual");
    }
  }, [userStage, navigate]);

  const createCheckout = async ({ price, packageId }) => {
    setCheckoutLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL;
      const res = await fetch(`${apiUrl}/stripe/create-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price,
          packageId,
          userId: user?.uid || "guest",
        }),
      });
      const data = await res.json();
      if (data && data.url) {
        window.location.href = data.url;
        return;
      }
      if (data && data.sessionId) {
        const stripe = window.Stripe(
          process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY ||
            "pk_test_51QOKRLK0RmbtqjFhNfhLmNnYKnofXUTO2zGFe4S6MenPWuUn66lrohpUSaD1MjczcUYD7lvRmU0MdJanDIfRWAlI00y4O1D3FP"
        );
        await stripe.redirectToCheckout({ sessionId: data.sessionId });
        return;
      }
      showToast("Unable to create checkout session", "error");
    } catch (err) {
      console.error("createCheckout error:", err);
      showToast("Checkout failed", "error");
    } finally {
      setCheckoutLoading(false);
    }
  };

  const fetchKYCStatus = async () => {
    try {
      setLoading(true);
      const response = await kycService.getKYCStatus(user.uid);

      // DEBUG: log raw response from kycService to help diagnose shape mismatches
      // Remove these logs once issue is resolved
      console.log("[KYCDashboard] fetchKYCStatus raw response:", response);

      // kycService.getKYCStatus currently returns either:
      // - an object like { success, status, isVerified, data } (wrapped), or
      // - the raw profile object directly (as returned by some endpoints).
      // Normalize to `payload` which contains the profile fields.
      let payload = null;
      if (!response) payload = null;
      else if (response.success && response.data) payload = response.data;
      else if (response.status || response.kycStatus || response.fullName)
        payload = response;

      if (payload) {
        console.log(
          "[KYCDashboard] fetchKYCStatus normalized payload:",
          payload
        );
        setKycStatus(payload);
        console.log("[KYCDashboard] payload.status ->", payload.status);
        setFormData((prev) => ({
          ...prev,
          fullName: payload.fullName || user.displayName || "",
          phoneNumber: payload.phoneNumber || user.phoneNumber || "",
          businessName: payload.businessName || "",
          industry: payload.industry || "technology",
          targetAudience: payload.targetAudience || "",
          businessModel: payload.businessModel || "",
          shortTermGoals: payload.shortTermGoals || "",
          longTermGoals: payload.longTermGoals || "",
          netWorth: payload.netWorth || "",
          businessLinks: payload.businessLinks || "",
        }));
      } else {
        setKycStatus({ status: "not_started" });
        setFormData((prev) => ({ ...prev, fullName: user.displayName || "" }));
      }
    } catch (error) {
      console.error("Error fetching KYC status:", error);
      showToast("Failed to fetch KYC status", "error");
      setKycStatus({ status: "not_started" });
    } finally {
      setLoading(false);
    }
  };
  const KYCVerifiedScreen = () => {
    const packages = availablePackages || [];
    const isSinglePlan = packages.length === 1;

    const featureIcons = [
      Download,
      Headphones,
      FileText,
      Settings,
      Server,
      Clock,
      Truck,
      ShieldCheck,
      Briefcase,
    ];

    return (
      <section id="pricing" className="py-8 text-gray-900">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold">Upgrade your plan</h2>
            <p className="text-sm text-gray-600 mt-2 max-w-xl mx-auto">
              Choose a plan that fits your business.
            </p>
          </div>

          {/* Orange header above the plans */}
          <div className="text-center mb-6">
            <div className="inline-block bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-full shadow-md">
              <h3 className="font-semibold">Available Plans</h3>
            </div>
          </div>

          <div
            className={`grid grid-cols-1 ${
              isSinglePlan
                ? "md:grid-cols-1 place-items-center"
                : "md:grid-cols-3"
            } gap-6`}
          >
            {packagesLoading ? (
              <div className="col-span-3 text-center">Loading packages...</div>
            ) : packages.length === 0 ? (
              <div className="col-span-3 text-center text-gray-500">
                No packages available right now.
              </div>
            ) : (
              packages.map((pkg) => {
                return (
                  <div key={pkg.id} className="relative">
                    {(pkg.slug ||
                      (pkg.name || "").toLowerCase().replace(/\s+/g, "-")) ===
                      "basic-plan" && (
                      <div className="pointer-events-none absolute inset-0 flex justify-center items-start">
                        <div
                          aria-hidden
                          style={{
                            width: 200,
                            height: 200,
                            marginTop: -24,
                            borderRadius: 9999,
                            background:
                              "radial-gradient(circle at 50% 30%, rgba(228,99,31,0.18), rgba(228,99,31,0) 45%)",
                            filter: "blur(36px)",
                            transform: "translate3d(0, -8px, 0)",
                            mixBlendMode: "screen",
                          }}
                        />
                      </div>
                    )}

                    <div
                      className={`rounded-xl border border-gray-200 p-8 bg-white/80 ${
                        pkg.slug === "basic-plan"
                          ? "ring-2 ring-orange-400/30"
                          : ""
                      } ${
                        isSinglePlan
                          ? "w-full max-w-2xl mx-auto shadow-2xl ring-4 ring-orange-300/25 relative overflow-hidden p-10"
                          : ""
                      }`}
                    >
                      {isSinglePlan && (
                        // subtle glowing backdrop for single plan
                        <div
                          aria-hidden
                          className="pointer-events-none absolute -inset-8 -z-10 flex justify-center"
                        >
                          <div
                            style={{
                              width: 360,
                              height: 360,
                              borderRadius: 9999,
                              background:
                                "radial-gradient(circle at 30% 20%, rgba(255,153,51,0.18), rgba(255,153,51,0) 40%)",
                              filter: "blur(48px)",
                              transform: "translateY(-16px)",
                            }}
                          />
                        </div>
                      )}
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-2xl font-semibold">{pkg.name}</h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {pkg.duration === "monthly"
                              ? "Monthly"
                              : pkg.duration === "yearly"
                              ? "Yearly"
                              : "One-time"}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-4xl font-extrabold">
                            ${pkg.price}
                          </div>
                          <div className="text-sm text-gray-500">
                            {pkg.duration === "monthly"
                              ? "/month"
                              : pkg.duration === "yearly"
                              ? "/year"
                              : ""}
                          </div>
                        </div>
                        <div className="text-center">
                          <button
                            type="button"
                            onClick={() =>
                              createCheckout({
                                price: pkg.price,
                                packageId: pkg.id,
                              })
                            }
                            className="px-4 py-2 rounded-full bg-orange-500 text-white font-medium"
                            disabled={checkoutLoading}
                          >
                            {checkoutLoading ? (
                              <>
                                <Loader2 className="animate-spin h-4 w-4 mr-2 inline-block" />{" "}
                                Processing...
                              </>
                            ) : (
                              `Get ${pkg.name.split(" ")[0]}`
                            )}
                          </button>
                        </div>
                      </div>

                      <ul className="space-y-2 mb-4 text-sm text-gray-700">
                        {pkg.features.map((f, i) => {
                          const Icon =
                            featureIcons[i % featureIcons.length] ||
                            CheckCircle;
                          return (
                            <li key={i} className="flex items-start">
                              <Icon className="w-4 h-4 mr-3 text-orange-500 mt-1 flex-shrink-0" />
                              <span>{f}</span>
                            </li>
                          );
                        })}
                      </ul>

                      <div className="text-center">
                        <button
                          type="button"
                          onClick={() =>
                            createCheckout({
                              price: pkg.price,
                              packageId: pkg.id,
                            })
                          }
                          className="px-4 py-2 rounded-full bg-orange-500 text-white font-medium"
                          disabled={checkoutLoading}
                        >
                          {checkoutLoading ? (
                            <>
                              <Loader2 className="animate-spin h-4 w-4 mr-2 inline-block" />{" "}
                              Processing...
                            </>
                          ) : (
                            `Get ${pkg.name.split(" ")[0]}`
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    );
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (type, event) => {
    const file = event.target.files[0];
    if (!file) return;
    const validTypes = {
      governmentId: ["image/jpeg", "image/png", "image/jpg"],
      selfie: ["image/jpeg", "image/png", "image/jpg"], // proofOfAddress: ["image/jpeg", "image/png", "image/jpg", "application/pdf"], // Commented out
    };
    if (!validTypes[type].includes(file.type)) {
      showToast(`Invalid file type.`, "error");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      // 10MB
      showToast("File size must be less than 10MB.", "error");
      return;
    }
    setDocuments((prev) => ({ ...prev, [type]: file }));
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () =>
        setPreviews((prev) => ({ ...prev, [type]: reader.result }));
      reader.readAsDataURL(file);
    } else {
      setPreviews((prev) => ({ ...prev, [type]: "pdf" }));
    }
  };

  const handleSubmit = async () => {
    // if (!documents.governmentId || !documents.selfie || !documents.proofOfAddress) { // Original
    if (!documents.governmentId || !documents.selfie) {
      // Modified
      showToast("Please upload your Government ID and a Selfie.", "error");
      return;
    }
    if (!formData.fullName || !formData.phoneNumber || !formData.businessName) {
      showToast(
        "Please fill in your Personal and Business information.",
        "error"
      );
      return;
    }

    setSubmitting(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("userId", user.uid);
      formDataToSend.append("profileData", JSON.stringify(formData)); // Send all form data // Append files
      formDataToSend.append("governmentId", documents.governmentId);
      formDataToSend.append("selfie", documents.selfie); // formDataToSend.append("proofOfAddress", documents.proofOfAddress); // Commented out
      const result = await kycService.verifyKYC(formDataToSend);

      if (result.success) {
        showToast(result.message || "Verification processed!", "success");
        await fetchKYCStatus();
      } else {
        showToast(
          result.error?.detail || result.error || "KYC verification failed",
          "error"
        );
      }
    } catch (error) {
      console.error("Error submitting KYC:", error);
      showToast(error.response?.data?.error || "Failed to submit.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayAndStart = () => {
    // Initiate payment process instead of bypassing it
    createCheckout({
      price: 89.99,
      packageId: "business-manual-basic",
    });
  }; // --- UI Helpers & Components ---

  const getStatusIcon = (status) => {
    const s = status?.toLowerCase();
    switch (s) {
      case "approved":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "declined":
      case "rejected":
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };
  const getStatusColor = (status) => {
    const s = status?.toLowerCase();
    switch (s) {
      case "approved":
        return "bg-green-100 text-green-800 border-green-200";
      case "declined":
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
    }
  };
  const renderWarnings = (warnings) => {
    if (!warnings || warnings.length === 0) return null;
    return (
      <div className="mt-2 pl-4 border-l-2 border-red-200">
        {warnings.map((warn, index) => (
          <p key={index} className="text-xs text-red-600">
            - {warn.short_description}
          </p>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
                 {" "}
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        // prefer authoritative userStage from AuthContext; fallback to kycStatus-derived
        activeItem={
          (userStage === "complete" && "Business Manual Generator") ||
          (userStage === "subscribe" && "Subscribe") ||
          (kycStatus?.status === "approved" ? "Subscribe" : "KYC Verification")
        }
        userStage={
          userStage || (kycStatus?.status === "approved" ? "subscribe" : "kyc")
        }
      />
                 {" "}
      <div className="flex-1 lg:ml-64">
                       {" "}
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="KYC Verification"
        />
                       {" "}
        <div className="pt-20 p-6">
                             {" "}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                   {" "}
            <div className="bg-gradient-to-r from-orange-400 to-orange-600 px-8 py-6">
                                         {" "}
              <div className="flex justify-between items-center">
                                               {" "}
                <div>
                                                     {" "}
                  <h2 className="text-2xl font-bold text-white">
                    Complete Your KYC
                  </h2>
                                                     {" "}
                  <p className="text-orange-100 mt-2">
                    Please fill in your details and provide documents to
                    complete verification.
                  </p>
                                                 {" "}
                </div>
                                               {" "}
                {kycStatus?.status && kycStatus.status !== "not_started" && (
                  <div
                    className={`px-4 py-2 rounded-lg border flex items-center gap-2 ${getStatusColor(
                      kycStatus.status
                    )}`}
                  >
                                                           {" "}
                    {getStatusIcon(kycStatus.status)}                           
                               {" "}
                    <span className="font-medium capitalize">
                      {kycStatus.status.replace("_", " ")}
                    </span>
                                                       {" "}
                  </div>
                )}
                                           {" "}
              </div>
                                     {" "}
            </div>
                                   {" "}
            <div className="p-6 md:p-8">
                                         {" "}
              {kycStatus?.status === "approved" ? (
                <KYCVerifiedScreen />
              ) : (
                <>
                                                     {" "}
                  {kycStatus?.status === "rejected" &&
                    kycStatus.providerData && (
                      <div className="mb-8">
                                                                   {" "}
                        <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
                          <h3 className="font-bold text-red-800">
                            Verification Failed
                          </h3>
                          <p className="text-sm text-red-700">
                            Please review the details below and upload corrected
                            documents.
                          </p>
                        </div>
                                                                   {" "}
                        {/* <div className="grid md:grid-cols-3 gap-4"> Original */}
                                                                   {" "}
                        <div className="grid md:grid-cols-2 gap-4">
                          {" "}
                          {/* Modified */}                                     
                                   {" "}
                          <div className="bg-white rounded-lg border p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium">
                                ID Verification
                              </span>
                              {getStatusIcon(
                                kycStatus.providerData.idResult?.id_verification
                                  ?.status
                              )}
                            </div>
                            {renderWarnings(
                              kycStatus.providerData.idResult?.id_verification
                                ?.warnings
                            )}
                          </div>
                                                                         {" "}
                          <div className="bg-white rounded-lg border p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium">
                                Face Match
                              </span>
                              {getStatusIcon(
                                kycStatus.providerData.faceResult?.face_match
                                  ?.status
                              )}
                            </div>
                            {renderWarnings(
                              kycStatus.providerData.faceResult?.face_match
                                ?.warnings
                            )}
                          </div>
                                                                         {" "}
                          {/* <div className="bg-white rounded-lg border p-4"><div className="flex items-center justify-between mb-2"><span className="text-sm font-medium">Address Proof</span>{getStatusIcon(kycStatus.providerData.poaResult?.poa?.status)}</div>{renderWarnings(kycStatus.providerData.poaResult?.poa?.warnings)}</div> Commented out */}
                                                                     {" "}
                        </div>
                                                               {" "}
                      </div>
                    )}
                                                                               
                            {/* All Form Fields */}                             
                       {" "}
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold text-orange-600 mb-6 flex items-center">
                      <User className="w-5 h-5 mr-2" /> Personal Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Full Name
                        </label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                          <input
                            type="text"
                            value={formData.fullName}
                            onChange={(e) =>
                              handleInputChange("fullName", e.target.value)
                            }
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                            placeholder="Enter your full name"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Phone Number
                        </label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                          <input
                            type="tel"
                            value={formData.phoneNumber}
                            onChange={(e) =>
                              handleInputChange("phoneNumber", e.target.value)
                            }
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                            placeholder="Enter your phone number"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                                                     {" "}
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold text-orange-600 mb-6 flex items-center">
                      <Building className="w-5 h-5 mr-2" /> Business Information
                    </h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Business Name
                        </label>
                        <div className="relative">
                          <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                          <input
                            type="text"
                            value={formData.businessName}
                            onChange={(e) =>
                              handleInputChange("businessName", e.target.value)
                            }
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                            placeholder="Enter your business name"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Industry
                        </label>
                        <div className="relative">
                          <Target className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                          <select
                            value={formData.industry}
                            onChange={(e) =>
                              handleInputChange("industry", e.target.value)
                            }
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 appearance-none"
                          >
                            <option value="technology">Technology</option>
                            <option value="finance">Finance</option>
                            <option value="healthcare">Healthcare</option>
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                        </div>
                      </div>
                      <div className="lg:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Target Audience
                        </label>
                        <div className="relative">
                          <Target className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                          <textarea
                            value={formData.targetAudience}
                            onChange={(e) =>
                              handleInputChange(
                                "targetAudience",
                                e.target.value
                              )
                            }
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 resize-none"
                            rows="3"
                            placeholder="Describe your target audience"
                          />
                        </div>
                      </div>
                      <div className="lg:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Business Model
                        </label>
                        <div className="relative">
                          <Building className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                          <textarea
                            value={formData.businessModel}
                            onChange={(e) =>
                              handleInputChange("businessModel", e.target.value)
                            }
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 resize-none"
                            rows="3"
                            placeholder="Describe your business model"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                                                     {" "}
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold text-orange-600 mb-6">
                      Business Goals
                    </h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Short-term Goals
                        </label>
                        <div className="relative">
                          <Target className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                          <textarea
                            value={formData.shortTermGoals}
                            onChange={(e) =>
                              handleInputChange(
                                "shortTermGoals",
                                e.target.value
                              )
                            }
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 resize-none"
                            rows="4"
                            placeholder="Describe your short-term goals"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Long-term Goals
                        </label>
                        <div className="relative">
                          <Target className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                          <textarea
                            value={formData.longTermGoals}
                            onChange={(e) =>
                              handleInputChange("longTermGoals", e.target.value)
                            }
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 resize-none"
                            rows="4"
                            placeholder="Describe your long-term goals"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                                                     {" "}
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold text-orange-600 mb-6 flex items-center">
                      <DollarSign className="w-5 h-5 mr-2" /> Financial
                      Information
                    </h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="lg:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Net Worth Statement
                        </label>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                          <textarea
                            value={formData.netWorth}
                            onChange={(e) =>
                              handleInputChange("netWorth", e.target.value)
                            }
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 resize-none"
                            rows="4"
                            placeholder="Provide your net worth statement"
                          />
                        </div>
                      </div>
                      <div className="lg:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Business Links (Optional)
                        </label>
                        <div className="relative">
                          <Link className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                          <input
                            type="url"
                            value={formData.businessLinks}
                            onChange={(e) =>
                              handleInputChange("businessLinks", e.target.value)
                            }
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                            placeholder="https://your-business-website.com"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                                                                               
                            {/* Document Upload */}                             
                       {" "}
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold text-orange-600 mb-6 flex items-center">
                      <Upload className="w-5 h-5 mr-2" /> Document Upload
                    </h3>
                                                           {" "}
                    {/* <div className="grid grid-cols-1 lg:grid-cols-3 gap-6"> Original */}
                                                           {" "}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {" "}
                      {/* Modified */}                                         
                       {" "}
                      <div>
                        <label
                          htmlFor="governmentId-input"
                          className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-orange-400 cursor-pointer block"
                        >
                          {previews.governmentId ? (
                            <img
                              src={previews.governmentId}
                              alt="ID Preview"
                              className="w-full h-24 object-contain"
                            />
                          ) : (
                            <>
                              <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                              Government ID
                            </>
                          )}
                        </label>
                        <input
                          id="governmentId-input"
                          type="file"
                          onChange={(e) => handleFileUpload("governmentId", e)}
                          className="hidden"
                        />
                      </div>
                                                                 {" "}
                      <div>
                        <label
                          htmlFor="selfie-input"
                          className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-orange-400 cursor-pointer block"
                        >
                          {previews.selfie ? (
                            <img
                              src={previews.selfie}
                              alt="Selfie Preview"
                              className="w-full h-24 object-contain"
                            />
                          ) : (
                            <>
                              <Camera className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                              Selfie
                            </>
                          )}
                        </label>
                        <input
                          id="selfie-input"
                          type="file"
                          onChange={(e) => handleFileUpload("selfie", e)}
                          className="hidden"
                        />
                      </div>
                                                                 {" "}
                      {/* <div><label htmlFor="proofOfAddress-input" className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-orange-400 cursor-pointer block">{previews.proofOfAddress ? (previews.proofOfAddress === 'pdf' ? <FileText className="w-10 h-10 text-gray-400 mx-auto mb-3" /> : <img src={previews.proofOfAddress} alt="PoA Preview" className="w-full h-24 object-contain" />) : <><FileText className="w-10 h-10 text-gray-400 mx-auto mb-3" />Address Proof</>}</label><input id="proofOfAddress-input" type="file" onChange={(e) => handleFileUpload('proofOfAddress', e)} className="hidden" /></div> Commented out */}
                                                             {" "}
                    </div>
                                                       {" "}
                  </div>
                                                                               
                            {/* Submit Button */}                               
                     {" "}
                  <div className="flex justify-center">
                    <button
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="bg-gradient-to-r from-orange-400 to-orange-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-orange-500 hover:to-orange-700 transition-all disabled:opacity-50 flex items-center"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="animate-spin h-5 w-5 mr-2" />{" "}
                          Processing...
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-5 h-5 mr-2" /> Verify &
                          Submit
                        </>
                      )}
                    </button>
                  </div>
                                                 {" "}
                </>
              )}
                                     {" "}
            </div>
                               {" "}
          </div>
                         {" "}
        </div>
                   {" "}
      </div>
             {" "}
    </div>
  );
};

export default KycVerification;
