import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building,
  MapPin,
  Store,
  TrendingUp,
  DollarSign,
  Target,
  Clock,
  Star,
  BookOpen,
  CheckCircle,
  Lightbulb,
} from "lucide-react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { useAuth } from "../../src/contexts/AuthContext";
import { useToast } from "../../src/contexts/ToastContext";
import "../../src/BusinessManualStyles.css";
import { BusinessManualService } from "../../src/services/apiService";

const RangeSlider = ({
  label,
  value,
  min,
  max,
  step = 1,
  format,
  onChange,
}) => {
  const isRange = Array.isArray(value);
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleSingleChange = (newValue) => {
    const numValue = parseInt(newValue);
    setLocalValue(numValue);
    if (onChange) {
      onChange(numValue);
    } else {
      // This will be passed down from parent
      console.log("RangeSlider change:", label, numValue);
    }
  };

  const handleRangeChange = (index, newValue) => {
    const numValue = parseInt(newValue);
    const newRange = [...localValue];
    newRange[index] = numValue;
    setLocalValue(newRange);
    if (onChange) {
      onChange(newRange);
    } else {
      // This will be passed down from parent
      console.log("RangeSlider range change:", label, newRange);
    }
  };

  const formatValue = (val) => {
    if (format) return format(val);
    if (typeof val === "number" && val >= 1000) {
      return `$${(val / 1000).toFixed(0)}k`;
    }
    return val;
  };

  if (isRange) {
    return (
      <div>
        <label className="block text-gray-700 font-semibold mb-4 text-lg">
          {label}
        </label>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">
              Min: {formatValue(localValue[0])}
            </span>
            <span className="text-sm text-gray-500">
              Max: {formatValue(localValue[1])}
            </span>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-600 mb-2">
                Minimum {label}
              </label>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={localValue[0]}
                onChange={(e) => handleRangeChange(0, e.target.value)}
                className="slider w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-2">
                Maximum {label}
              </label>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={localValue[1]}
                onChange={(e) => handleRangeChange(1, e.target.value)}
                className="slider w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <label className="block text-gray-700 font-semibold mb-4 text-lg">
        {label}
      </label>
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-500">{formatValue(min)}</span>
          <span className="text-lg font-bold text-orange-600">
            {formatValue(localValue)}
          </span>
          <span className="text-sm text-gray-500">{formatValue(max)}</span>
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={localValue}
          onChange={(e) => handleSingleChange(e.target.value)}
          className="slider w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
        />
      </div>
    </div>
  );
};

const BusinessStageSelector = () => {
  const stages = [
    { stage: "Planning", icon: "💡", color: "blue" },
    { stage: "Starting", icon: "🚀", color: "green" },
    { stage: "Growing", icon: "📈", color: "orange" },
    { stage: "Established", icon: "🏢", color: "purple" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {stages.map(({ stage, icon, color }) => (
        <button
          key={stage}
          onClick={() => handleInputChange("businessStage", stage)}
          className={`p-4 rounded-xl transition-all ${
            formData.businessStage === stage
              ? `bg-${color}-100 border-2 border-${color}-500`
              : "bg-gray-50 border-2 border-gray-200 hover:border-gray-300"
          }`}
        >
          <div className="text-center">
            <div className="text-2xl mb-2">{icon}</div>
            <div
              className={`font-semibold ${
                formData.businessStage === stage
                  ? `text-${color}-700`
                  : "text-gray-700"
              }`}
            >
              {stage}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
};

const BusinessManualGenerator = () => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Show payment-success only when URL indicates a recent purchase success
  const getInitialStep = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const purchaseSuccess = params.get("purchase_success") === "1";
      return purchaseSuccess ? "payment-success" : "form";
    } catch (e) {
      return "form";
    }
  };

  const [currentStep, setCurrentStep] = useState(getInitialStep());
  const { userStage } = useAuth();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    businessNiche: "",
    location: "",
    storeType: "",
    businessStage: "Planning",
    budgetRange: [5000, 20000],
    annualRevenueGoal: 50000,
    brandTone: "Professional",
    targetAgeGroup: [25, 45],
    weeklyTimeAllocation: 58,
    experienceLevel: "Intermediate",
  });

  const [isGenerating, setIsGenerating] = useState(false);

  const loadLatestManual = async () => {
    if (!user?.uid) {
      showToast("Please log in to load your saved manual", "error");
      return;
    }

    try {
      showToast("Loading your latest saved manual...", "info");
      const resp = await BusinessManualService.getUserResponses(user.uid, 1);
      console.log("loadLatestManual: getUserResponses ->", resp);
      if (!resp || !resp.success) {
        showToast("No saved manual found", "warning");
        return;
      }
      const list = resp.responses || resp.data || [];
      if (!Array.isArray(list) || list.length === 0) {
        showToast("No saved manual found", "warning");
        return;
      }

      const latest = list[0];
      const submissionId = latest.submissionId || latest.id;
      let submission = null;
      try {
        const subRes = await BusinessManualService.getSubmissionById(
          submissionId
        );
        console.log("loadLatestManual: getSubmissionById ->", subRes);
        if (subRes && subRes.success)
          submission = subRes.submission || subRes.data || null;
      } catch (e) {
        console.warn("loadLatestManual: could not fetch submission", e);
      }

      const content =
        latest.content || latest.response || latest.data || latest;

      // Navigate to the guide with populated state so it displays immediately
      navigate("/dashboard/business-setup-guide", {
        state: {
          businessData: submission || latest,
          response: content,
          submission: submission || { id: submissionId },
          generatedAt: latest.generatedAt || new Date().toISOString(),
        },
      });
    } catch (err) {
      console.error("loadLatestManual error:", err);
      showToast("Failed to load saved manual", "error");
    }
  };

  // Mock payment success component
  const PaymentSuccessScreen = () => (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full mx-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Payment Successful!
          </h2>
          <p className="text-gray-600 mb-6">
            Your payment of $89.99 has been processed successfully. You can now
            access the Business Manual Generator.
          </p>
          <button
            onClick={() => {
              // Clear purchase_success so the splash won't reappear on reload/login
              try {
                const params = new URLSearchParams(window.location.search);
                if (params.has("purchase_success")) {
                  params.delete("purchase_success");
                  const newUrl = `${
                    window.location.pathname
                  }?${params.toString()}`;
                  window.history.replaceState({}, document.title, newUrl);
                }
              } catch (e) {
                // ignore
              }
              setCurrentStep("form");
            }}
            className="w-full bg-gradient-to-r from-orange-400 to-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-orange-500 hover:to-orange-700 transition-all"
          >
            Continue to Generator
          </button>
        </div>
      </div>
    </div>
  );

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSliderChange = (field, values) => {
    setFormData((prev) => ({
      ...prev,
      [field]: values,
    }));
  };

  const handleGenerateManual = async () => {
    if (!user?.uid) {
      showToast("Please log in to generate a business manual", "error");
      return;
    }

    // Check required fields
    if (!formData.businessNiche || !formData.location) {
      showToast("Please fill in your business niche and location", "error");
      return;
    }

    // Set loading state and show generating screen
    setIsGenerating(true);
    setCurrentStep("generating");

    // Add timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      if (isGenerating) {
        setIsGenerating(false);
        setCurrentStep("form");
        showToast(
          "Generation is taking longer than expected. Please try again.",
          "warning"
        );
      }
    }, 60000); // 60 second timeout

    try {
      // Prepare submission data
      const submissionData = {
        userId: user.uid,
        businessName: formData.businessNiche,
        ...formData,
      };

      console.log("Starting generation with data:", submissionData);

      showToast("Submitting your business details...", "info");

      // Submit the business manual request
      const submitResult = await BusinessManualService.submitBusinessManual(
        submissionData
      );

      console.log("Submit result:", submitResult);

      if (!submitResult.success) {
        throw new Error(
          submitResult.error || "Failed to submit business manual request"
        );
      }

      const submission = submitResult.submission || submitResult.data;
      showToast("Generating your personalized business manual...", "info");

      // Generate the business manual using the submission data
      const generateResult = await BusinessManualService.generateBusinessManual(
        submissionData
      );

      console.log("Generate result:", generateResult);

      if (!generateResult.success) {
        throw new Error(
          generateResult.error || "Failed to generate business manual"
        );
      }

      // Clear timeout on success
      clearTimeout(timeoutId);

      showToast("Business manual generated successfully!", "success");

      // Validate response before navigation; be defensive about shape
      let responseData = generateResult.response ?? generateResult.data ?? null;
      const responseId = generateResult.responseId ?? null;
      console.log("Response data:", responseData);

      // If it's an object, attempt to extract common fields (content/response)
      if (responseData && typeof responseData === "object") {
        if (typeof responseData.content === "string") {
          responseData = responseData.content;
        } else if (typeof responseData.response === "string") {
          responseData = responseData.response;
        } else {
          // Fallback to serialized JSON so the guide can still display something
          try {
            responseData = JSON.stringify(responseData);
          } catch (e) {
            responseData = null;
          }
        }
      }

      if (
        !responseData ||
        (typeof responseData === "string" && responseData.trim() === "")
      ) {
        throw new Error("Generated response is empty. Please try again.");
      }

      // Ensure response is a string
      const finalResponse = String(responseData);

      // Persist both the response and the responseId so the guide can fetch if needed
      try {
        if (responseId)
          sessionStorage.setItem("business_manual_responseId", responseId);
        if (submission?.id)
          sessionStorage.setItem("business_manual_submissionId", submission.id);
        sessionStorage.setItem("business_manual_response", finalResponse);
        sessionStorage.setItem(
          "business_manual_businessData",
          JSON.stringify(formData)
        );
        sessionStorage.setItem(
          "business_manual_submission",
          JSON.stringify(submission)
        );
        sessionStorage.setItem(
          "business_manual_generatedAt",
          new Date().toISOString()
        );
      } catch (e) {
        console.warn(
          "Could not persist generated manual to sessionStorage:",
          e
        );
      }

      // Log successful generation for debugging
      console.log("About to navigate with:", {
        response: finalResponse,
        submission: submission,
        navigateData: {
          businessData: formData,
          submission: submission,
          response: finalResponse,
          generatedAt: new Date().toISOString(),
        },
      });

      // Navigate to BusinessSetupGuide with the generated response
      console.log("Navigating to business setup guide...");
      try {
        // Persist the generated manual to sessionStorage so the target route
        // can read it even if the navigation state is lost (refresh, remount).
        try {
          sessionStorage.setItem("business_manual_response", finalResponse);
          sessionStorage.setItem(
            "business_manual_businessData",
            JSON.stringify(formData)
          );
          sessionStorage.setItem(
            "business_manual_submission",
            JSON.stringify(submission)
          );
          sessionStorage.setItem(
            "business_manual_generatedAt",
            new Date().toISOString()
          );
        } catch (e) {
          console.warn(
            "Could not persist generated manual to sessionStorage:",
            e
          );
        }

        navigate("/dashboard/business-setup-guide", {
          state: {
            businessData: formData,
            submission: submission,
            response: finalResponse,
            responseId,
            generatedAt: new Date().toISOString(),
          },
        });
        console.log("Navigation called successfully");
      } catch (navError) {
        console.error("Navigation failed:", navError);
        showToast(
          "Navigation failed, but manual was generated. Please refresh and try again.",
          "warning"
        );
        // Fallback: try to navigate without state
        setTimeout(() => {
          navigate("/dashboard/business-setup-guide");
        }, 2000);
      }
    } catch (error) {
      // Clear timeout on error
      clearTimeout(timeoutId);

      console.error("Error generating business manual:", error);
      showToast(
        error.message ||
          "Failed to generate business manual. Please try again.",
        "error"
      );
      // Reset to form on error
      setCurrentStep("form");
    } finally {
      // Ensure loading state is always cleared
      setIsGenerating(false);
    }
  };

  const BrandToneSelector = () => {
    const tones = [
      "Professional",
      "Casual",
      "Luxurious",
      "Friendly",
      "Bold",
      "Minimalist",
    ];

    return (
      <div className="grid grid-cols-3 gap-3">
        {tones.map((tone) => (
          <button
            key={tone}
            onClick={() => handleInputChange("brandTone", tone)}
            className={`px-4 py-2 rounded-lg border-2 transition-all ${
              formData.brandTone === tone
                ? "border-orange-500 bg-orange-50 text-orange-700"
                : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
            }`}
          >
            {tone}
          </button>
        ))}
      </div>
    );
  };

  const ExperienceLevelSelector = () => {
    const levels = [
      { level: "Beginner", icon: "⭐", color: "green" },
      { level: "Intermediate", icon: "⭐", color: "orange" },
      { level: "Expert", icon: "⭐", color: "gray" },
    ];

    return (
      <div className="flex gap-4 justify-center">
        {levels.map(({ level, icon, color }) => (
          <div
            key={level}
            onClick={() => handleInputChange("experienceLevel", level)}
            className={`cursor-pointer text-center p-4 rounded-xl transition-all ${
              formData.experienceLevel === level
                ? `bg-${color}-100 border-2 border-${color}-500`
                : "bg-gray-50 border-2 border-gray-200 hover:border-gray-300"
            }`}
          >
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 ${
                formData.experienceLevel === level
                  ? `bg-${color}-500`
                  : "bg-gray-300"
              }`}
            >
              <Star className="w-6 h-6 text-white" />
            </div>
            <div
              className={`font-medium ${
                formData.experienceLevel === level
                  ? `text-${color}-700`
                  : "text-gray-600"
              }`}
            >
              {level}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const BusinessStageSelector = () => {
    const stages = ["Idea", "Planning", "Launched"];

    return (
      <div className="flex gap-2">
        {stages.map((stage) => (
          <button
            key={stage}
            onClick={() => handleInputChange("businessStage", stage)}
            className={`flex-1 px-4 py-2 rounded-lg transition-all ${
              formData.businessStage === stage
                ? "bg-orange-500 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {stage}
          </button>
        ))}
      </div>
    );
  };

  const RangeSlider = ({
    label,
    value,
    min,
    max,
    step = 1,
    format,
    onChange,
  }) => {
    const isRange = Array.isArray(value);
    const [localValue, setLocalValue] = useState(value);

    useEffect(() => {
      setLocalValue(value);
    }, [value]);

    const handleSingleChange = (newValue) => {
      const numValue = parseInt(newValue);
      setLocalValue(numValue);
      if (onChange) {
        onChange(numValue);
      } else {
        handleInputChange(label.toLowerCase().replace(/\s+/g, ""), numValue);
      }
    };

    const handleRangeChange = (index, newValue) => {
      const numValue = parseInt(newValue);
      const newRange = [...localValue];
      newRange[index] = numValue;
      setLocalValue(newRange);
      if (onChange) {
        onChange(newRange);
      } else {
        handleSliderChange(label.toLowerCase().replace(/\s+/g, ""), newRange);
      }
    };

    const formatValue = (val) => {
      if (format) return format(val);
      if (typeof val === "number" && val >= 1000) {
        return `$${(val / 1000).toFixed(0)}k`;
      }
      return val;
    };

    if (isRange) {
      return (
        <div>
          <label className="block text-gray-700 font-semibold mb-4 text-lg">
            {label}
          </label>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">
                Min: {formatValue(localValue[0])}
              </span>
              <span className="text-sm text-gray-500">
                Max: {formatValue(localValue[1])}
              </span>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-600 mb-2">
                  Minimum {label}
                </label>
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={localValue[0]}
                  onChange={(e) => handleRangeChange(0, e.target.value)}
                  className="slider w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">
                  Maximum {label}
                </label>
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={localValue[1]}
                  onChange={(e) => handleRangeChange(1, e.target.value)}
                  className="slider w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div>
        <label className="block text-gray-700 font-semibold mb-4 text-lg">
          {label}
        </label>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">{formatValue(min)}</span>
            <span className="text-lg font-bold text-orange-600">
              {formatValue(localValue)}
            </span>
            <span className="text-sm text-gray-500">{formatValue(max)}</span>
          </div>
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={localValue}
            onChange={(e) => handleSingleChange(e.target.value)}
            className="slider w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>
    );
  };

  const GeneratingScreen = () => (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full mx-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <BookOpen className="w-8 h-8 text-orange-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Generating Your Business Manual
          </h2>
          <p className="text-gray-600 mb-6">
            Please wait while we create a customized business manual based on
            your information. This may take a few moments...
          </p>
          <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
            <div
              className="bg-gradient-to-r from-orange-400 to-orange-600 h-3 rounded-full animate-pulse"
              style={{ width: "70%" }}
            ></div>
          </div>
          <div className="text-sm text-gray-500">
            Analyzing your business requirements...
          </div>
        </div>
      </div>
    </div>
  );

  const CompletedScreen = () => (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full mx-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Manual Generated Successfully!
          </h2>
          <p className="text-gray-600 mb-6">
            Your personalized business manual is ready for download.
          </p>
          <div className="space-y-3">
            <button className="w-full bg-gradient-to-r from-green-400 to-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-500 hover:to-green-700 transition-all">
              Download Manual
            </button>
            <button
              onClick={() => setCurrentStep("form")}
              className="w-full bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-all"
            >
              Generate Another
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (currentStep === "payment-success") {
    return <PaymentSuccessScreen />;
  }

  if (currentStep === "generating") {
    return <GeneratingScreen />;
  }

  if (currentStep === "completed") {
    return <CompletedScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeItem="Business Manual Generator"
        userStage={userStage}
      />

      <div className="flex-1 lg:ml-64">
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="Business Manual Generator"
        />

        <div className="pt-20 p-6">
          <div className="max-w-6xl mx-auto">
            {/* Header Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-6">
              <div className="bg-gradient-to-r from-orange-400 to-orange-600 px-8 py-8">
                <div className="flex items-center justify-center text-center">
                  <div>
                    <div className="w-16 h-16 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <BookOpen className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">
                      Business Manual Generator
                    </h1>
                    <p className="text-orange-100 text-lg">
                      Fill in your details to receive a customized business
                      manual
                    </p>
                  </div>
                </div>
              </div>

              {/* Info Banner */}
              <div className="bg-orange-50 border-l-4 border-orange-500 p-6 m-6 rounded-r-lg">
                <div className="flex items-center justify-center">
                  <Lightbulb className="w-6 h-6 text-orange-500 mr-3" />
                  <p className="text-orange-700 text-lg font-medium">
                    The more detailed your information, the more personalized
                    your business manual will be.
                  </p>
                </div>
              </div>
            </div>

            {/* Form Content */}
            <div className="mb-6 flex justify-end">
              {user?.uid && (
                <button
                  onClick={loadLatestManual}
                  className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm"
                >
                  Load latest manual
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-8">
                {/* Basic Information */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                  <h3 className="text-2xl font-bold text-orange-600 mb-8 text-center">
                    Basic Information
                  </h3>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-3 text-lg">
                        Business Niche
                      </label>
                      <div className="relative">
                        <Building className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
                        <input
                          type="text"
                          placeholder="e.g., Organic Bakery, Tech Consulting"
                          value={formData.businessNiche}
                          onChange={(e) =>
                            handleInputChange("businessNiche", e.target.value)
                          }
                          className="w-full pl-12 pr-4 py-4 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-700 font-semibold mb-3 text-lg">
                        Location
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
                        <input
                          type="text"
                          placeholder="City, Country or Online"
                          value={formData.location}
                          onChange={(e) =>
                            handleInputChange("location", e.target.value)
                          }
                          className="w-full pl-12 pr-4 py-4 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-700 font-semibold mb-3 text-lg">
                        Store Type
                      </label>
                      <div className="relative">
                        <Store className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
                        <select
                          value={formData.storeType}
                          onChange={(e) =>
                            handleInputChange("storeType", e.target.value)
                          }
                          className="w-full pl-12 pr-4 py-4 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-lg appearance-none"
                        >
                          <option value="">Select store type</option>
                          <option value="physical">Physical Store</option>
                          <option value="online">Online Store</option>
                          <option value="hybrid">
                            Hybrid (Physical + Online)
                          </option>
                          <option value="service">Service-based</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-700 font-semibold mb-4 text-lg">
                        Business Stage
                      </label>
                      <BusinessStageSelector />
                    </div>
                  </div>
                </div>

                {/* Financial Goals */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                  <h3 className="text-2xl font-bold text-orange-600 mb-8 text-center">
                    Financial Goals
                  </h3>

                  <div className="space-y-8">
                    <RangeSlider
                      label="Budget Range"
                      value={formData.budgetRange}
                      min={1000}
                      max={100000}
                      step={1000}
                      onChange={(value) =>
                        handleSliderChange("budgetRange", value)
                      }
                    />

                    <RangeSlider
                      label="Annual Revenue Goal"
                      value={formData.annualRevenueGoal}
                      min={10000}
                      max={1000000}
                      step={10000}
                      onChange={(value) =>
                        handleInputChange("annualRevenueGoal", value)
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-8">
                {/* Brand & Experience */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                  <h3 className="text-2xl font-bold text-orange-600 mb-8 text-center">
                    Brand & Experience
                  </h3>

                  <div className="space-y-8">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-4 text-lg">
                        Brand Tone
                      </label>
                      <BrandToneSelector />
                    </div>

                    <RangeSlider
                      label="Target Age Group"
                      value={formData.targetAgeGroup}
                      min={13}
                      max={80}
                      step={1}
                      format={(v) => `${v} years`}
                      onChange={(value) =>
                        handleSliderChange("targetAgeGroup", value)
                      }
                    />
                  </div>
                </div>

                {/* Your Commitment */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                  <h3 className="text-2xl font-bold text-orange-600 mb-8 text-center">
                    Your Commitment
                  </h3>

                  <div className="space-y-8">
                    <RangeSlider
                      label="Weekly Time Allocation"
                      value={formData.weeklyTimeAllocation}
                      min={1}
                      max={80}
                      step={1}
                      format={(v) => `${v} hours per week`}
                      onChange={(value) =>
                        handleInputChange("weeklyTimeAllocation", value)
                      }
                    />

                    <div>
                      <label className="block text-gray-700 font-semibold mb-4 text-lg">
                        Your Experience Level
                      </label>
                      <ExperienceLevelSelector />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Generate Button */}
            <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
              <button
                onClick={handleGenerateManual}
                disabled={
                  !formData.businessNiche || !formData.location || isGenerating
                }
                className="w-full bg-gradient-to-r from-orange-400 to-orange-600 text-white px-8 py-6 rounded-2xl font-bold text-xl hover:from-orange-500 hover:to-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg"
              >
                <BookOpen className="w-6 h-6 mr-3" />
                Generate My Manual
              </button>

              {/* Test Navigation Button */}
              <button
                onClick={() => {
                  console.log("Test navigation clicked");
                  navigate("/dashboard/business-setup-guide", {
                    state: {
                      businessData: formData,
                      response: "Test response - navigation is working!",
                      generatedAt: new Date().toISOString(),
                    },
                  });
                }}
                className="w-full mt-4 bg-gray-500 text-white px-8 py-3 rounded-2xl font-semibold hover:bg-gray-600 transition-all flex items-center justify-center"
              >
                Test Navigation (Skip Generation)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessManualGenerator;
