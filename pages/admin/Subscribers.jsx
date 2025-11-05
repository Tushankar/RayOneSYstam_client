import React, { useEffect, useState, useRef } from "react";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import SubscribeService from "../../src/services/subscribeService";
import { Mail } from "lucide-react";

const Subscribers = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [subscribers, setSubscribers] = useState([]);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [copyMessage, setCopyMessage] = useState("");
  const [downloading, setDownloading] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await SubscribeService.getAll();
        if (res && res.success) {
          setSubscribers(res.data || []);
        } else {
          setError(res?.error || "Failed to load subscribers");
        }
      } catch (err) {
        setError(err.message || String(err));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  useEffect(() => {
    return () => {
      mounted.current = false;
    };
  }, []);

  const filtered = subscribers.filter((s) =>
    (s.email || "").toLowerCase().includes(query.toLowerCase())
  );

  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));

  // Ensure current page is valid when filter or pageSize changes
  useEffect(() => {
    setCurrentPage((p) => {
      if (p > totalPages) return totalPages;
      if (p < 1) return 1;
      return p;
    });
  }, [totalFiltered, pageSize, totalPages]);

  const startIndex = (currentPage - 1) * pageSize;
  const paginated = filtered.slice(startIndex, startIndex + pageSize);

  const handleRefresh = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await SubscribeService.getAll();
      if (res && res.success) setSubscribers(res.data || []);
      else setError(res?.error || "Failed to refresh");
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      if (mounted.current) setLoading(false);
    }
  };

  const handleCopyEmails = async () => {
    try {
      const text = filtered
        .map((s) => s.email)
        .filter(Boolean)
        .join(",");
      if (!text) {
        setCopyMessage("No emails to copy");
        setTimeout(() => setCopyMessage(""), 2000);
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopyMessage("Copied emails");
      setTimeout(() => setCopyMessage(""), 2000);
    } catch (e) {
      setCopyMessage("Copy failed");
      setTimeout(() => setCopyMessage(""), 2000);
    }
  };

  const handleDownloadCSV = () => {
    try {
      setDownloading(true);
      const rows = [["email", "createdAt", "scheduled", "lastScheduledAt"]];
      filtered.forEach((s) => {
        rows.push([
          s.email || "",
          s.createdAt || "",
          s.scheduled ? "true" : "false",
          s.lastScheduledAt || "",
        ]);
      });

      const csv = rows
        .map((r) =>
          r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")
        )
        .join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
    } finally {
      setDownloading(false);
    }
  };

  const totalSubscribers = subscribers.length;
  const scheduledCount = subscribers.filter((s) => s.scheduled).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex w-full">
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeItem="Subscribers"
      />

      <div className="flex-1 lg:ml-64 min-w-0">
        <AdminHeader
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="Subscribers"
        />

        <div className="pt-20 sm:pt-24 p-3 sm:p-4 lg:p-6">
          <div className="max-w-7xl mx-auto">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6 mb-4 sm:mb-6 lg:mb-8">
              <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 p-3 sm:p-4 lg:p-6 transform hover:scale-105 transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-medium text-gray-600">
                      Total Subscribers
                    </p>
                    <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mt-1 truncate">
                      {totalSubscribers}
                    </p>
                  </div>
                  <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 p-3 sm:p-4 lg:p-6 transform hover:scale-105 transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-medium text-gray-600">
                      Scheduled
                    </p>
                    <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-green-600 mt-1 truncate">
                      {scheduledCount}
                    </p>
                  </div>
                  <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg
                      className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="col-span-2 sm:col-span-1 bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 p-3 sm:p-4 lg:p-6 transform hover:scale-105 transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-medium text-gray-600">
                      Filtered Results
                    </p>
                    <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-orange-600 mt-1 truncate">
                      {filtered.length}
                    </p>
                  </div>
                  <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg
                      className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-gray-100 overflow-hidden backdrop-blur-sm">
              {/* Header */}
              <div className="px-3 sm:px-4 lg:px-8 py-3 sm:py-4 lg:py-6 bg-gradient-to-r from-orange-50 to-orange-100 border-b border-orange-200">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                  <div>
                    <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 mb-1">
                      Email Subscribers
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600">
                      Manage and view your email subscriber list
                    </p>
                  </div>

                  {copyMessage && (
                    <div className="animate-pulse bg-green-100 text-green-800 px-3 sm:px-4 py-1 sm:py-2 rounded-full text-xs sm:text-sm font-medium">
                      {copyMessage}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-3 sm:p-4 lg:p-8">
                {/* Enhanced Actions */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 sm:gap-6 mb-4 sm:mb-6 lg:mb-8">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg
                          className="h-4 h-4 sm:h-5 sm:w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                          />
                        </svg>
                      </div>
                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search emails..."
                        className="w-full sm:w-64 lg:w-72 pl-9 sm:pl-10 pr-4 py-2 sm:py-3 border border-gray-200 rounded-lg sm:rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
                      />
                      {query && (
                        <button
                          onClick={() => setQuery("")}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        >
                          <svg
                            className="h-4 h-4 sm:h-5 sm:w-5 text-gray-400 hover:text-gray-600"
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
                      )}
                    </div>

                    <button
                      onClick={handleRefresh}
                      disabled={loading}
                      className="px-4 sm:px-6 py-2 sm:py-3 bg-white border border-gray-200 rounded-lg sm:rounded-xl text-sm font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
                          <span className="hidden sm:inline">
                            Refreshing...
                          </span>
                        </div>
                      ) : (
                        "Refresh"
                      )}
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                    <button
                      onClick={handleCopyEmails}
                      className="px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-lg sm:rounded-xl text-sm font-medium hover:from-orange-700 hover:to-orange-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                          />
                        </svg>
                        <span className="hidden sm:inline">Copy Emails</span>
                        <span className="sm:hidden">Copy</span>
                      </div>
                    </button>

                    <button
                      onClick={handleDownloadCSV}
                      disabled={downloading}
                      className="px-4 sm:px-6 py-2 sm:py-3 bg-white border border-gray-200 rounded-lg sm:rounded-xl text-sm font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="flex items-center justify-center gap-2">
                        {downloading ? (
                          <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
                        ) : (
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                        )}
                        <span className="hidden sm:inline">
                          {downloading ? "Downloading..." : "Download CSV"}
                        </span>
                        <span className="sm:hidden">
                          {downloading ? "Loading..." : "CSV"}
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Content */}
                {loading ? (
                  <div className="text-center py-16">
                    <div className="inline-flex items-center gap-3 text-gray-500">
                      <div className="w-6 h-6 border-2 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div>
                      <span className="text-lg">Loading subscribers...</span>
                    </div>
                  </div>
                ) : error ? (
                  <div className="text-center py-16">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg
                        className="w-8 h-8 text-red-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Error Loading Subscribers
                    </h3>
                    <p className="text-red-600 mb-4">{error}</p>
                    <button
                      onClick={handleRefresh}
                      className="px-4 py-2 bg-orange-600 text-white rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                ) : subscribers.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Mail className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No subscribers yet
                    </h3>
                    <p className="text-gray-500">
                      When people subscribe, they'll appear here.
                    </p>
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg
                        className="w-8 h-8 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No matching subscribers
                    </h3>
                    <p className="text-gray-500">
                      Try adjusting your search query.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Mobile cards */}
                    <div className="block lg:hidden space-y-3 sm:space-y-4">
                      {paginated.map((s, i) => {
                        const index = startIndex + i;
                        return (
                          <div
                            key={s.id}
                            className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm"
                            style={{
                              animation: `fadeInUp 0.3s ease-out ${
                                index * 0.05
                              }s both`,
                            }}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-3 min-w-0">
                                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center mr-2">
                                  <Mail className="w-5 h-5 text-white" />
                                </div>
                                <div className="min-w-0">
                                  <div className="text-sm font-medium text-gray-900 truncate">
                                    {s.email}
                                  </div>
                                  <div className="text-xs text-gray-500 mt-1 truncate">
                                    {s.createdAt
                                      ? new Date(
                                          s.createdAt
                                        ).toLocaleDateString("en-US", {
                                          year: "numeric",
                                          month: "short",
                                          day: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })
                                      : "—"}
                                  </div>
                                </div>
                              </div>
                              <div className="ml-3 text-right">
                                {s.scheduled ? (
                                  <div className="inline-flex items-center gap-2">
                                    <span className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 shadow-sm">
                                      <div className="w-2 h-2 bg-green-400 rounded-full mr-1.5"></div>
                                      Scheduled
                                    </span>
                                  </div>
                                ) : (
                                  <span className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-700 shadow-sm">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full mr-1.5"></div>
                                    Not scheduled
                                  </span>
                                )}
                                {s.lastScheduledAt && (
                                  <div className="text-xs text-gray-500 mt-1">
                                    Last:{" "}
                                    {new Date(
                                      s.lastScheduledAt
                                    ).toLocaleDateString()}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop table */}
                    <div className="hidden lg:block overflow-hidden rounded-xl border border-gray-200">
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                Email
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-48">
                                Date Subscribed
                              </th>
                              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-56">
                                Status
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {paginated.map((s, i) => {
                              const index = startIndex + i;
                              return (
                                <tr
                                  key={s.id}
                                  className="bg-white hover:bg-gray-50 transition-colors duration-150"
                                  style={{
                                    animation: `fadeInUp 0.3s ease-out ${
                                      index * 0.05
                                    }s both`,
                                  }}
                                >
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                      <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center mr-4 shadow-sm">
                                        <Mail className="w-5 h-5 text-white" />
                                      </div>
                                      <div>
                                        <div className="text-sm font-medium text-gray-900">
                                          {s.email}
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {s.createdAt
                                      ? new Date(
                                          s.createdAt
                                        ).toLocaleDateString("en-US", {
                                          year: "numeric",
                                          month: "short",
                                          day: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })
                                      : "—"}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    {s.scheduled ? (
                                      <div className="flex items-center gap-3">
                                        <span className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 shadow-sm">
                                          <div className="w-2 h-2 bg-green-400 rounded-full mr-1.5"></div>
                                          Scheduled
                                        </span>
                                        {s.lastScheduledAt && (
                                          <div className="text-xs text-gray-500">
                                            Last:{" "}
                                            {new Date(
                                              s.lastScheduledAt
                                            ).toLocaleDateString()}
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-700 shadow-sm">
                                        <div className="w-2 h-2 bg-gray-400 rounded-full mr-1.5"></div>
                                        Not scheduled
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    {/* Pagination Controls */}
                    <div className="px-6 py-4 bg-white border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="text-sm text-gray-600">
                        Showing{" "}
                        <span className="font-medium">
                          {Math.min(totalFiltered, startIndex + 1)}
                        </span>{" "}
                        to{" "}
                        <span className="font-medium">
                          {Math.min(
                            totalFiltered,
                            startIndex + paginated.length
                          )}
                        </span>{" "}
                        of <span className="font-medium">{totalFiltered}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="hidden sm:flex items-center gap-2">
                          <label className="text-sm text-gray-600">Rows:</label>
                          <select
                            value={pageSize}
                            onChange={(e) => {
                              setPageSize(Number(e.target.value));
                              setCurrentPage(1);
                            }}
                            className="border border-gray-200 rounded-md px-2 py-1 text-sm"
                          >
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                            <option value={100}>100</option>
                          </select>
                        </div>

                        <nav className="inline-flex items-center space-x-1">
                          <button
                            onClick={() =>
                              setCurrentPage((p) => Math.max(1, p - 1))
                            }
                            disabled={currentPage === 1}
                            className="px-3 py-1 rounded-md border border-gray-200 bg-white text-sm disabled:opacity-50"
                          >
                            Prev
                          </button>

                          {/* simple page window */}
                          {(() => {
                            const pages = [];
                            const start = Math.max(1, currentPage - 4);
                            const end = Math.min(totalPages, start + 8);
                            for (let p = start; p <= end; p++) pages.push(p);
                            return pages.map((p) => (
                              <button
                                key={p}
                                onClick={() => setCurrentPage(p)}
                                className={`px-3 py-1 rounded-md border ${
                                  p === currentPage
                                    ? "border-orange-500 bg-orange-50 text-orange-700"
                                    : "border-gray-200 bg-white text-sm"
                                }`}
                              >
                                {p}
                              </button>
                            ));
                          })()}

                          <button
                            onClick={() =>
                              setCurrentPage((p) => Math.min(totalPages, p + 1))
                            }
                            disabled={currentPage === totalPages}
                            className="px-3 py-1 rounded-md border border-gray-200 bg-white text-sm disabled:opacity-50"
                          >
                            Next
                          </button>
                        </nav>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default Subscribers;
