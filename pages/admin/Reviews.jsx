import React, { useEffect, useState } from "react";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import { ReviewService } from "../../src/services/apiService.js";
import { Search, Star, Trash2 } from "lucide-react";

export default function Reviews() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  const fetchReviews = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await ReviewService.getAllReviews(100);
      // API may return { reviews: [...] } or an array
      const list = res?.reviews || res || [];
      // normalize ids if necessary
      const normalized = (list || []).map((r, idx) => ({
        id: r.id || r._id || r.reviewId || `r_${idx}`,
        userId: r.userId || r.uid || r.user || "",
        userName: r.userName || r.name || r.userName || "",
        rating: r.rating || 0,
        comment: r.comment || "",
        isApproved: !!r.isApproved,
        createdAt: r.createdAt || r.created_at || r.timestamp || null,
      }));
      setReviews(normalized);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleApprove = async (id, current) => {
    try {
      await ReviewService.approveReview(id, !current);
      setReviews((s) =>
        s.map((r) => (r.id === id ? { ...r, isApproved: !current } : r))
      );
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to update");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this review?")) return;
    try {
      await ReviewService.deleteReview(id);
      setReviews((s) => s.filter((r) => r.id !== id));
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to delete");
    }
  };

  const formatDate = (value) => {
    if (!value) return "-";
    try {
      if (typeof value === "object") {
        if (value.seconds)
          return new Date(value.seconds * 1000).toLocaleString();
        if (value._seconds)
          return new Date(value._seconds * 1000).toLocaleString();
        if (typeof value.toDate === "function")
          return value.toDate().toLocaleString();
      }
      return new Date(value).toLocaleString();
    } catch (e) {
      return String(value);
    }
  };

  const filtered = reviews.filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      String(r.userName || r.userId || "")
        .toLowerCase()
        .includes(q) ||
      String(r.comment || "")
        .toLowerCase()
        .includes(q) ||
      String(r.rating || "")
        .toLowerCase()
        .includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex w-full">
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeItem="Reviews"
      />

      <div className="flex-1 lg:ml-64 min-w-0">
        <AdminHeader
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="Reviews"
        />

        <div className="pt-20 sm:pt-24 p-3 sm:p-4 lg:p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900">
                Reviews Management
              </h2>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
                <div className="relative">
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by user, comment, or rating"
                    className="pl-10 pr-4 py-2 rounded-lg border w-full sm:w-72 lg:w-80 bg-white shadow-sm text-sm"
                  />
                  <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
                </div>
                <button
                  onClick={fetchReviews}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg shadow whitespace-nowrap text-sm font-medium transition-colors"
                >
                  Refresh
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {error}
              </div>
            )}

            {/* Mobile Card View */}
            <div className="block lg:hidden space-y-3 sm:space-y-4">
              {loading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-orange-200 border-t-orange-500 mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading reviews...</p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-sm">No reviews found.</p>
                </div>
              ) : (
                filtered.map((r) => (
                  <div
                    key={r.id}
                    className="bg-white border border-gray-200 rounded-lg shadow-sm p-3 sm:p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 text-sm sm:text-base truncate">
                          {r.userName || "Anonymous"}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Star className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                          <span className="text-sm text-gray-700">
                            {r.rating}/5
                          </span>
                        </div>
                      </div>
                      <div className="flex-shrink-0 ml-2">
                        {r.isApproved ? (
                          <span className="px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium">
                            Approved
                          </span>
                        ) : (
                          <span className="px-2 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-medium">
                            Pending
                          </span>
                        )}
                      </div>
                    </div>

                    {r.comment && (
                      <div className="mb-3 p-2 bg-gray-50 rounded-md">
                        <p className="text-sm text-gray-600 break-words leading-relaxed">
                          {r.comment}
                        </p>
                      </div>
                    )}

                    <div className="text-xs text-gray-500 mb-3 flex items-center">
                      <span>Created: {formatDate(r.createdAt)}</span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        onClick={() => handleApprove(r.id, r.isApproved)}
                        className={`flex-1 px-3 py-2 rounded-md text-white text-sm font-medium transition-colors ${
                          r.isApproved
                            ? "bg-yellow-600 hover:bg-yellow-700"
                            : "bg-green-600 hover:bg-green-700"
                        }`}
                      >
                        {r.isApproved ? "Unapprove" : "Approve"}
                      </button>
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="flex-1 sm:flex-none px-3 py-2 rounded-md bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-2 text-sm font-medium transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Desktop Table View */}
            <div className="hidden lg:block bg-white border border-gray-200 rounded-lg shadow-sm overflow-x-auto">
              <table className="min-w-full divide-y">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Rating
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Comment
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-4 border-orange-200 border-t-orange-500 mx-auto mb-4"></div>
                        Loading reviews...
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-8 text-center text-gray-500"
                      >
                        No reviews found.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((r) => (
                      <tr key={r.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {r.userName || "Anonymous"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Star className="w-4 h-4 text-yellow-400" />
                            <div>{r.rating}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 max-w-xl break-words">
                          {r.comment || "—"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(r.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {r.isApproved ? (
                            <span className="px-2 py-1 rounded bg-emerald-50 text-emerald-700">
                              Approved
                            </span>
                          ) : (
                            <span className="px-2 py-1 rounded bg-amber-50 text-amber-700">
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleApprove(r.id, r.isApproved)}
                            className={`px-3 py-1 rounded text-white ${
                              r.isApproved ? "bg-yellow-600" : "bg-green-600"
                            }`}
                          >
                            {r.isApproved ? "Unapprove" : "Approve"}
                          </button>
                          <button
                            onClick={() => handleDelete(r.id)}
                            className="px-3 py-1 rounded bg-red-600 text-white flex items-center gap-2"
                          >
                            <Trash2 className="w-4 h-4" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
