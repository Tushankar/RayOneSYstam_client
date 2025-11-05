import React, { useState } from "react";
import { Store, Mail, Phone, Globe, Building, MapPin } from "lucide-react";

export default function StoreSetupForm({ onClose }) {
  const [formData, setFormData] = useState({
    storeName: "",
    storeUrl: "",
    email: "",
    phone: "",
    country: "",
    city: "",
    postalCode: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async () => {
    // Validate required fields
    if (!formData.storeName || !formData.storeUrl || !formData.email) {
      setSubmitError("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");
    setSubmitMessage("");

    try {
      // Get user data from localStorage or context (assuming user is logged in)
      const userData = JSON.parse(localStorage.getItem("user") || "{}");

      const requestData = {
        userId: userData.id || "guest_user", // Fallback for guest users
        userName: userData.name || "Guest User",
        storeName: formData.storeName,
        storeUrl: formData.storeUrl,
        email: formData.email,
        phone: formData.phone,
        country: formData.country,
        city: formData.city,
        postalCode: formData.postalCode,
      };

      const response = await fetch("api/store-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      const result = await response.json();

      if (result.success) {
        setSubmitMessage(
          "Store request submitted successfully! It will be reviewed by our admin team."
        );
        // Reset form
        setFormData({
          storeName: "",
          storeUrl: "",
          email: "",
          phone: "",
          country: "",
          city: "",
          postalCode: "",
        });
        // Close modal after successful submission
        if (onClose) {
          setTimeout(() => {
            onClose();
          }, 2000); // Close after 2 seconds to show success message
        }
      } else {
        setSubmitError(result.error || "Failed to submit store request");
      }
    } catch (error) {
      console.error("Error submitting store request:", error);
      setSubmitError("Network error. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-br from-orange-400 to-orange-500 px-6 py-6 text-center">
        <div className="bg-orange-100 w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3">
          <Store className="w-6 h-6 text-orange-600" />
        </div>
        <h1 className="text-xl font-semibold text-white mb-1">
          Set up a Store
        </h1>
        <p className="text-orange-100 text-sm">
          Fill out the form to get started
        </p>
      </div>

      <div className="px-6 py-6">
        {/* Store Information Section */}
        <div className="mb-6">
          <h2 className="text-orange-500 text-base font-medium mb-4">
            Store Information
            <div className="w-8 h-0.5 bg-orange-500 mt-1"></div>
          </h2>

          {/* Store Name */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Store Name
            </label>
            <div className="relative">
              <Store className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Enter Store Name"
                value={formData.storeName}
                onChange={(e) => handleInputChange("storeName", e.target.value)}
                className="w-full pl-10 pr-3 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-50 text-sm"
              />
            </div>
          </div>

          {/* Store URL */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Store URL
            </label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-gray-400 text-sm">
                @
              </span>
              <input
                type="url"
                placeholder="Enter Store URL"
                value={formData.storeUrl}
                onChange={(e) => handleInputChange("storeUrl", e.target.value)}
                className="w-full pl-10 pr-3 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-50 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Contact Information Section */}
        <div className="mb-6">
          <h2 className="text-orange-500 text-base font-medium mb-4">
            Contact Information
            <div className="w-8 h-0.5 bg-orange-500 mt-1"></div>
          </h2>

          {/* Email Address */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="email"
                placeholder="Enter Email Address"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                className="w-full pl-10 pr-3 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-50 text-sm"
              />
            </div>
          </div>

          {/* Phone Number */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Phone Number
            </label>
            <div className="flex">
              <div className="flex items-center px-3 py-3 border border-gray-200 rounded-l-lg bg-gray-50 border-r-0 text-sm">
                <span className="mr-2">🇺🇸</span>
                <span className="text-gray-600">+1</span>
              </div>
              <input
                type="tel"
                placeholder="xxxxxxxxxx"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                className="flex-1 px-3 py-3 border border-gray-200 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-50 text-sm"
              />
            </div>
            <div className="text-right text-xs text-gray-400 mt-1">0/10</div>
          </div>
        </div>

        {/* Business Address Section */}
        <div className="mb-6">
          <h2 className="text-orange-500 text-base font-medium mb-4">
            Business Address
            <div className="w-8 h-0.5 bg-orange-500 mt-1"></div>
          </h2>

          {/* Country */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Country
            </label>
            <div className="relative">
              <Globe className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Enter Country"
                value={formData.country}
                onChange={(e) => handleInputChange("country", e.target.value)}
                className="w-full pl-10 pr-3 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-50 text-sm"
              />
            </div>
          </div>

          {/* City */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              City
            </label>
            <div className="relative">
              <Building className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Enter City"
                value={formData.city}
                onChange={(e) => handleInputChange("city", e.target.value)}
                className="w-full pl-10 pr-3 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-50 text-sm"
              />
            </div>
          </div>

          {/* Postal Code */}
          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Postal Code
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Postal Code"
                value={formData.postalCode}
                onChange={(e) =>
                  handleInputChange("postalCode", e.target.value)
                }
                className="w-full pl-10 pr-3 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-50 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Success/Error Messages */}
        {submitMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 text-sm">{submitMessage}</p>
          </div>
        )}

        {submitError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 text-sm">{submitError}</p>
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className={`w-full font-medium py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transform transition-all duration-200 text-sm ${
            isSubmitting
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-gradient-to-r from-orange-400 to-orange-500 text-white hover:from-orange-500 hover:to-orange-600"
          }`}
        >
          {isSubmitting ? "Submitting..." : "Request Store Setup"}
        </button>
      </div>
    </div>
  );
}
