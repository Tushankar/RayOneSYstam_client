import React, { useEffect, useState, useMemo } from "react";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import { API_BASE_URL } from "../../src/config/firebase";
import { testAPIConnection } from "../../src/debug-api";
import {
  DownloadCloud,
  RefreshCw,
  Search,
  Users,
  Filter,
  Calendar,
  Mail,
  Phone,
  Building,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
} from "lucide-react";

export default function PreQualifications() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(200);
  const [filterBy, setFilterBy] = useState("all");
  const [webhookInfo, setWebhookInfo] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Use direct URL for production Netlify deployment
      const apiUrl = import.meta.env.VITE_API_URL || API_BASE_URL;
      const url = `${apiUrl}/prequal?limit=${limit}`;

      console.log(`Fetching prequalifications from: ${url}`);
      const res = await fetch(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        credentials: "omit", // Don't send credentials for CORS simplicity
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error(`API error (${res.status}):`, errorText);
        throw new Error(
          `Failed to fetch prequalifications: ${res.status} ${res.statusText}`
        );
      }

      const data = await res.json();
      setItems(Array.isArray(data) ? data : data.items || []);

      // Log booking statuses for debugging
      const bookedCount = (
        Array.isArray(data) ? data : data.items || []
      ).filter((item) => item.appointmentBooked).length;
      console.log(
        `Loaded ${
          (Array.isArray(data) ? data : data.items || []).length
        } prequalifications, ${bookedCount} booked`
      );
    } catch (err) {
      console.error("Failed to load prequalifications:", err);
      setError(err.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  // Fetch webhook info
  const fetchWebhookInfo = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || API_BASE_URL;
      const url = `${apiUrl}/calendly/webhook-info`;

      console.log(`Fetching webhook info from: ${url}`);
      const response = await fetch(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        credentials: "omit",
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Webhook info error (${response.status}):`, errorText);
        return;
      }

      const data = await response.json();
      setWebhookInfo(data);
      console.log("Webhook info loaded successfully:", data);
    } catch (error) {
      console.error("Error fetching webhook info:", error);
    }
  };

  useEffect(() => {
    // Debug API configuration
    console.log("=== PreQualifications API Debug ===");
    console.log("API_BASE_URL:", API_BASE_URL);
    console.log("Environment:", import.meta.env.MODE);
    console.log("VITE_API_URL:", import.meta.env.VITE_API_URL);
    console.log("================================");

    // Test API connection first
    testAPIConnection().then((success) => {
      console.log("API connection test result:", success);
      if (success) {
        fetchData();
        fetchWebhookInfo();
      } else {
        setError("API connection failed. Check console for details.");
        setLoading(false);
      }
    });

    // Set up auto-refresh every 30 seconds to catch booking updates
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [limit]);

  // Manual booking function
  const markAsBooked = async (leadId) => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || API_BASE_URL;
      const url = `${apiUrl}/calendly/mark-booked`;

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "omit",
        body: JSON.stringify({ leadId }),
      });

      const result = await res.json();
      if (result.success) {
        // Refresh data to show updated status
        fetchData();
        alert("Appointment marked as booked!");
      } else {
        alert("Error: " + result.error);
      }
    } catch (err) {
      alert("Error marking appointment: " + err.message);
    }
  };

  const filtered = useMemo(() => {
    let result = items;

    // Apply search filter
    if (query) {
      const q = query.toLowerCase();
      result = result.filter((it) => {
        return (
          (it.name || "").toLowerCase().includes(q) ||
          (it.email || "").toLowerCase().includes(q) ||
          (it.phone || "").toLowerCase().includes(q) ||
          (it.interestType || "").toLowerCase().includes(q)
        );
      });
    }

    // Apply category filter
    if (filterBy !== "all") {
      switch (filterBy) {
        case "experienced":
          result = result.filter((item) => item.businessExperience);
          break;
        case "new":
          result = result.filter((item) => !item.businessExperience);
          break;
        case "ready":
          result = result.filter((item) => item.financialReadiness === "Ready");
          break;
        case "committed":
          result = result.filter((item) => item.commitment);
          break;
      }
    }

    return result;
  }, [items, query, filterBy]);

  // Calculate stats
  const stats = useMemo(() => {
    const total = items.length;
    const experienced = items.filter((item) => item.businessExperience).length;
    const ready = items.filter(
      (item) => item.financialReadiness === "Ready"
    ).length;
    const committed = items.filter((item) => item.commitment).length;
    const highSeriousness = items.filter(
      (item) => item.seriousness >= 8
    ).length;
    const booked = items.filter((item) => item.appointmentBooked).length;

    return { total, experienced, ready, committed, highSeriousness, booked };
  }, [items]);

  const exportCsv = () => {
    if (!filtered || filtered.length === 0) return;
    const headers = [
      "name",
      "email",
      "phone",
      "interestType",
      "businessExperience",
      "financialReadiness",
      "timeline",
      "commitment",
      "seriousness",
      "createdAt",
    ];
    const rows = filtered.map((r) =>
      headers.map((h) => JSON.stringify(r[h] ?? "")).join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `prequalifications-${
      new Date().toISOString().split("T")[0]
    }.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const getSeriousnessColor = (score) => {
    if (score >= 8) return "text-green-600 bg-green-50";
    if (score >= 6) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  const getFinancialColor = (status) => {
    switch (status) {
      case "Ready":
        return "text-green-600 bg-green-50";
      case "Preparing":
        return "text-yellow-600 bg-yellow-50";
      case "Exploring":
        return "text-blue-600 bg-blue-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex w-full">
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeItem="Pre-Qualifications"
      />

      <div className="flex-1 lg:ml-64 min-w-0">
        <AdminHeader
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="Pre-Qualifications"
        />

        <div className="pt-20 sm:pt-24 px-4 sm:px-6 lg:px-8 py-6 overflow-x-hidden">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-gray-600">
                      Total
                    </p>
                    <p className="text-lg sm:text-2xl font-bold text-gray-900">
                      {stats.total}
                    </p>
                  </div>
                  <Users className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500" />
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-gray-600">
                      Booked
                    </p>
                    <p className="text-lg sm:text-2xl font-bold text-green-600">
                      {stats.booked}
                    </p>
                  </div>
                  <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-green-500" />
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-gray-600">
                      Experienced
                    </p>
                    <p className="text-lg sm:text-2xl font-bold text-green-600">
                      {stats.experienced}
                    </p>
                  </div>
                  <Building className="w-6 h-6 sm:w-8 sm:h-8 text-green-500" />
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-gray-600">
                      Ready
                    </p>
                    <p className="text-lg sm:text-2xl font-bold text-emerald-600">
                      {stats.ready}
                    </p>
                  </div>
                  <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-emerald-500" />
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-gray-600">
                      Committed
                    </p>
                    <p className="text-lg sm:text-2xl font-bold text-purple-600">
                      {stats.committed}
                    </p>
                  </div>
                  <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-purple-500" />
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-gray-600">
                      High Interest
                    </p>
                    <p className="text-lg sm:text-2xl font-bold text-orange-600">
                      {stats.highSeriousness}
                    </p>
                  </div>
                  <AlertCircle className="w-6 h-6 sm:w-8 sm:h-8 text-orange-500" />
                </div>
              </div>
            </div>

            {/* Webhook Info Display */}
            {/* {webhookInfo && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-blue-800 mb-2">
                  🔗 Webhook Configuration
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <strong>Webhook URL:</strong>
                    <div className="bg-white px-3 py-2 rounded mt-1 font-mono text-xs break-all">
                      {webhookInfo.webhookUrl}
                    </div>
                  </div>
                  <div>
                    <strong>Test URL:</strong>
                    <div className="bg-white px-3 py-2 rounded mt-1 font-mono text-xs break-all">
                      {webhookInfo.testUrl}
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <strong>Status:</strong>{" "}
                    <span className="text-green-600 font-medium ml-2">
                      🟢 Server Running on {webhookInfo.ngrokUrl}
                    </span>
                  </div>
                </div>
              </div>
            )} */}

            {/* Main Data Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              {/* Header Controls */}
              <div className="px-6 py-5 border-b border-gray-200 bg-gray-50/50">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                      <Users className="w-5 h-5 text-blue-500" />
                      Pre-Qualifications
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {filtered.length} of {items.length} submissions
                      {query && (
                        <span className="text-blue-600">
                          {" "}
                          • Filtered by search
                        </span>
                      )}
                      {filterBy !== "all" && (
                        <span className="text-green-600">
                          {" "}
                          • Category filtered
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    {/* Search */}
                    <div className="relative">
                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search name, email, phone..."
                        className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg w-full sm:w-72 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      />
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    </div>

                    {/* Filter */}
                    <div className="relative">
                      <select
                        value={filterBy}
                        onChange={(e) => setFilterBy(e.target.value)}
                        className="pl-10 pr-8 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white appearance-none cursor-pointer w-full sm:w-auto"
                      >
                        <option value="all">All Applicants</option>
                        <option value="experienced">Experienced</option>
                        <option value="new">New to Business</option>
                        <option value="ready">Financially Ready</option>
                        <option value="committed">Committed</option>
                      </select>
                      <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
                    </div>

                    {/* Limit */}
                    <select
                      value={limit}
                      onChange={(e) => setLimit(parseInt(e.target.value))}
                      className="py-2.5 px-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      title="Number of rows to load"
                    >
                      <option value={50}>50 rows</option>
                      <option value={200}>200 rows</option>
                      <option value={500}>500 rows</option>
                    </select>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        onClick={fetchData}
                        disabled={loading}
                        className="px-4 py-2.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 flex items-center justify-center gap-2 text-sm font-medium transition-colors"
                        title="Refresh data"
                      >
                        <RefreshCw
                          className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                        />
                        Refresh
                      </button>

                      <button
                        onClick={exportCsv}
                        disabled={filtered.length === 0}
                        className="px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm font-medium transition-colors"
                        title="Export filtered data as CSV"
                      >
                        <DownloadCloud className="w-4 h-4" />
                        Export CSV
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Table Content */}
              <div className="overflow-hidden">
                {loading ? (
                  <div className="text-center py-12">
                    <RefreshCw className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-4" />
                    <p className="text-gray-600">
                      Loading pre-qualifications...
                    </p>
                  </div>
                ) : error ? (
                  <div className="text-center py-12">
                    <XCircle className="w-8 h-8 text-red-500 mx-auto mb-4" />
                    <p className="text-red-600 font-medium">
                      Error loading data
                    </p>
                    <p className="text-gray-500 text-sm mt-1">{error}</p>
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="text-center py-12">
                    <Search className="w-8 h-8 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 font-medium">
                      No submissions found
                    </p>
                    <p className="text-gray-500 text-sm mt-1">
                      {query
                        ? "Try adjusting your search terms"
                        : "No pre-qualifications match your filters"}
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Mobile Cards View */}
                    <div className="block lg:hidden space-y-4">
                      {filtered.map((row, idx) => (
                        <div
                          key={row.id || `${row.email}-${idx}`}
                          className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 hover:shadow-md transition-shadow"
                        >
                          {/* Header with name and status */}
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-3">
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-gray-900 text-sm truncate">
                                {row.name || "No Name"}
                              </h3>
                              <p className="text-xs text-gray-600 break-all">
                                {row.email}
                              </p>
                              {row.phone && (
                                <p className="text-xs text-gray-600 mt-1">
                                  {row.phone}
                                </p>
                              )}
                            </div>
                            <div className="flex-shrink-0">
                              {row.appointmentBooked ? (
                                <span className="inline-flex items-center text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Booked
                                </span>
                              ) : (
                                <span className="inline-flex items-center text-xs text-red-500 bg-red-50 px-2 py-1 rounded-full">
                                  <XCircle className="w-3 h-3 mr-1" />
                                  Not booked
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Details Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div>
                              <span className="text-gray-500 font-medium">
                                Role:
                              </span>
                              <div className="mt-1">
                                <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                                  {row.interestType || "Not specified"}
                                </span>
                              </div>
                            </div>

                            <div>
                              <span className="text-gray-500 font-medium">
                                Experience:
                              </span>
                              <div className="mt-1">
                                <span
                                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                                    row.businessExperience
                                      ? "bg-green-100 text-green-800"
                                      : "bg-gray-100 text-gray-800"
                                  }`}
                                >
                                  {row.businessExperience ? (
                                    <>
                                      <CheckCircle className="w-3 h-3 mr-1" />
                                      Experienced
                                    </>
                                  ) : (
                                    <>
                                      <XCircle className="w-3 h-3 mr-1" />
                                      New
                                    </>
                                  )}
                                </span>
                              </div>
                            </div>

                            <div>
                              <span className="text-gray-500 font-medium">
                                Financial:
                              </span>
                              <div className="mt-1">
                                <span
                                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${getFinancialColor(
                                    row.financialReadiness
                                  )}`}
                                >
                                  {row.financialReadiness || "Not specified"}
                                </span>
                              </div>
                            </div>

                            <div>
                              <span className="text-gray-500 font-medium">
                                Timeline:
                              </span>
                              <div className="mt-1 flex items-center text-gray-600">
                                <Clock className="w-3 h-3 mr-1" />
                                {row.timeline || "Not specified"}
                              </div>
                            </div>

                            <div>
                              <span className="text-gray-500 font-medium">
                                Commitment:
                              </span>
                              <div className="mt-1">
                                <span
                                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                                    row.commitment
                                      ? "bg-purple-100 text-purple-800"
                                      : "bg-gray-100 text-gray-800"
                                  }`}
                                >
                                  {row.commitment ? (
                                    <>
                                      <CheckCircle className="w-3 h-3 mr-1" />
                                      Committed
                                    </>
                                  ) : (
                                    <>
                                      <XCircle className="w-3 h-3 mr-1" />
                                      Uncommitted
                                    </>
                                  )}
                                </span>
                              </div>
                            </div>

                            <div>
                              <span className="text-gray-500 font-medium">
                                Seriousness:
                              </span>
                              <div className="mt-1">
                                {row.seriousness !== null &&
                                row.seriousness !== undefined ? (
                                  <span
                                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${getSeriousnessColor(
                                      row.seriousness
                                    )}`}
                                  >
                                    {row.seriousness}/10
                                  </span>
                                ) : (
                                  <span className="text-gray-400 text-xs">
                                    Not rated
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Footer with date and actions */}
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                            <div className="flex items-center text-xs text-gray-500">
                              <Calendar className="w-3 h-3 mr-1" />
                              {row.createdAt
                                ? new Date(row.createdAt).toLocaleDateString(
                                    "en-US",
                                    {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    }
                                  )
                                : "No date"}
                            </div>
                            {!row.appointmentBooked && (
                              <button
                                onClick={() =>
                                  markAsBooked(row.leadId || row.id)
                                }
                                className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1 rounded-full transition-colors self-start sm:self-auto"
                                title="Mark as booked manually"
                              >
                                Mark Booked
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Desktop Table View */}
                    <div className="hidden lg:block w-full overflow-x-auto">
                      <table className="min-w-full w-full table-fixed divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-4 align-top text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                              Contact Info
                            </th>
                            <th className="px-6 py-4 align-top text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                              Role
                            </th>
                            <th className="px-6 py-4 align-top text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                              Experience
                            </th>
                            <th className="px-6 py-4 align-top text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                              Financial Status
                            </th>
                            <th className="px-6 py-4 align-top text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                              Timeline
                            </th>
                            <th className="px-6 py-4 align-top text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                              Commitment
                            </th>
                            <th className="px-6 py-4 align-top text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                              Seriousness
                            </th>
                            <th className="px-6 py-4 align-top text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                              Booked
                            </th>
                            <th className="px-6 py-4 align-top text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                              Date
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                          {filtered.map((row, idx) => (
                            <tr
                              key={row.id || `${row.email}-${idx}`}
                              className="hover:bg-blue-50/50 transition-colors group"
                            >
                              <td className="px-6 py-4 align-top">
                                <div className="space-y-1">
                                  <div className="font-medium text-gray-900 flex items-center gap-2">
                                    <Users className="w-4 h-4 text-gray-400" />
                                    {row.name || "No Name"}
                                  </div>
                                  <div className="text-sm text-gray-600 flex items-center gap-2 max-w-[20rem] break-words">
                                    <Mail className="w-3 h-3" />
                                    {row.email}
                                  </div>
                                  {row.phone && (
                                    <div className="text-sm text-gray-600 flex items-center gap-2 max-w-[16rem] break-words">
                                      <Phone className="w-3 h-3" />
                                      {row.phone}
                                    </div>
                                  )}
                                </div>
                              </td>

                              <td className="px-6 py-4 align-top">
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 whitespace-normal break-words max-w-[14rem] text-left">
                                  {row.interestType || "Not specified"}
                                </span>
                              </td>

                              <td className="px-6 py-4 align-top">
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                                    row.businessExperience
                                      ? "bg-green-100 text-green-800"
                                      : "bg-gray-100 text-gray-800"
                                  } whitespace-normal break-words max-w-[12rem] text-left`}
                                >
                                  {row.businessExperience ? (
                                    <>
                                      <CheckCircle className="w-3 h-3 mr-1" />
                                      Experienced
                                    </>
                                  ) : (
                                    <>
                                      <XCircle className="w-3 h-3 mr-1" />
                                      New
                                    </>
                                  )}
                                </span>
                              </td>

                              <td className="px-6 py-4 align-top">
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${getFinancialColor(
                                    row.financialReadiness
                                  )} whitespace-normal break-words max-w-[14rem] text-left`}
                                >
                                  {row.financialReadiness || "Not specified"}
                                </span>
                              </td>

                              <td className="px-6 py-4 align-top">
                                <span className="text-sm text-gray-600 flex items-center gap-2">
                                  <Clock className="w-3 h-3 flex-shrink-0" />
                                  <span className="inline-block max-w-[12rem] truncate">
                                    {row.timeline || "Not specified"}
                                  </span>
                                </span>
                              </td>

                              <td className="px-6 py-4 align-top">
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                                    row.commitment
                                      ? "bg-purple-100 text-purple-800"
                                      : "bg-gray-100 text-gray-800"
                                  } whitespace-normal break-words max-w-[12rem] text-left`}
                                >
                                  {row.commitment ? (
                                    <>
                                      <CheckCircle className="w-3 h-3 mr-1" />
                                      Committed
                                    </>
                                  ) : (
                                    <>
                                      <XCircle className="w-3 h-3 mr-1" />
                                      Uncommitted
                                    </>
                                  )}
                                </span>
                              </td>

                              <td className="px-6 py-4 align-top">
                                {row.seriousness !== null &&
                                row.seriousness !== undefined ? (
                                  <span
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${getSeriousnessColor(
                                      row.seriousness
                                    )} whitespace-normal break-words max-w-[10rem] text-left`}
                                  >
                                    {row.seriousness}/10
                                  </span>
                                ) : (
                                  <span className="text-gray-400 text-sm">
                                    Not rated
                                  </span>
                                )}
                              </td>

                              <td className="px-6 py-4 align-top">
                                {row.appointmentBooked ? (
                                  <span className="inline-flex items-center text-sm text-green-600">
                                    <CheckCircle className="w-4 h-4 mr-1" />
                                    Booked
                                  </span>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center text-sm text-red-500">
                                      <XCircle className="w-4 h-4 mr-1" />
                                      Not booked
                                    </span>
                                    <button
                                      onClick={() =>
                                        markAsBooked(row.leadId || row.id)
                                      }
                                      className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-2 py-1 rounded transition-colors"
                                      title="Mark as booked manually"
                                    >
                                      Mark Booked
                                    </button>
                                  </div>
                                )}
                              </td>

                              <td className="px-6 py-4 align-top">
                                <div className="text-sm text-gray-600 flex items-center gap-1 whitespace-normal">
                                  <Calendar className="w-3 h-3" />
                                  {row.createdAt
                                    ? new Date(
                                        row.createdAt
                                      ).toLocaleDateString("en-US", {
                                        month: "short",
                                        day: "numeric",
                                        year: "numeric",
                                      })
                                    : "No date"}
                                </div>
                                {row.createdAt && (
                                  <div className="text-xs text-gray-400">
                                    {new Date(row.createdAt).toLocaleTimeString(
                                      "en-US",
                                      {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      }
                                    )}
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
