import React, { useEffect, useState } from "react";
import {
  Search,
  Eye,
  CheckCircle,
  X,
  Download,
  FileText,
  User,
  Building,
} from "lucide-react";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import { kycService } from "../../src/services/kycService";

const KYCManagement = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Live KYC submissions from backend
  const [kycSubmissions, setKycSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Helper: normalize date/time fields (Firestore timestamp objects, ISO strings)
  // Returns a readable date+time string or empty string when not available.
  const formatDate = (d) => {
    if (d === null || d === undefined || d === "") return "";
    try {
      let dt = null;
      // Firestore Timestamp has toDate()
      if (typeof d === "object") {
        if (typeof d.toDate === "function") {
          dt = d.toDate();
        } else if ("seconds" in d && typeof d.seconds === "number") {
          dt = new Date(d.seconds * 1000);
        } else if ("_seconds" in d && typeof d._seconds === "number") {
          dt = new Date(d._seconds * 1000);
        } else if (typeof d === "string") {
          dt = new Date(d);
        } else {
          // Unknown object shape — stringify to avoid [object Object]
          return JSON.stringify(d);
        }
      } else {
        dt = new Date(d);
      }

      if (dt && !isNaN(dt.getTime())) {
        return dt.toLocaleString();
      }
    } catch (e) {
      // fallthrough
    }
    // last resort
    return String(d);
  };

  // Helper: choose best display name for a submission
  const getDisplayName = (submission) => {
    const idRes = submission?.providerData?.idResult;
    const extra = idRes?.extra_fields;
    if (extra && (extra.first_name || extra.last_name)) {
      return `${extra.first_name || ""}${
        extra.last_name ? " " + extra.last_name : ""
      }`.trim();
    }
    if (idRes?.full_name) return idRes.full_name;
    if (submission.full_name) return submission.full_name;
    if (submission.userName) return submission.userName;
    if (submission.name) return submission.name;
    return `User ${submission.userId || submission.id || ""}`;
  };

  // Helper: choose business name
  const getBusinessName = (submission) => {
    return (
      submission.businessName ||
      submission.business ||
      submission.businessInfo?.businessName ||
      submission.providerData?.businessName ||
      ""
    );
  };

  // Helper: return a numeric timestamp (ms) for sorting submissions by newest
  const getSubmissionTime = (submission) => {
    const candidates = [
      submission.submittedAt,
      submission.created_at,
      submission.submittedDate,
      submission.updatedAt,
      submission.updated_at,
      submission.approvedAt,
      submission.approved_at,
    ];
    for (const c of candidates) {
      if (c === undefined || c === null || c === "") continue;
      try {
        if (typeof c === "object") {
          if (typeof c.toDate === "function") return c.toDate().getTime();
          if ("seconds" in c && typeof c.seconds === "number")
            return c.seconds * 1000;
          if ("_seconds" in c && typeof c._seconds === "number")
            return c._seconds * 1000;
        }
        const t = Date.parse(c);
        if (!isNaN(t)) return t;
      } catch (e) {
        // ignore
      }
    }
    return 0;
  };

  // Helper: extract documents from different backend shapes
  const getDocumentsFromSubmission = (submission) => {
    // Common shapes: documents, documentsUploaded, uploadedFiles
    if (submission.documents && Array.isArray(submission.documents))
      return submission.documents;
    if (
      submission.documentsUploaded &&
      typeof submission.documentsUploaded === "object"
    ) {
      // documentsUploaded may be an object with keys for types
      return Object.keys(submission.documentsUploaded).map((k) => {
        const item = submission.documentsUploaded[k] || {};
        return {
          type: item.type || k,
          fileName:
            item.filename ||
            item.fileName ||
            item.originalname ||
            item.name ||
            "",
          status:
            item.status ||
            item.verificationStatus ||
            submission.status ||
            "unknown",
          url: item.url || item.path || item.storageUrl || null,
        };
      });
    }
    if (submission.uploadedFiles && Array.isArray(submission.uploadedFiles))
      return submission.uploadedFiles;
    // Fallback: empty array
    return [];
  };

  useEffect(() => {
    let mounted = true;
    const fetchKYC = async () => {
      setLoading(true);
      setError(null);
      try {
        // Use statusFilter to fetch filtered results from backend when possible
        const statusParam = statusFilter === "all" ? null : statusFilter;
        const resp = await kycService.getAllKYCSubmissions(statusParam, 100);
        // service returns { success, data } or raw data depending on implementation
        const submissions =
          resp?.data ?? resp?.data ?? resp?.submissions ?? resp?.data ?? resp;
        if (mounted)
          setKycSubmissions(
            Array.isArray(submissions)
              ? submissions
              : (submissions && submissions.data) || []
          );
      } catch (err) {
        console.error("Error fetching KYC submissions:", err);
        if (mounted) setError("Failed to load KYC submissions");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchKYC();
    return () => {
      mounted = false;
    };
  }, [statusFilter]);

  const getStatusColor = (status) => {
    switch (status) {
      case "verified":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "reviewing":
        return "bg-blue-100 text-blue-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredSubmissions = kycSubmissions.filter((submission) => {
    const name =
      submission.userName || submission.fullName || submission.name || "";
    const email = submission.email || submission.userEmail || "";
    const business = submission.businessName || submission.business || "";
    const matchesSearch = (name + " " + email + " " + business)
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      (submission.status && submission.status === statusFilter);
    // Exclude known seed/mock user
    const isMockUser =
      submission.userId === "sample_user_001" ||
      submission.userId === "sample_user_001";
    return matchesSearch && matchesStatus && !isMockUser;
  });

  return (
    <div className="min-h-screen bg-gray-50 flex w-full">
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeItem="KYC Documents"
      />

      <div className="flex-1 lg:ml-64 min-w-0">
        <AdminHeader
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="KYC Management"
        />

        <div className="pt-20 sm:pt-24 px-4 sm:px-6 lg:px-8 py-6">
          {/* Search and Filter */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search KYC submissions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="reviewing">Reviewing</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* KYC Submissions */}
          <div className="space-y-6">
            {loading && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
                Loading KYC submissions...
              </div>
            )}
            {error && (
              <div className="bg-red-50 rounded-xl shadow-sm border border-red-200 p-6 text-center text-red-700">
                {error}
              </div>
            )}
            {!loading && filteredSubmissions.length === 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center text-gray-500">
                No KYC submissions found.
              </div>
            )}

            {[...filteredSubmissions]
              .sort((a, b) => getSubmissionTime(b) - getSubmissionTime(a))
              .map((submission) => (
                <div
                  key={submission.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
                >
                  <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-4">
                          <User className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-800">
                            {getDisplayName(submission)}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {submission.email || submission.userEmail || ""}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                            submission.status
                          )}`}
                        >
                          {(submission.status || "").charAt(0).toUpperCase() +
                            (submission.status || "").slice(1)}
                        </span>
                        <div className="text-sm text-gray-600">
                          {submission.status === "verified"
                            ? "Auto-verified by API"
                            : "Processing via API"}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Business Info */}
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                          <Building className="w-4 h-4 mr-2" />
                          Information
                        </h4>
                        <div className="space-y-2 text-sm">
                          <p>
                            <span className="font-medium">Submitted:</span>{" "}
                            {formatDate(
                              submission.submittedAt ||
                                submission.created_at ||
                                submission.submittedDate
                            )}
                          </p>
                          {(submission.updatedAt ||
                            submission.updated_at ||
                            submission.reviewedDate) && (
                            <p>
                              <span className="font-medium">Reviewed:</span>{" "}
                              {formatDate(
                                submission.updatedAt ||
                                  submission.updated_at ||
                                  submission.reviewedDate
                              )}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Documents */}
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                          <FileText className="w-4 h-4 mr-2" />
                          Documents
                        </h4>
                        <div className="space-y-2">
                          {getDocumentsFromSubmission(submission).map(
                            (doc, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                              >
                                <div className="flex items-center">
                                  <FileText className="w-4 h-4 text-gray-400 mr-2" />
                                  <div>
                                    <p className="text-sm font-medium text-gray-700">
                                      {doc.type ||
                                        doc.label ||
                                        `Document ${index + 1}`}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      {doc.fileName || doc.filename || ""}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <span
                                    className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                      doc.status
                                    )}`}
                                  >
                                    {doc.status ||
                                      submission.status ||
                                      "unknown"}
                                  </span>
                                  {doc.url ? (
                                    <a
                                      href={doc.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-blue-600 hover:text-blue-800 p-1"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </a>
                                  ) : (
                                    <button className="text-blue-600 hover:text-blue-800 p-1">
                                      <Eye className="w-4 h-4" />
                                    </button>
                                  )}
                                  <button className="text-gray-600 hover:text-gray-800 p-1">
                                    <Download className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Verification / Provider Details (full width) */}
                    <div className="mt-4 border-t pt-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                        <User className="w-4 h-4 mr-2" />
                        Verification Details
                      </h4>

                      {submission.provider && (
                        <div className="text-sm text-gray-600 mb-3">
                          Provider:{" "}
                          <span className="font-medium text-gray-800">
                            {submission.provider}
                          </span>
                        </div>
                      )}

                      {submission.providerData && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                          <div className="bg-gray-50 p-3 rounded-md">
                            <p className="text-xs text-gray-500 mt-2">
                              Document number
                            </p>
                            <p className="text-sm text-gray-800">
                              {submission.providerData?.idResult
                                ?.id_verification?.document_number ||
                                submission.providerData?.idResult
                                  ?.document_number ||
                                ""}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">DOB</p>
                            <p className="text-sm text-gray-800">
                              {submission.providerData?.idResult
                                ?.id_verification?.date_of_birth ||
                                submission.providerData?.idResult
                                  ?.date_of_birth ||
                                ""}
                            </p>
                          </div>

                          <div className="bg-gray-50 p-3 rounded-md">
                            <p className="text-xs text-gray-500">
                              ID verification status
                            </p>
                            <p className="font-medium text-gray-800">
                              {(
                                submission.providerData?.idResult
                                  ?.id_verification?.status ||
                                submission.providerData?.idResult?.status ||
                                ""
                              ).toString()}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                              Face match status
                            </p>
                            <p className="text-sm text-gray-800">
                              {submission.providerData?.faceResult?.face_match
                                ?.status ||
                                submission.providerData?.faceResult?.status ||
                                ""}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                              Face match score
                            </p>
                            <p className="text-sm text-gray-800">
                              {submission.providerData?.faceResult?.face_match
                                ?.score ||
                                submission.providerData?.faceResult?.score ||
                                ""}
                            </p>
                          </div>

                          <div className="bg-gray-50 p-3 rounded-md">
                            <p className="text-xs text-gray-500">Submitted</p>
                            <p className="text-sm text-gray-800">
                              {formatDate(
                                submission.submittedAt ||
                                  submission.created_at ||
                                  submission.submittedDate
                              )}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                              Updated
                            </p>
                            <p className="text-sm text-gray-800">
                              {formatDate(
                                submission.updatedAt ||
                                  submission.updated_at ||
                                  submission.updatedDate ||
                                  submission.reviewedDate
                              )}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                              Approved at
                            </p>
                            <p className="text-sm text-gray-800">
                              {formatDate(
                                submission.approvedAt || submission.approved_at
                              )}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Provider images */}
                      {submission.providerData && (
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          {submission.providerData?.idResult?.front_image && (
                            <a
                              href={
                                submission.providerData.idResult.front_image
                              }
                              target="_blank"
                              rel="noreferrer"
                              className="block bg-white border rounded-md overflow-hidden"
                            >
                              <img
                                src={
                                  submission.providerData.idResult.front_image
                                }
                                alt="front"
                                className="w-full h-36 object-cover"
                              />
                              <div className="p-2 text-xs text-gray-600">
                                ID front image
                              </div>
                            </a>
                          )}
                          {submission.providerData?.idResult
                            ?.portrait_image && (
                            <a
                              href={
                                submission.providerData.idResult.portrait_image
                              }
                              target="_blank"
                              rel="noreferrer"
                              className="block bg-white border rounded-md overflow-hidden"
                            >
                              <img
                                src={
                                  submission.providerData.idResult
                                    .portrait_image
                                }
                                alt="portrait"
                                className="w-full h-36 object-cover"
                              />
                              <div className="p-2 text-xs text-gray-600">
                                Portrait
                              </div>
                            </a>
                          )}
                          {submission.providerData?.faceResult?.user_image && (
                            <a
                              href={
                                submission.providerData.faceResult.user_image
                              }
                              target="_blank"
                              rel="noreferrer"
                              className="block bg-white border rounded-md overflow-hidden"
                            >
                              <img
                                src={
                                  submission.providerData.faceResult.user_image
                                }
                                alt="selfie"
                                className="w-full h-36 object-cover"
                              />
                              <div className="p-2 text-xs text-gray-600">
                                Selfie
                              </div>
                            </a>
                          )}
                          {!submission.providerData?.idResult?.front_image &&
                            !submission.providerData?.idResult
                              ?.portrait_image &&
                            !submission.providerData?.faceResult
                              ?.user_image && (
                              <div className="text-xs text-gray-500">
                                No provider images available
                              </div>
                            )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default KYCManagement;
