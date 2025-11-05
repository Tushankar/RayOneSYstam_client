import React, { useEffect, useState, useRef } from "react";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import { Eye, Mail, Phone, Calendar, RefreshCw } from "lucide-react";
import AutomationService from "../../src/services/automationService";

export default function NotBookedAutomation() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  // includeSent removed
  const [sendingStatus, setSendingStatus] = useState({}); // { [id]: 'sending'|'sent'|'failed' }
  const triggeredIdsRef = useRef(new Set()); // remember which ids we've already triggered in this session
  const autoTriggerRunningRef = useRef(false);
  // selection removed
  const [selectedLead, setSelectedLead] = useState(null); // for details modal

  async function load() {
    setLoading(true);
    try {
      const res = await AutomationService.listNotBooked();
      // ApiService returns parsed JSON. Some callers expect { data: ... }.
      const payload = res && res.data ? res.data : res;
      const list = Array.isArray(payload) ? payload : payload?.items || [];
      setItems(list || []);

      // Initialize triggeredIdsRef and sendingStatus for items already marked automationSent
      const sentIds = (list || [])
        .filter((i) => i.automationSent)
        .map((i) => i.id);
      if (sentIds.length) {
        sentIds.forEach((id) => triggeredIdsRef.current.add(id));
        setSendingStatus((s) => {
          const next = { ...s };
          sentIds.forEach((id) => (next[id] = "sent"));
          return next;
        });
      }

      // Auto-trigger unbooked items automatically (fire-and-forget, track status)
      // We'll trigger sequentially to avoid overwhelming the API.
      (async function autoTrigger(listToTrigger) {
        if (!Array.isArray(listToTrigger)) return;
        // prevent concurrent autoTrigger runs (React StrictMode or multiple calls)
        if (autoTriggerRunningRef.current) return;
        autoTriggerRunningRef.current = true;
        try {
          for (const it of listToTrigger) {
            if (!it || !it.id) continue;
            // Skip if we've already triggered this id in this session
            if (triggeredIdsRef.current.has(it.id)) continue;

            // Optimistically mark as triggered to avoid race between concurrent loops
            triggeredIdsRef.current.add(it.id);
            // mark sending
            setSendingStatus((s) => ({ ...s, [it.id]: "sending" }));
            try {
              // No bookingLink for automatic triggers; backend should apply default
              await AutomationService.triggerAutomation({ id: it.id });
              setSendingStatus((s) => ({ ...s, [it.id]: "sent" }));
              // also update items array so future loads show this as sent
              setItems((prev) =>
                prev.map((p) =>
                  p.id === it.id ? { ...p, _autoSent: true } : p
                )
              );
            } catch (err) {
              console.error("Auto-trigger failed for", it.id, err);
              setSendingStatus((s) => ({ ...s, [it.id]: "failed" }));
              // remove from triggered set so it can be retried later
              triggeredIdsRef.current.delete(it.id);
            }

            // small delay to be polite to API
            await new Promise((r) => setTimeout(r, 250));
          }
        } finally {
          autoTriggerRunningRef.current = false;
        }
      })(list || []);
    } catch (err) {
      console.error(err);
      alert("Failed to load not-booked leads");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function trigger(id) {
    const bookingLink = prompt(
      "Booking link to include (leave blank to use default)"
    );
    // If already sent (tracked in ref or status), allow re-trigger only if user confirms
    if (sendingStatus[id] === "sent" || triggeredIdsRef.current.has(id)) {
      const ok = window.confirm(
        "This item was already marked as sent. Do you want to trigger again?"
      );
      if (!ok) return;
    }
    setSendingStatus((s) => ({ ...s, [id]: "sending" }));
    try {
      await AutomationService.triggerAutomation({ id, bookingLink });
      // record that this id was triggered so auto-run won't re-trigger it
      triggeredIdsRef.current.add(id);
      setSendingStatus((s) => ({ ...s, [id]: "sent" }));
      // update items to reflect sent state
      setItems((prev) =>
        prev.map((p) => (p.id === id ? { ...p, _autoSent: true } : p))
      );
      alert("Automation triggered");
    } catch (err) {
      console.error(err);
      setSendingStatus((s) => ({ ...s, [id]: "failed" }));
      alert("Failed to trigger automation");
    }
  }

  function openDetailsModal(lead) {
    setSelectedLead(lead);
  }

  function closeDetailsModal() {
    setSelectedLead(null);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex w-full">
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeItem="Automation"
      />

      <div className="flex-1 lg:ml-64 min-w-0">
        <AdminHeader
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="Not-Booked Automation"
        />

        <div className="pt-20 sm:pt-24 p-3 sm:p-4 lg:p-6">
          <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center">
                <div className="bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl sm:rounded-2xl w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mr-3 sm:mr-4 shadow-md">
                  <RefreshCw className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">
                    Not-Booked Automation
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500">
                    Manage automated follow-ups for unbooked leads
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
                <div className="text-xs sm:text-sm text-gray-500 bg-white/80 px-3 py-2 rounded-lg sm:rounded-xl shadow-sm text-center sm:text-left">
                  {items.length} lead{items.length !== 1 ? "s" : ""} found
                </div>
                <button
                  onClick={load}
                  disabled={loading}
                  className="inline-flex items-center justify-center px-3 sm:px-4 py-2 sm:py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-lg sm:rounded-xl shadow-md hover:shadow-lg transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  <RefreshCw
                    className={`w-4 h-4 sm:w-5 sm:h-5 mr-2 ${
                      loading ? "animate-spin" : ""
                    }`}
                  />
                  {loading ? "Refreshing..." : "Refresh"}
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-gray-200 overflow-hidden backdrop-blur-sm bg-white/90">
              <div className="px-3 sm:px-4 lg:px-6 py-3 sm:py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                <h3 className="text-base sm:text-lg font-semibold text-gray-800">
                  Automation Queue
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  Leads awaiting automated follow-up
                </p>
              </div>

              {/* Mobile Cards View */}
              <div className="block lg:hidden">
                {items.length === 0 ? (
                  <div className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                        <RefreshCw className="w-8 h-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-800 mb-2">
                        No Leads Found
                      </h3>
                      <p className="text-gray-500 text-sm">
                        All leads have been processed or there are no unbooked
                        leads at this time.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 sm:p-4 space-y-3 sm:space-y-4">
                    {items.map((it, index) => (
                      <div
                        key={it.id}
                        className="bg-gray-50 rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
                      >
                        {/* Header with name and status */}
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center flex-1 min-w-0">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                              <span className="text-sm font-semibold text-blue-700">
                                {(it.name || it.email || "N")
                                  .charAt(0)
                                  .toUpperCase()}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="text-sm font-medium text-gray-900 truncate">
                                {it.name || "No Name"}
                              </h4>
                              <p className="text-xs text-gray-600 truncate">
                                {it.email}
                              </p>
                            </div>
                          </div>
                          <div className="flex-shrink-0 ml-2">
                            {sendingStatus[it.id] === "sending" && (
                              <div className="flex items-center">
                                <div className="animate-spin rounded-full h-3 w-3 border-2 border-orange-200 border-t-orange-500 mr-1"></div>
                                <span className="text-xs text-orange-600 font-medium">
                                  Sending
                                </span>
                              </div>
                            )}
                            {sendingStatus[it.id] === "sent" && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></div>
                                Sent
                              </span>
                            )}
                            {sendingStatus[it.id] === "failed" && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-1"></div>
                                Failed
                              </span>
                            )}
                            {!sendingStatus[it.id] && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-1"></div>
                                Pending
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Details */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-600 mb-3">
                          {it.phone && (
                            <div>
                              <span className="font-medium">Phone:</span>{" "}
                              {it.phone}
                            </div>
                          )}
                          <div>
                            <span className="font-medium">Created:</span>{" "}
                            {new Date(it.createdAt).toLocaleDateString()}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-200">
                          <div className="flex items-center gap-2">
                            <button
                              title="View Details"
                              className="p-2 bg-white hover:bg-gray-100 rounded-lg transition-colors duration-200 border border-gray-200"
                              onClick={() => openDetailsModal(it)}
                            >
                              <Eye className="w-4 h-4 text-gray-600" />
                            </button>
                            <a
                              href={`mailto:${it.email}`}
                              className="p-2 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors duration-200 border border-blue-200"
                              title="Send Email"
                            >
                              <Mail className="w-4 h-4 text-blue-600" />
                            </a>
                            {it.phone && (
                              <a
                                href={`tel:${it.phone}`}
                                className="p-2 bg-green-50 hover:bg-green-100 rounded-lg transition-colors duration-200 border border-green-200"
                                title="Call"
                              >
                                <Phone className="w-4 h-4 text-green-600" />
                              </a>
                            )}
                          </div>
                          <button
                            onClick={() => trigger(it.id)}
                            disabled={sendingStatus[it.id] === "sending"}
                            className="px-3 py-1.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed text-xs"
                          >
                            {sendingStatus[it.id] === "sending" ? (
                              <div className="flex items-center">
                                <div className="animate-spin rounded-full h-3 w-3 border border-white border-t-transparent mr-1"></div>
                                Sending
                              </div>
                            ) : (
                              "Trigger"
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Desktop Table View */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Phone
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Created
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center">
                          <div className="flex flex-col items-center">
                            <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                              <RefreshCw className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-800 mb-2">
                              No Leads Found
                            </h3>
                            <p className="text-gray-500 text-sm">
                              All leads have been processed or there are no
                              unbooked leads at this time.
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      items.map((it, index) => (
                        <tr
                          key={it.id}
                          className="hover:bg-gray-50/50 transition-colors duration-200"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center mr-3">
                                <span className="text-sm font-semibold text-blue-700">
                                  {(it.name || it.email || "N")
                                    .charAt(0)
                                    .toUpperCase()}
                                </span>
                              </div>
                              <span className="text-sm font-medium text-gray-900">
                                {it.name || "-"}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-gray-700">
                              {it.email}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-gray-700">
                              {it.phone || "-"}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            {sendingStatus[it.id] === "sending" && (
                              <div className="flex items-center">
                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-orange-200 border-t-orange-500 mr-2"></div>
                                <span className="text-sm text-orange-600 font-medium">
                                  Sending...
                                </span>
                              </div>
                            )}
                            {sendingStatus[it.id] === "sent" && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5"></div>
                                Sent
                              </span>
                            )}
                            {sendingStatus[it.id] === "failed" && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-1.5"></div>
                                Failed
                              </span>
                            )}
                            {!sendingStatus[it.id] && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-1.5"></div>
                                Pending
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-gray-700">
                              {new Date(it.createdAt).toLocaleString()}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                title="View Details"
                                className="p-2 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200 group"
                                onClick={() => openDetailsModal(it)}
                              >
                                <Eye className="w-4 h-4 text-gray-600 group-hover:text-gray-800" />
                              </button>
                              <a
                                href={`mailto:${it.email}`}
                                className="p-2 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors duration-200 group"
                                title="Send Email"
                              >
                                <Mail className="w-4 h-4 text-blue-600 group-hover:text-blue-800" />
                              </a>
                              {it.phone && (
                                <a
                                  href={`tel:${it.phone}`}
                                  className="p-2 bg-green-50 hover:bg-green-100 rounded-lg transition-colors duration-200 group"
                                  title="Call"
                                >
                                  <Phone className="w-4 h-4 text-green-600 group-hover:text-green-800" />
                                </a>
                              )}
                              <button
                                onClick={() => trigger(it.id)}
                                disabled={sendingStatus[it.id] === "sending"}
                                className="px-3 py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                              >
                                {sendingStatus[it.id] === "sending" ? (
                                  <div className="flex items-center">
                                    <div className="animate-spin rounded-full h-3 w-3 border border-white border-t-transparent mr-1"></div>
                                    Sending
                                  </div>
                                ) : (
                                  "Trigger"
                                )}
                              </button>
                            </div>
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

      {/* Details Modal */}
      {selectedLead && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-3">
                  <span className="text-white font-bold text-lg">
                    {(selectedLead.name || selectedLead.email || "N")
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    Lead Details
                  </h3>
                  <p className="text-blue-100 text-sm">ID: {selectedLead.id}</p>
                </div>
              </div>
              <button
                onClick={closeDetailsModal}
                className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors duration-200"
              >
                <svg
                  className="w-5 h-5"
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
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Information */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                      Basic Information
                    </h4>
                    <div className="space-y-3">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                          <svg
                            className="w-4 h-4 text-blue-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Name</p>
                          <p className="text-sm font-medium text-gray-900">
                            {selectedLead.name || "Not provided"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                          <svg
                            className="w-4 h-4 text-green-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Email</p>
                          <p className="text-sm font-medium text-gray-900 break-all">
                            {selectedLead.email}
                          </p>
                        </div>
                      </div>

                      {selectedLead.phone && (
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                            <svg
                              className="w-4 h-4 text-purple-600"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                              />
                            </svg>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Phone</p>
                            <p className="text-sm font-medium text-gray-900">
                              {selectedLead.phone}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Status & Timeline */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                      Status & Timeline
                    </h4>
                    <div className="space-y-3">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
                          <svg
                            className="w-4 h-4 text-orange-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Created</p>
                          <p className="text-sm font-medium text-gray-900">
                            {new Date(selectedLead.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                            selectedLead.automationSent
                              ? "bg-green-100"
                              : "bg-gray-100"
                          }`}
                        >
                          <svg
                            className={`w-4 h-4 ${
                              selectedLead.automationSent
                                ? "text-green-600"
                                : "text-gray-600"
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 10V3L4 14h7v7l9-11h-7z"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">
                            Automation Status
                          </p>
                          <p
                            className={`text-sm font-medium ${
                              selectedLead.automationSent
                                ? "text-green-600"
                                : "text-gray-600"
                            }`}
                          >
                            {selectedLead.automationSent ? "Sent" : "Pending"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                            selectedLead.appointmentBooked
                              ? "bg-green-100"
                              : "bg-red-100"
                          }`}
                        >
                          <svg
                            className={`w-4 h-4 ${
                              selectedLead.appointmentBooked
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">
                            Appointment Status
                          </p>
                          <p
                            className={`text-sm font-medium ${
                              selectedLead.appointmentBooked
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                          >
                            {selectedLead.appointmentBooked
                              ? "Booked"
                              : "Not Booked"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3">
              <button
                onClick={closeDetailsModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                Close
              </button>
              <button
                onClick={() => trigger(selectedLead.id)}
                disabled={sendingStatus[selectedLead.id] === "sending"}
                className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sendingStatus[selectedLead.id] === "sending"
                  ? "Sending..."
                  : "Trigger Automation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
