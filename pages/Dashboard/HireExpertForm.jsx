import React, { useState } from "react";
import {
  Briefcase,
  User,
  Mail,
  Calendar,
  Building,
  Upload,
} from "lucide-react";

export default function HireExpertForm({ onClose }) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    helpWith: [],
    deadline: "",
    businessType: "",
    logo: null,
  });

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCheckboxChange = (service) => {
    setFormData((prev) => ({
      ...prev,
      helpWith: prev.helpWith.includes(service)
        ? prev.helpWith.filter((item) => item !== service)
        : [...prev.helpWith, service],
    }));
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        logo: file,
      }));
    }
  };

  const handleSubmit = () => {
    // Submit form to backend
    const payload = new FormData();
    payload.append("fullName", formData.fullName);
    payload.append("email", formData.email);
    payload.append("phone", formData.phone);
    payload.append("helpWith", JSON.stringify(formData.helpWith));
    payload.append("deadline", formData.deadline);
    payload.append("businessType", formData.businessType);
    if (formData.logo) payload.append("logo", formData.logo);

    fetch("api/expert-requests", {
      method: "POST",
      body: payload,
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          alert("Request submitted successfully");
          setFormData({
            fullName: "",
            email: "",
            phone: "",
            helpWith: [],
            deadline: "",
            businessType: "",
            logo: null,
          });
          // Close modal after successful submission
          if (onClose) {
            setTimeout(() => {
              onClose();
            }, 1000); // Close after 1 second to show success message
          }
        } else {
          alert("Failed to submit: " + (data.error || "Unknown error"));
        }
      })
      .catch((err) => {
        console.error("Submit failed", err);
        alert("Network error while submitting");
      });
  };

  const services = ["Website", "App", "CRM", "Digital Marketing", "Branding"];

  return (
    <div className="w-full">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-8 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-black opacity-5"></div>
          <div className="relative">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white border-opacity-30">
              <Briefcase className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">
              Hire an Expert
            </h1>
            <p className="text-orange-100">Fill out the form to get started</p>
          </div>
        </div>

        <div className="px-8 py-8 space-y-8">
          {/* Personal Details Section */}
          <div>
            <div className="flex items-center mb-6">
              <h2 className="text-orange-600 text-lg font-semibold">
                Personal Details
              </h2>
              <div className="flex-1 h-px bg-orange-200 ml-4"></div>
            </div>

            <div className="space-y-5">
              {/* Full Name */}
              <div>
                <label className="block text-gray-800 text-sm font-medium mb-2">
                  Full Name
                </label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                  <input
                    type="text"
                    placeholder="Enter Full Name"
                    value={formData.fullName}
                    onChange={(e) =>
                      handleInputChange("fullName", e.target.value)
                    }
                    className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-gray-50 text-sm transition-all hover:bg-gray-100"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-gray-800 text-sm font-medium mb-2">
                  E-mail
                </label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                  <input
                    type="email"
                    placeholder="Enter Email ID"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-gray-50 text-sm transition-all hover:bg-gray-100"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-gray-800 text-sm font-medium mb-2">
                  Phone Number
                </label>
                <div className="flex rounded-xl overflow-hidden border border-gray-200 bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center px-4 py-4 bg-gray-100 border-r border-gray-200">
                    <svg
                      className="w-3 h-3 text-gray-500 mr-2"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="text-lg mr-2">🇺🇸</span>
                    <span className="text-gray-700 text-sm font-medium">
                      +1
                    </span>
                  </div>
                  <input
                    type="tel"
                    placeholder="xxxxxxxxxx"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    className="flex-1 px-4 py-4 bg-transparent focus:outline-none text-sm"
                  />
                </div>
                <div className="text-right text-xs text-gray-500 mt-2">
                  0/10
                </div>
              </div>
            </div>
          </div>

          {/* What you need help with Section */}
          <div>
            <div className="flex items-center mb-6">
              <h2 className="text-orange-600 text-lg font-semibold">
                What you need help with
              </h2>
              <div className="flex-1 h-px bg-orange-200 ml-4"></div>
            </div>

            <div className="space-y-3">
              {services.map((service) => (
                <label key={service} className="group cursor-pointer block">
                  <div className="flex items-center p-4 rounded-xl border border-gray-200 bg-gray-50 hover:bg-orange-50 hover:border-orange-200 transition-all">
                    <div className="relative flex-shrink-0">
                      <input
                        type="checkbox"
                        checked={formData.helpWith.includes(service)}
                        onChange={() => handleCheckboxChange(service)}
                        className="sr-only"
                      />
                      <div
                        className={`w-5 h-5 border-2 rounded-md transition-all ${
                          formData.helpWith.includes(service)
                            ? "border-orange-500 bg-orange-500 scale-110"
                            : "border-gray-300 bg-white group-hover:border-orange-300"
                        }`}
                      >
                        {formData.helpWith.includes(service) && (
                          <svg
                            className="w-3 h-3 text-white absolute top-0.5 left-0.5"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </div>
                    </div>
                    <span className="ml-4 text-gray-800 text-sm font-medium">
                      {service}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Deadline Section */}
          <div>
            <div className="flex items-center mb-6">
              <h2 className="text-orange-600 text-lg font-semibold">
                Deadline or Launch Time
              </h2>
              <div className="flex-1 h-px bg-orange-200 ml-4"></div>
            </div>
            <p className="text-gray-600 text-sm mb-4">
              Enter your deadline or launch timeline
            </p>
            <div className="relative group">
              <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
              <input
                type="date"
                value={formData.deadline}
                onChange={(e) => handleInputChange("deadline", e.target.value)}
                className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-gray-50 text-sm transition-all hover:bg-gray-100"
              />
            </div>
          </div>

          {/* Business Info Section */}
          <div>
            <div className="flex items-center mb-6">
              <h2 className="text-orange-600 text-lg font-semibold">
                Business Info
              </h2>
              <div className="flex-1 h-px bg-orange-200 ml-4"></div>
            </div>

            <div className="space-y-5">
              {/* Business Type */}
              <div>
                <label className="block text-gray-800 text-sm font-medium mb-2">
                  Business Type
                </label>
                <div className="relative group">
                  <Building className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                  <input
                    type="text"
                    placeholder="Enter Business Type"
                    value={formData.businessType}
                    onChange={(e) =>
                      handleInputChange("businessType", e.target.value)
                    }
                    className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-gray-50 text-sm transition-all hover:bg-gray-100"
                  />
                </div>
              </div>

              {/* Upload Logo */}
              <div>
                <label className="block text-gray-800 text-sm font-medium mb-2">
                  Upload Logo
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="sr-only"
                    id="logo-upload"
                  />
                  <label
                    htmlFor="logo-upload"
                    className="flex items-center justify-between w-full px-4 py-4 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition-all group"
                  >
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-4 group-hover:bg-orange-100 transition-colors">
                        <Upload className="w-5 h-5 text-gray-500 group-hover:text-orange-500 transition-colors" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          {formData.logo
                            ? formData.logo.name
                            : "Upload your company logo"}
                        </p>
                        <p className="text-xs text-gray-500">
                          PNG, JPG up to 10MB
                        </p>
                      </div>
                    </div>
                    <Upload className="w-5 h-5 text-orange-500" />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold py-4 px-6 rounded-xl hover:from-orange-600 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transform transition-all duration-200 hover:scale-[1.02] shadow-lg hover:shadow-xl"
          >
            Request
          </button>
        </div>
      </div>
    </div>
  );
}
