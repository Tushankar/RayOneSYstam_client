import React, { useState, useEffect } from "react";
import {
  User,
  Mail,
  Building,
  Edit3,
  Save,
  X,
  Loader2,
  AlertCircle,
  CheckCircle,
  Clock,
  FileText,
  CreditCard,
  Package,
  History,
  Shield,
} from "lucide-react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { useAuth } from "../../src/contexts/AuthContext";
import { UserService } from "../../src/services/apiService";

const Profile = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [userData, setUserData] = useState(null);
  const [purchases, setPurchases] = useState([]);
  const [manualHistory, setManualHistory] = useState([]);

  const { user, purchaseStatus, businessManuals } = useAuth();

  // Get user stage from localStorage with dynamic updates
  const [userStage, setUserStage] = useState(() => {
    return localStorage.getItem("userStage") || "kyc";
  });

  // Listen for localStorage changes
  useEffect(() => {
    const handleStorageChange = () => {
      setUserStage(localStorage.getItem("userStage") || "kyc");
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const [profileData, setProfileData] = useState({
    fullName: "",
    email: "",
    businessName: "",
    industry: "",
    joinDate: "",
    accountType: "Free",
    status: "approved",
  });

  const [editData, setEditData] = useState(profileData);

  // Fetch user data from backend
  useEffect(() => {
    const fetchUserData = async () => {
      if (!user?.email) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch user data from API
        const response = await UserService.getUserByEmail(user.email);

        if (response.success) {
          setUserData(response.user);

          // Map backend data to profile format
          const mappedData = {
            fullName: response.user.name || user.displayName || "",
            email: response.user.email || user.email || "",
            businessName:
              response.user.businessName ||
              response.user.profile?.company ||
              "",
            industry:
              response.user.industry ||
              response.user.profile?.businessType ||
              "",
            joinDate:
              response.user.joinDate ||
              (response.user.createdAt
                ? response.user.createdAt.seconds
                  ? new Date(
                      response.user.createdAt.seconds * 1000
                    ).toLocaleDateString()
                  : new Date(response.user.createdAt).toLocaleDateString()
                : ""),
            accountType:
              response.user.role === "admin"
                ? "Admin"
                : response.user.status === "active"
                ? "Premium"
                : "Free",
            status: "approved", // Always show approved instead of pending
          };

          setProfileData(mappedData);
          setEditData(mappedData);
        } else {
          setError("Failed to fetch user data");
        }
      } catch (err) {
        console.error("Error fetching user data:", err);
        setError("Error loading profile data");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user]);

  // Fetch purchase history
  useEffect(() => {
    const fetchPurchaseHistory = async () => {
      if (!user?.uid) return;

      try {
        console.log("Fetching purchase history for user:", user.uid);
        console.log("API URL:", import.meta.env.VITE_API_URL);
        const url = `${import.meta.env.VITE_API_URL}/stripe/purchase/${
          user.uid
        }`;
        console.log("Full URL:", url);

        const response = await fetch(url);
        console.log("Purchase response status:", response.status);
        const data = await response.json();
        console.log("Purchase data:", data);

        if (data.success && data.purchase) {
          setPurchases([data.purchase]);
        } else {
          console.log("No purchase data found or unsuccessful response");
        }
      } catch (err) {
        console.error("Error fetching purchase history:", err);
      }
    };

    fetchPurchaseHistory();
  }, [user]);

  // Fetch manual history
  useEffect(() => {
    const fetchManualHistory = async () => {
      if (!user?.uid) return;

      try {
        console.log("Fetching manual history for user:", user.uid);
        
        // First try to get submissions
        const submissionsUrl = `${import.meta.env.VITE_API_URL}/business-manual/user/${user.uid}`;
        console.log("Submissions URL:", submissionsUrl);
        
        const submissionsResponse = await fetch(submissionsUrl);
        console.log("Submissions response status:", submissionsResponse.status);
        
        let manuals = [];
        
        if (submissionsResponse.ok) {
          const submissionsData = await submissionsResponse.json();
          console.log("Submissions data:", submissionsData);
          
          if (submissionsData.success && submissionsData.submissions && submissionsData.submissions.length > 0) {
            manuals = submissionsData.submissions.map(submission => ({
              id: submission.id,
              businessName: submission.businessName || submission.businessNiche || "Business Manual",
              businessType: submission.businessType || submission.storeType,
              submittedAt: submission.submittedAt || submission.createdAt,
              createdAt: submission.createdAt,
              status: submission.status || 'submitted',
              source: 'submission'
            }));
          }
        }
        
        // If no submissions found, try responses as fallback
        if (manuals.length === 0) {
          console.log("No submissions found, trying responses endpoint...");
          
          const responsesUrl = `${import.meta.env.VITE_API_URL}/business-manual/responses/user/${user.uid}`;
          console.log("Responses URL:", responsesUrl);
          
          const responsesResponse = await fetch(responsesUrl);
          console.log("Responses response status:", responsesResponse.status);
          
          if (responsesResponse.ok) {
            const responsesData = await responsesResponse.json();
            console.log("Responses data:", responsesData);
            
            if (responsesData.success && responsesData.responses && responsesData.responses.length > 0) {
              manuals = responsesData.responses.map(response => ({
                id: response.id,
                businessName: response.businessName || "Business Manual",
                businessType: response.businessType,
                submittedAt: response.generatedAt || response.createdAt,
                createdAt: response.createdAt,
                status: 'completed',
                source: 'response'
              }));
            }
          }
        }
        
        // Remove duplicates based on business name and creation date
        const uniqueManuals = manuals.filter((manual, index, self) => 
          index === self.findIndex(m => 
            m.businessName === manual.businessName && 
            new Date(m.submittedAt || 0).getTime() === new Date(manual.submittedAt || 0).getTime()
          )
        );
        
        // Sort by date (newest first)
        uniqueManuals.sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0));
        
        console.log("Final manual history:", uniqueManuals);
        setManualHistory(uniqueManuals);
        
      } catch (err) {
        console.error("Error fetching manual history:", err);
      }
    };

    fetchManualHistory();
  }, [user]);

  const handleEdit = () => {
    setIsEditing(true);
    setEditData(profileData);
  };

  const handleSave = async () => {
    if (!userData?.id) {
      setError("User ID not found");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      // Prepare update data for backend
      const updateData = {
        name: editData.fullName,
        businessName: editData.businessName,
        industry: editData.industry,
        profile: {
          ...userData.profile,
          company: editData.businessName,
          businessType: editData.industry,
        },
      };

      // Update user data via API
      const response = await UserService.updateUser(userData.id, updateData);

      if (response.success) {
        setProfileData(editData);
        setIsEditing(false);

        // Update userData state
        setUserData((prev) => ({
          ...prev,
          ...updateData,
          profile: {
            ...prev.profile,
            ...updateData.profile,
          },
        }));
      } else {
        setError("Failed to update profile");
      }
    } catch (err) {
      console.error("Error updating profile:", err);
      setError("Error saving profile changes");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditData(profileData);
    setIsEditing(false);
    setError(null);
  };

  const handleInputChange = (field, value) => {
    setEditData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "N/A";
    }
  };

  const formatAmount = (amount) => {
    if (!amount) return "$0.00";
    return `$${(amount / 100).toFixed(2)}`;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "approved":
      case "paid":
      case "completed":
      case "submitted":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "pending":
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case "rejected":
      case "failed":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <CheckCircle className="w-5 h-5 text-green-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
      case "paid":
      case "completed":
      case "submitted":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "rejected":
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-green-100 text-green-800";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <Sidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          activeItem="Profile"
          userStage={userStage}
        />

        <div className="flex-1 lg:ml-64">
          <Header
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            title="Profile"
          />

          <div className="pt-20 p-6">
            <div className="w-full flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <Loader2 className="w-8 h-8 animate-spin text-orange-600 mx-auto mb-4" />
                <p className="text-gray-600">Loading profile data...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeItem="Profile"
        userStage={userStage}
      />

      <div className="flex-1 lg:ml-64">
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="Profile"
        />

        <div className="pt-20 p-6">
          <div className="w-full space-y-6">
            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center">
                <AlertCircle className="w-5 h-5 text-red-500 mr-3" />
                <span className="text-red-700">{error}</span>
                <button
                  onClick={() => setError(null)}
                  className="ml-auto text-red-500 hover:text-red-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Profile Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-orange-400 to-orange-600 px-6 py-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-6">
                      <User className="w-10 h-10 text-white" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold text-white">
                        {profileData.fullName || "User"}
                      </h1>
                      <p className="text-orange-100">
                        {profileData.email || "No email"}
                      </p>
                      <div className="flex items-center mt-2">
                        <div className="flex items-center mr-3">
                          {getStatusIcon("approved")}
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium ml-1">
                            Approved
                          </span>
                        </div>
                        <span className="bg-orange-200 text-orange-800 px-2 py-1 rounded-full text-xs font-medium">
                          {profileData.accountType}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={isEditing ? handleCancel : handleEdit}
                    disabled={saving}
                    className="bg-white bg-opacity-20 text-white px-4 py-2 rounded-lg hover:bg-opacity-30 transition-all flex items-center disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : isEditing ? (
                      <>
                        <X className="w-4 h-4 mr-2" />
                        Cancel
                      </>
                    ) : (
                      <>
                        <Edit3 className="w-4 h-4 mr-2" />
                        Edit Profile
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Personal Information */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                    <User className="w-5 h-5 mr-2 text-orange-600" />
                    Personal Information
                  </h2>
                  {isEditing && (
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-all flex items-center disabled:opacity-50"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Save
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-2">
                      Full Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editData.fullName}
                        onChange={(e) =>
                          handleInputChange("fullName", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        placeholder="Enter your full name"
                      />
                    ) : (
                      <p className="text-gray-800 py-2">
                        {profileData.fullName || "Not provided"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-2">
                      <Mail className="w-4 h-4 inline mr-1" />
                      Email Address
                    </label>
                    <p className="text-gray-800 py-2">
                      {profileData.email || "Not provided"}
                    </p>
                    {isEditing && (
                      <p className="text-xs text-gray-500 mt-1">
                        Email cannot be changed
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-2">
                      Business Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editData.businessName}
                        onChange={(e) =>
                          handleInputChange("businessName", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        placeholder="Enter your business name"
                      />
                    ) : (
                      <p className="text-gray-800 py-2">
                        {profileData.businessName || "Not provided"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-2">
                      Industry
                    </label>
                    {isEditing ? (
                      <select
                        value={editData.industry}
                        onChange={(e) =>
                          handleInputChange("industry", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      >
                        <option value="">Select an industry</option>
                        <option value="Technology">Technology</option>
                        <option value="Finance">Finance</option>
                        <option value="Healthcare">Healthcare</option>
                        <option value="Retail">Retail</option>
                        <option value="Manufacturing">Manufacturing</option>
                        <option value="Education">Education</option>
                        <option value="Real Estate">Real Estate</option>
                        <option value="Food & Beverage">Food & Beverage</option>
                        <option value="Other">Other</option>
                      </select>
                    ) : (
                      <p className="text-gray-800 py-2">
                        {profileData.industry || "Not provided"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-2">
                      Member Since
                    </label>
                    <p className="text-gray-800 py-2">
                      {profileData.joinDate || "Not available"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Purchase History */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                  <CreditCard className="w-5 h-5 mr-2 text-orange-600" />
                  Purchase History
                </h2>

                {purchases.length > 0 ? (
                  <div className="space-y-4">
                    {purchases.map((purchase, index) => (
                      <div
                        key={index}
                        className="bg-gray-50 rounded-lg p-4 border"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <Package className="w-4 h-4 text-blue-500" />
                            <span className="font-medium text-gray-900">
                              Package: {purchase.packageId}
                            </span>
                          </div>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                              purchase.status === "paid"
                                ? "completed"
                                : purchase.status
                            )}`}
                          >
                            {purchase.status === "paid"
                              ? "Completed"
                              : "Approved"}
                          </span>
                        </div>
                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex justify-between">
                            <span>Amount:</span>
                            <span className="font-medium">
                              {formatAmount(purchase.amount)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Date:</span>
                            <span>{formatDate(purchase.createdAt)}</span>
                          </div>
                          {purchase.stripeSessionId && (
                            <div className="flex justify-between">
                              <span>Session ID:</span>
                              <span className="font-mono text-xs">
                                {purchase.stripeSessionId.slice(-8)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-6 text-center">
                    <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">No purchases yet</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Your purchase history will appear here
                    </p>
                  </div>
                )}

                {purchaseStatus && (
                  <div className="bg-green-50 rounded-lg p-4 border border-green-200 mt-4">
                    <div className="flex items-center space-x-2 mb-2">
                      {getStatusIcon("approved")}
                      <span className="font-medium text-green-900">
                        Current Status
                      </span>
                    </div>
                    <p className="text-sm text-green-700">
                      {purchaseStatus.status === "paid"
                        ? "You have an active subscription"
                        : "Premium features available"}
                    </p>
                  </div>
                )}
              </div>

              {/* Business Manual History */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-orange-600" />
                  Business Manual History
                </h2>

                {manualHistory.length > 0 ? (
                  <div className="space-y-4">
                    {manualHistory.slice(0, 3).map((manual, index) => (
                      <div
                        key={index}
                        className="bg-gray-50 rounded-lg p-4 border"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <FileText className="w-4 h-4 text-green-500" />
                            <span className="font-medium text-gray-900">
                              {manual.businessName || "Business Manual"}
                            </span>
                          </div>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                              "approved"
                            )}`}
                          >
                            Approved
                          </span>
                        </div>
                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex justify-between">
                            <span>Date:</span>
                            <span>
                              {formatDate(
                                manual.submittedAt || manual.createdAt
                              )}
                            </span>
                          </div>
                          {manual.businessType && (
                            <div className="flex justify-between">
                              <span>Type:</span>
                              <span>{manual.businessType}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {manualHistory.length > 3 && (
                      <div className="text-center">
                        <button className="text-orange-600 hover:text-orange-700 text-sm font-medium">
                          View All ({manualHistory.length} total)
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-6 text-center">
                    <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">No business manuals yet</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Your generated manuals will appear here
                    </p>
                  </div>
                )}

                {businessManuals && businessManuals.length > 0 && (
                  <div className="bg-green-50 rounded-lg p-4 border border-green-200 mt-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <History className="w-4 h-4 text-green-500" />
                      <span className="font-medium text-green-900">
                        Recent Activity
                      </span>
                    </div>
                    <p className="text-sm text-green-700">
                      {businessManuals.length} business manual
                      {businessManuals.length > 1 ? "s" : ""} completed
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Additional Account Information */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                <Shield className="w-5 h-5 mr-2 text-orange-600" />
                Account Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-2">
                    Account Type
                  </label>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      profileData.accountType === "Admin"
                        ? "bg-purple-100 text-purple-800"
                        : profileData.accountType === "Premium"
                        ? "bg-orange-100 text-orange-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {profileData.accountType}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-2">
                    Account Status
                  </label>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Approved
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-2">
                    Verification Status
                  </label>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Verified
                  </span>
                </div>
              </div>

              {/* Additional User Info */}
              {userData && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h3 className="text-sm font-medium text-gray-500 mb-3">
                    System Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">User ID:</span>
                      <span className="text-gray-800 ml-2 font-mono">
                        {userData.id}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Account Status:</span>
                      <span className="ml-2 px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                        Active
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
