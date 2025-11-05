import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Calendar,
  Download,
  Eye,
  FileText,
  Search,
  Filter,
  MoreVertical,
  Trash2,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { BusinessManualService } from "../../src/services/apiService";
import { useAuth } from "../../src/contexts/AuthContext";
import { useToast } from "../../src/contexts/ToastContext";

const BusinessManualLibrary = () => {
  const navigate = useNavigate();
  const { user, userStage } = useAuth();
  const { showToast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [businessManuals, setBusinessManuals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [actionMenuOpen, setActionMenuOpen] = useState(null);

  useEffect(() => {
    loadBusinessManuals();
  }, [user]);

  const loadBusinessManuals = async () => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // Get all user responses (business manuals)
      const resp = await BusinessManualService.getUserResponses(user.uid, 50);
      console.log("API Response:", resp);

      if (resp?.success && resp.responses?.length > 0) {
        console.log("Raw responses from server:", resp.responses);

        // Process responses with more robust data extraction
        const processedManuals = resp.responses.map((manual, index) => {
          console.log(`Processing manual ${index}:`, manual);

          // Extract business name from various possible locations
          const businessName =
            manual.businessName ||
            manual.submission?.businessName ||
            manual.submission?.businessNiche ||
            manual.content?.businessName ||
            "Untitled Business";

          // Extract creation date from various possible locations
          const createdAt =
            manual.generatedAt ||
            manual.createdAt ||
            manual.submittedAt ||
            new Date().toISOString();

          // Convert Firestore timestamp if needed
          let formattedDate = createdAt;
          if (createdAt && typeof createdAt === "object" && createdAt.toDate) {
            formattedDate = createdAt.toDate().toISOString();
          } else if (
            createdAt &&
            typeof createdAt === "object" &&
            createdAt._seconds
          ) {
            formattedDate = new Date(createdAt._seconds * 1000).toISOString();
          }

          const processedManual = {
            ...manual,
            businessName,
            createdAt: formattedDate,
            // Ensure we have content or submission data
            hasContent: !!(manual.content || manual.submission),
            // Store original for debugging
            originalData: manual,
          };

          console.log(`Processed manual ${index}:`, processedManual);
          return processedManual;
        });

        console.log("All processed manuals:", processedManuals);

        // Filter out any manuals without proper data - be more lenient for debugging
        const validManuals = processedManuals.filter((manual) => {
          // More lenient validation - just check if we have basic data
          const isValid =
            manual.businessName && manual.businessName.trim() !== "";
          if (!isValid) {
            console.log("Filtering out invalid manual:", manual);
          }
          return isValid;
        });

        console.log("Valid manuals after filtering:", validManuals);

        // Remove duplicates based on business name and creation time
        const uniqueManuals = validManuals.filter(
          (manual, index, self) =>
            index ===
            self.findIndex(
              (m) =>
                m.businessName === manual.businessName &&
                Math.abs(
                  new Date(m.createdAt).getTime() -
                    new Date(manual.createdAt).getTime()
                ) < 60000 // Within 1 minute
            )
        );

        // Sort by creation date (newest first)
        uniqueManuals.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        console.log("Final unique manuals to display:", uniqueManuals);
        setBusinessManuals(uniqueManuals);
      } else {
        console.log("No responses found or API call failed:", resp);
        setBusinessManuals([]);
      }
    } catch (error) {
      console.error("Error loading business manuals:", error);
      showToast("Failed to load business manuals", "error");
      setBusinessManuals([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewManual = (manual) => {
    // Navigate to business setup guide with this manual's data
    navigate("/dashboard/business-setup-guide", {
      state: {
        businessData: manual.submission || manual,
        response: manual.content || manual,
        submission: manual.submission || { id: manual.submissionId },
        generatedAt: manual.createdAt,
      },
    });
  };

  const handleDeleteManual = async (manualId) => {
    if (
      !confirm(
        "Are you sure you want to delete this business manual? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      // Note: We would need to implement a delete endpoint in the backend
      showToast("Delete functionality will be available soon", "info");
    } catch (error) {
      console.error("Error deleting manual:", error);
      showToast("Failed to delete business manual", "error");
    }
  };

  const handleRefresh = () => {
    loadBusinessManuals();
    showToast("Business manuals refreshed", "success");
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "N/A";
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "N/A";
    }
  };

  const filteredAndSortedManuals = businessManuals
    .filter(
      (manual) =>
        manual.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (manual.submission?.businessNiche || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.createdAt) - new Date(a.createdAt);
        case "oldest":
          return new Date(a.createdAt) - new Date(b.createdAt);
        case "name":
          return a.businessName.localeCompare(b.businessName);
        default:
          return 0;
      }
    });

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeItem="Business Manual Library"
        userStage={userStage}
      />

      <div className="flex-1 lg:ml-64">
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="Business Manual Library"
        />

        <div className="pt-20 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-6">
              <div className="bg-gradient-to-r from-purple-400 to-blue-600 px-8 py-8">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center mb-4">
                      <button
                        onClick={() => navigate("/dashboard")}
                        className="mr-4 p-2 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-colors"
                      >
                        <ArrowLeft className="w-5 h-5 text-white" />
                      </button>
                      <div className="w-16 h-16 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center">
                        <BookOpen className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">
                      Business Manual Library
                    </h1>
                    <p className="text-purple-100 text-lg">
                      View and manage all your previously created business
                      manuals
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-white text-2xl font-bold">
                      {businessManuals.length}
                    </div>
                    <div className="text-purple-100">Total Manuals</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Controls Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                <div className="flex-1 max-w-md">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Search business manuals..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="relative">
                    <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="pl-10 pr-8 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 appearance-none bg-white min-w-[150px]"
                    >
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                      <option value="name">By Name</option>
                    </select>
                  </div>

                  <button
                    onClick={handleRefresh}
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-5 h-5 ${loading ? "animate-spin" : ""}`}
                    />
                    Refresh
                  </button>

                  <button
                    onClick={() => navigate("/dashboard/business-manual")}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-600 text-white rounded-lg hover:from-purple-600 hover:to-blue-700 transition-all"
                  >
                    <BookOpen className="w-5 h-5" />
                    Create New
                  </button>
                </div>
              </div>
            </div>

            {/* Content Section */}
            {loading ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
                  <p className="text-gray-600">
                    Loading your business manuals...
                  </p>
                </div>
              </div>
            ) : filteredAndSortedManuals.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {searchTerm
                      ? "No matching manuals found"
                      : "No business manuals yet"}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {searchTerm
                      ? "Try adjusting your search terms or filters."
                      : "Create your first business manual to get started with your entrepreneurial journey."}
                  </p>
                  {!searchTerm && (
                    <button
                      onClick={() => navigate("/dashboard/business-manual")}
                      className="bg-gradient-to-r from-purple-500 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-purple-600 hover:to-blue-700 transition-all"
                    >
                      Create Your First Manual
                    </button>
                  )}
                  {/* Debug information */}
                  {process.env.NODE_ENV === "development" && (
                    <div className="mt-8 p-4 bg-gray-100 rounded-lg text-left">
                      <h4 className="font-semibold mb-2">Debug Information:</h4>
                      <p className="text-sm">User ID: {user?.uid}</p>
                      <p className="text-sm">
                        Raw business manuals count: {businessManuals.length}
                      </p>
                      <p className="text-sm">
                        Loading state: {loading ? "true" : "false"}
                      </p>
                      <button
                        onClick={handleRefresh}
                        className="mt-2 px-3 py-1 bg-blue-500 text-white rounded text-sm"
                      >
                        Retry Loading
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAndSortedManuals.map((manual) => (
                  <div
                    key={manual.id}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
                  >
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                            {manual.businessName}
                          </h3>
                          {(manual.submission?.storeType ||
                            manual.submission?.businessNiche) && (
                            <div className="text-sm text-gray-600 mb-2">
                              <span className="font-medium">Type:</span>{" "}
                              {manual.submission.storeType ||
                                manual.submission.businessNiche ||
                                "Not specified"}
                            </div>
                          )}
                          <div className="flex items-center text-sm text-gray-500 mb-3">
                            <Calendar className="w-4 h-4 mr-1" />
                            {formatDate(manual.createdAt)}
                          </div>
                          {/* Show manual ID for debugging */}
                          {process.env.NODE_ENV === "development" && (
                            <div className="text-xs text-gray-400">
                              ID: {manual.id}
                            </div>
                          )}
                        </div>

                        <div className="relative">
                          <button
                            onClick={() =>
                              setActionMenuOpen(
                                actionMenuOpen === manual.id ? null : manual.id
                              )
                            }
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            <MoreVertical className="w-5 h-5" />
                          </button>

                          {actionMenuOpen === manual.id && (
                            <div className="absolute right-0 top-10 z-10 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[150px]">
                              <button
                                onClick={() => {
                                  handleViewManual(manual);
                                  setActionMenuOpen(null);
                                }}
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                              >
                                <Eye className="w-4 h-4" />
                                View Manual
                              </button>
                              <button
                                onClick={() => {
                                  setActionMenuOpen(null);
                                  showToast(
                                    "Download feature coming soon!",
                                    "info"
                                  );
                                }}
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                              >
                                <Download className="w-4 h-4" />
                                Download PDF
                              </button>
                              <hr className="my-1" />
                              <button
                                onClick={() => {
                                  handleDeleteManual(manual.id);
                                  setActionMenuOpen(null);
                                }}
                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                              >
                                <Trash2 className="w-4 h-4" />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <button
                          onClick={() => handleViewManual(manual)}
                          className="w-full bg-gradient-to-r from-purple-500 to-blue-600 text-white px-4 py-3 rounded-lg hover:from-purple-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2"
                        >
                          <Eye className="w-5 h-5" />
                          View Manual
                        </button>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() =>
                              showToast("Download feature coming soon!", "info")
                            }
                            className="flex items-center justify-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                          >
                            <Download className="w-4 h-4" />
                            Download
                          </button>
                          <button
                            onClick={() =>
                              showToast("Share feature coming soon!", "info")
                            }
                            className="flex items-center justify-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                          >
                            <FileText className="w-4 h-4" />
                            Share
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessManualLibrary;
