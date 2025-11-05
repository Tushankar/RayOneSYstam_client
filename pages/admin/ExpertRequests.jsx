import React, { useState, useEffect } from "react";
import {
  Search,
  Eye,
  CheckCircle,
  X,
  Briefcase,
  User,
  Mail,
  Calendar,
  Building,
} from "lucide-react";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";

const ExpertRequests = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [expertRequests, setExpertRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "in-progress":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-purple-100 text-purple-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleApprove = (id) => {
    updateExpertStatus(id, "approved", "Approved by admin");
  };

  const handleReject = (id) => {
    updateExpertStatus(id, "rejected", "Rejected by admin");
  };

  useEffect(() => {
    fetchExpertRequests();
  }, []);

  const fetchExpertRequests = async () => {
    try {
      setLoading(true);
      setError("");
      const adminToken = localStorage.getItem("admin_token");
      const res = await fetch("/api/expert-requests", {
        headers: {
          Authorization: `Bearer ${adminToken}`,
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();
      if (data.success) {
        setExpertRequests(data.data);
      } else {
        setError(data.error || "Failed to fetch expert requests");
      }
    } catch (err) {
      console.error("Error fetching expert requests:", err);
      setError("Network error. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const updateExpertStatus = async (id, status, reviewNotes = "") => {
    try {
      const adminToken = localStorage.getItem("admin_token");
      const res = await fetch(`/api/expert-requests/${id}/status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${adminToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status, reviewNotes }),
      });
      const data = await res.json();
      if (data.success) {
        setExpertRequests((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status } : r))
        );
        console.log(`Expert request ${status} successfully`);
      } else {
        console.error("Failed to update expert request:", data.error);
        alert("Failed to update: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      console.error("Error updating expert request status:", err);
      alert("Network error while updating status");
    }
  };

  const filteredRequests = expertRequests.filter((request) => {
    const matchesSearch =
      request.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.businessType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || request.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex w-full">
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeItem="Expert Requests"
      />

      <div className="flex-1 lg:ml-64 min-w-0">
        <AdminHeader
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="Expert Hire Requests"
        />

        <div className="pt-20 sm:pt-24 px-4 sm:px-6 lg:px-8 py-6">
          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-orange-200 border-t-orange-500 mx-auto mb-4 shadow-lg"></div>
                <p className="text-gray-600 font-medium">
                  Loading expert requests...
                </p>
                <div className="mt-4 flex justify-center space-x-1">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"></div>
                  <div
                    className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.1s" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-200 rounded-2xl p-8 mb-6 shadow-lg">
              <div className="flex items-center">
                <div className="bg-red-500 rounded-full p-3 mr-4">
                  <X className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-red-800 font-semibold text-lg">
                    Error Loading Expert Requests
                  </h3>
                  <p className="text-red-600 text-sm mt-2">{error}</p>
                  <button
                    onClick={fetchExpertRequests}
                    className="mt-4 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Search and Filter */}
          {!loading && !error && (
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6 mb-6 backdrop-blur-sm bg-white/80">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative group">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-orange-500 transition-colors duration-200" />
                  <input
                    type="text"
                    placeholder="Search by name, email, or business type..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-6 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-500 transition-all duration-200 text-gray-700 placeholder-gray-400 shadow-sm hover:shadow-md"
                  />
                </div>
                <div className="relative">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md appearance-none cursor-pointer min-w-[180px]"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                    <svg
                      className="w-5 h-5 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                <span>
                  {filteredRequests.length} request
                  {filteredRequests.length !== 1 ? "s" : ""} found
                </span>
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="text-orange-600 hover:text-orange-700 font-medium transition-colors duration-200"
                  >
                    Clear search
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Expert Requests */}
          {!loading && !error && (
            <div className="space-y-6">
              {filteredRequests.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-12 text-center backdrop-blur-sm bg-white/80">
                  <div className="max-w-md mx-auto">
                    <div className="bg-gradient-to-br from-orange-100 to-orange-200 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                      <Briefcase className="w-10 h-10 text-orange-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">
                      No Expert Requests Found
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {searchTerm || statusFilter !== "all"
                        ? "Try adjusting your search or filter criteria to see more results."
                        : "There are currently no expert hire requests to review."}
                    </p>
                    {(searchTerm || statusFilter !== "all") && (
                      <button
                        onClick={() => {
                          setSearchTerm("");
                          setStatusFilter("all");
                        }}
                        className="mt-6 bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                      >
                        Clear Filters
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                filteredRequests.map((request, index) => (
                  <div
                    key={request.id}
                    className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden transition-all duration-300 backdrop-blur-sm bg-white/90"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl flex items-center justify-center mr-4 shadow-md">
                            <Briefcase className="w-6 h-6 text-orange-600" />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-gray-800 mb-1">
                              {request.fullName}
                            </h3>
                            <p className="text-sm text-gray-500 flex items-center">
                              <span className="inline-block w-2 h-2 bg-gray-400 rounded-full mr-2"></span>
                              {request.businessType}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-semibold shadow-sm ${getStatusColor(
                              request.status
                            )}`}
                          >
                            {request.status.charAt(0).toUpperCase() +
                              request.status.slice(1).replace("-", " ")}
                          </span>
                          {request.status === "pending" && (
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleApprove(request.id)}
                                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg flex items-center"
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Approve
                              </button>
                              <button
                                onClick={() => handleReject(request.id)}
                                className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg flex items-center"
                              >
                                <X className="w-4 h-4 mr-1" />
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Contact Information */}
                        <div className="bg-gray-50 rounded-lg p-4">
                          <h4 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
                            <User className="w-4 h-4 mr-2 text-orange-600" />
                            Contact Information
                          </h4>
                          <div className="space-y-2">
                            <div className="flex items-center py-1 border-b border-gray-200">
                              <Mail className="w-3 h-3 mr-2 text-gray-500" />
                              <span className="text-sm text-gray-800">
                                {request.email}
                              </span>
                            </div>
                            <div className="flex items-center py-1 border-b border-gray-200">
                              <span className="text-sm font-medium text-gray-600 mr-2">
                                Phone:
                              </span>
                              <span className="text-sm text-gray-800">
                                {request.phone}
                              </span>
                            </div>
                            <div className="flex items-center py-1">
                              <span className="text-sm font-medium text-gray-600 mr-2">
                                Request Date:
                              </span>
                              <span className="text-sm text-gray-800 font-medium">
                                {request.requestDate}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Project Details */}
                        <div className="bg-gray-50 rounded-lg p-4">
                          <h4 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
                            <Briefcase className="w-4 h-4 mr-2 text-orange-600" />
                            Project Details
                          </h4>
                          <div className="space-y-2">
                            <div>
                              <span className="text-sm font-medium text-gray-600">
                                Services:
                              </span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {request.helpWith.map((service, index) => (
                                  <span
                                    key={index}
                                    className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs font-medium"
                                  >
                                    {service}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="flex items-center py-1">
                              <Calendar className="w-3 h-3 mr-2 text-gray-500" />
                              <span className="text-sm font-medium text-gray-600 mr-2">
                                Deadline:
                              </span>
                              <span className="text-sm text-gray-800">
                                {request.deadline}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Business Information */}
                        <div className="bg-gray-50 rounded-lg p-4">
                          <h4 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
                            <Building className="w-4 h-4 mr-2 text-orange-600" />
                            Business Information
                          </h4>
                          <div className="space-y-2">
                            <div className="flex items-center py-1 border-b border-gray-200">
                              <span className="text-sm font-medium text-gray-600 mr-2">
                                Business Type:
                              </span>
                              <span className="text-sm text-gray-800">
                                {request.businessType}
                              </span>
                            </div>
                            <div className="flex items-center py-1">
                              <span className="text-sm font-medium text-gray-600 mr-2">
                                Logo:
                              </span>
                              <span className="text-sm text-gray-800">
                                {request.logo ? request.logo : "Not uploaded"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpertRequests;
