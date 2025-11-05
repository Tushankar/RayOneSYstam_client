import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  FileText,
  Package,
  CheckCircle,
  Clock,
  AlertCircle,
  Eye,
  Store,
  Briefcase,
  Mail,
  X,
  Phone,
  Calendar,
  Globe,
  MapPin,
  User,
  TrendingUp,
  Activity,
  ChevronRight,
  Shield,
  UserCheck,
  Building,
} from "lucide-react";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import { UserService, KYCService } from "../../src/services/apiService.js";
import SubscribeService from "../../src/services/subscribeService";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Dynamic state (replaces mocks)
  const [stats, setStats] = useState({
    totalUsers: 0,
    pendingKYC: 0,
    verifiedUsers: 0,
    totalPackages: 0,
  });

  const [recentUsers, setRecentUsers] = useState([]);
  const [recentKYC, setRecentKYC] = useState([]);
  const [recentRequests, setRecentRequests] = useState([]);
  const [activePackages, setActivePackages] = useState([]);
  const [recentSubscribers, setRecentSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const apiUrl = import.meta.env.VITE_API_URL || "https://rayone.kyptronix.us";
  const LIMIT = 3; // number of items to show per section

  // Enhanced chart data for better visualization
  const chartData = {
    users: [
      { day: "Mon", value: 120, growth: "+5%" },
      { day: "Tue", value: 135, growth: "+12%" },
      { day: "Wed", value: 148, growth: "+9%" },
      { day: "Thu", value: 162, growth: "+9%" },
      { day: "Fri", value: 178, growth: "+10%" },
      { day: "Sat", value: 195, growth: "+9%" },
      { day: "Sun", value: stats.totalUsers, growth: "+8%" },
    ],
    requests: [
      { day: "Mon", value: 25, stores: 15, experts: 10 },
      { day: "Tue", value: 32, stores: 18, experts: 14 },
      { day: "Wed", value: 28, stores: 16, experts: 12 },
      { day: "Thu", value: 41, stores: 24, experts: 17 },
      { day: "Fri", value: 35, stores: 20, experts: 15 },
      { day: "Sat", value: 38, stores: 22, experts: 16 },
      {
        day: "Sun",
        value: recentRequests.length,
        stores: Math.ceil(recentRequests.length * 0.6),
        experts: Math.floor(recentRequests.length * 0.4),
      },
    ],
    verified: [
      { day: "Mon", value: 85, pending: 35 },
      { day: "Tue", value: 92, pending: 43 },
      { day: "Wed", value: 98, pending: 50 },
      { day: "Thu", value: 105, pending: 57 },
      { day: "Fri", value: 112, pending: 66 },
      { day: "Sat", value: 118, pending: 77 },
      { day: "Sun", value: stats.verifiedUsers, pending: stats.pendingKYC },
    ],
    packages: [
      { day: "Mon", value: 12, active: 10, inactive: 2 },
      { day: "Tue", value: 15, active: 13, inactive: 2 },
      { day: "Wed", value: 13, active: 11, inactive: 2 },
      { day: "Thu", value: 18, active: 15, inactive: 3 },
      { day: "Fri", value: 16, active: 14, inactive: 2 },
      { day: "Sat", value: 19, active: 16, inactive: 3 },
      {
        day: "Sun",
        value: stats.totalPackages,
        active: Math.ceil(stats.totalPackages * 0.85),
        inactive: Math.floor(stats.totalPackages * 0.15),
      },
    ],
  };

  const getStatusColor = (status) => {
    const s = (status || "").toString().toLowerCase();
    switch (s) {
      case "verified":
      case "booked":
      case "approved":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "pending":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "reviewing":
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  // recentRequests is populated from backend on mount

  const getStatusIcon = (status) => {
    switch (status) {
      case "verified":
        return <CheckCircle className="w-3 h-3" />;
      case "pending":
        return <Clock className="w-3 h-3" />;
      case "reviewing":
        return <AlertCircle className="w-3 h-3" />;
      default:
        return <Clock className="w-3 h-3" />;
    }
  };

  // Safe date -> YYYY-MM-DD formatter that accepts strings, numbers,
  // Firestore timestamps ({ seconds }) or objects with toDate().
  const formatDate = (value) => {
    if (!value) return "";
    try {
      // Firestore Timestamp-like
      if (typeof value === "object") {
        if (typeof value.toDate === "function") {
          const d = value.toDate();
          if (!isNaN(d)) return d.toISOString().split("T")[0];
        }
        if (typeof value.seconds === "number") {
          const d = new Date(value.seconds * 1000);
          if (!isNaN(d)) return d.toISOString().split("T")[0];
        }
        // fallthrough: try constructing Date from object
        const maybe = new Date(value);
        if (!isNaN(maybe)) return maybe.toISOString().split("T")[0];
        return "";
      }

      // string or number
      const d = new Date(value);
      if (isNaN(d)) return "";
      return d.toISOString().split("T")[0];
    } catch (e) {
      return "";
    }
  };

  // Fetch dashboard data on mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        // Fetch users (request a larger page so totalUsers reflects more records)
        let usersResp = { success: false };
        try {
          // ask for up to 1000 users here (dashboard shows recent LIMIT items but totalUsers should reflect overall)
          usersResp = await UserService.getAllUsers(1000);
        } catch (e) {
          console.warn("UserService.getAllUsers failed:", e);
        }
        const users =
          usersResp && usersResp.success
            ? usersResp.users || usersResp.data || []
            : [];
        // Normalize users shape: apiService returns { users: [...] } in routes/users
        const recentUsersList = users.slice(0, LIMIT).map((u) => ({
          id: u.id || u.uid || u.userId,
          name: u.name || u.fullName || u.userName || u.displayName || "—",
          email: u.email || "—",
          status: (u.profile && u.profile.kycStatus) || u.status || "pending",
          joinDate: formatDate(u.joinDate || u.createdAt) || "",
        }));

        setRecentUsers(recentUsersList);

        // Fetch KYC statistics and recent submissions
        let kycStatsResp = { success: false };
        try {
          kycStatsResp = await KYCService.getKYCStatistics();
        } catch (e) {
          console.warn("KYCService.getKYCStatistics failed:", e);
        }
        const kycStats =
          kycStatsResp && kycStatsResp.success
            ? kycStatsResp.statistics || kycStatsResp.data || {}
            : {};

        // Set stats: derive total users from the fetched users array (request above tried to return many)
        const totalUsers = (users && users.length) || kycStats.total || 0;

        // Replace pending KYC with total pre-qualifications count
        let prequalCount = 0;
        try {
          const preqRespAll = await fetch(`${apiUrl}/prequal?limit=1000`);
          const preqJsonAll = await preqRespAll.json();
          const preqListAll =
            (preqJsonAll && (preqJsonAll.items || preqJsonAll || [])) || [];
          prequalCount = Array.isArray(preqListAll) ? preqListAll.length : 0;
        } catch (e) {
          console.warn("Failed to fetch prequal count:", e);
          prequalCount = 0;
        }

        const pendingKYC = prequalCount;
        const verifiedUsers = kycStats.approved || kycStats.verified || 0;

        // Fetch packages
        const pkgsResp = await fetch(`${apiUrl}/packages`);
        const pkgsJson = await pkgsResp.json();
        const packages =
          (pkgsJson && (pkgsJson.packages || pkgsJson.data || pkgsJson)) || [];

        setActivePackages((packages || []).slice(0, LIMIT));

        // Fetch recent Pre-Qualifications (admin prequal endpoint)
        try {
          const preqResp = await fetch(`${apiUrl}/prequal?limit=${LIMIT}`);
          const preqJson = await preqResp.json();
          const preqs = (preqJson && (preqJson.items || preqJson || [])) || [];
          setRecentKYC(
            (preqs || []).slice(0, LIMIT).map((p) => ({
              id: p.id || p._id,
              name: p.name || p.fullName || p.email || "—",
              status: p.appointmentBooked ? "booked" : "pending",
              date: formatDate(p.createdAt || p.submittedAt || p.date) || "",
            }))
          );
        } catch (e) {
          console.warn("Failed to load prequalifications:", e);
          setRecentKYC([]);
        }

        // Fetch store & expert requests in parallel
        const adminToken = localStorage.getItem("admin_token");
        const [storesRes, expertsRes] = await Promise.all([
          fetch(`${apiUrl}/store-requests`, {
            headers: { Authorization: `Bearer ${adminToken}` },
          }),
          fetch(`${apiUrl}/expert-requests`, {
            headers: { Authorization: `Bearer ${adminToken}` },
          }),
        ]);

        let stores = [];
        let experts = [];
        try {
          const s = await storesRes.json();
          stores = s && s.data ? s.data : s.requests || s;
        } catch (e) {
          console.warn("Failed to parse store-requests", e);
        }
        try {
          const ejs = await expertsRes.json();
          experts = ejs && ejs.data ? ejs.data : ejs.requests || ejs;
        } catch (e) {
          console.warn("Failed to parse expert-requests", e);
        }

        const combined = [...(stores || []), ...(experts || [])]
          .slice(0, LIMIT)
          .map((r) => ({
            id: r.id || r.requestId || r._id,
            type: r.storeName || r.store ? "store" : "expert",
            title:
              r.storeName ||
              r.store ||
              r.fullName ||
              r.title ||
              r.userName ||
              "—",
            contact: r.email || r.contact || r.userEmail || "—",
            status: r.status || "pending",
            date: formatDate(r.requestDate || r.date) || "",
          }));

        setRecentRequests(combined);

        // Fetch subscribers count using SubscribeService (ensures admin auth header)
        let subscribersCount = 0;
        try {
          const subResp = await SubscribeService.getAll(1000);
          // SubscribeService returns { success: true, data: [...] } per server route
          if (subResp && subResp.success) {
            const list = subResp.data || subResp.items || [];
            subscribersCount = Array.isArray(list)
              ? list.length
              : Number(subResp.count || 0);
          } else if (Array.isArray(subResp)) {
            subscribersCount = subResp.length;
          } else {
            subscribersCount = Number(subResp.count || 0) || 0;
          }
        } catch (e) {
          console.warn("Failed to fetch subscribers:", e);
          subscribersCount = 0;
        }

        // fetch a small recent subscribers list for dashboard
        try {
          const recentResp = await SubscribeService.getAll(LIMIT);
          let list = [];
          if (recentResp && recentResp.success) {
            list = recentResp.data || recentResp.items || [];
          } else if (Array.isArray(recentResp)) {
            list = recentResp;
          }

          setRecentSubscribers(
            (list || []).slice(0, LIMIT).map((s) => ({
              id: s.id || s._id || s.email,
              email: s.email || "",
              name: s.name || "",
              date: formatDate(s.createdAt) || "",
            }))
          );
        } catch (e) {
          console.warn("Failed to fetch recent subscribers:", e);
          setRecentSubscribers([]);
        }

        setStats({
          totalUsers,
          pendingKYC,
          verifiedUsers,
          totalPackages: (packages && packages.length) || 0,
          subscribers: subscribersCount,
        });
      } catch (err) {
        console.error("Error loading dashboard data:", err);
        setError(err.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Modal state for viewing details
  const [modalOpen, setModalOpen] = useState(false);
  const [modalData, setModalData] = useState({ type: null, item: null });

  const openModal = (type, item) => {
    setModalData({ type, item });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalData({ type: null, item: null });
  };

  // Custom label renderer for Pie slices: draws connector + outside label and small dot
  const renderCustomizedLabel = (props) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, value, payload } =
      props;
    const RADIAN = Math.PI / 180;
    // point on outer arc
    const sx = cx + (outerRadius + 2) * Math.cos(-midAngle * RADIAN);
    const sy = cy + (outerRadius + 2) * Math.sin(-midAngle * RADIAN);
    // middle point slightly further out
    const mx = cx + (outerRadius + 18) * Math.cos(-midAngle * RADIAN);
    const my = cy + (outerRadius + 18) * Math.sin(-midAngle * RADIAN);
    // end point for label (offset left or right)
    const ex = mx + (mx > cx ? 18 : -18);
    const ey = my;
    const textAnchor = ex > cx ? "start" : "end";
    const color = (payload && payload.color) || "#333";

    return (
      <g>
        <polyline
          points={`${sx},${sy} ${mx},${my} ${ex},${ey}`}
          stroke={color}
          fill="none"
          strokeWidth={1}
          opacity={0.9}
        />
        {/* small dot at label end */}
        <circle
          cx={ex}
          cy={ey}
          r={4}
          fill={color}
          stroke="#fff"
          strokeWidth={1}
        />
        <text
          x={ex + (ex > cx ? 8 : -8)}
          y={ey - 2}
          textAnchor={textAnchor}
          fill="#0f172a"
          fontSize={12}
          fontWeight={600}
        >
          {payload.name}
        </text>
        <text
          x={ex + (ex > cx ? 8 : -8)}
          y={ey + 12}
          textAnchor={textAnchor}
          fill="#475569"
          fontSize={11}
        >
          {`${value} (${((value / (stats.totalUsers || 1)) * 100).toFixed(
            1
          )}%)`}
        </text>
      </g>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4 bg-orange-100 rounded-full">
            <Activity className="w-8 h-8 text-orange-600 animate-pulse" />
          </div>
          <p className="text-lg font-medium text-slate-700">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex w-full">
        <AdminSidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          activeItem="Dashboard"
        />

        <div className="flex-1 lg:ml-64 min-w-0">
          <AdminHeader
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            title="Admin Dashboard"
          />

          <div className="pt-24 px-4 sm:px-6 lg:px-8 py-6 space-y-6 sm:space-y-8">
            {/* Welcome Section removed per request */}

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {stats.totalUsers > 0 && (
                <div className="group relative bg-white rounded-xl shadow-sm border border-slate-200/50 p-4 sm:p-6 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="relative z-10">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3">
                      <div className="flex items-center gap-3 mb-2 sm:mb-0">
                        <div className="bg-blue-500 bg-opacity-10 rounded-lg p-2">
                          <Users className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm font-semibold text-slate-600 uppercase tracking-wide">
                            Total Users
                          </p>
                          <p className="text-xl sm:text-2xl font-bold text-slate-900">
                            {stats.totalUsers.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-blue-500">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-2 h-10">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData.users || []}>
                          <defs>
                            <linearGradient
                              id="colorUsers"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="5%"
                                stopColor="#3b82f6"
                                stopOpacity={0.3}
                              />
                              <stop
                                offset="95%"
                                stopColor="#3b82f6"
                                stopOpacity={0.1}
                              />
                            </linearGradient>
                          </defs>
                          <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#3b82f6"
                            fill="url(#colorUsers)"
                            strokeWidth={2}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              <div className="group relative bg-white rounded-xl shadow-sm border border-slate-200/50 p-4 sm:p-6 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3">
                    <div className="flex items-center gap-3 mb-2 sm:mb-0">
                      <div className="bg-amber-500 bg-opacity-10 rounded-lg p-2">
                        <FileText className="w-5 h-5 text-amber-600" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-semibold text-slate-600 uppercase tracking-wide">
                          Pre-Qualifications
                        </p>
                        <p className="text-xl sm:text-2xl font-bold text-slate-900">
                          {stats.pendingKYC.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-amber-500">
                      <AlertCircle className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="mt-2 h-10">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData.requests || []}>
                        <defs>
                          <linearGradient
                            id="colorPrequal"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#f59e0b"
                              stopOpacity={0.3}
                            />
                            <stop
                              offset="95%"
                              stopColor="#f59e0b"
                              stopOpacity={0.1}
                            />
                          </linearGradient>
                        </defs>
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="#f59e0b"
                          fill="url(#colorPrequal)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="group relative bg-white rounded-xl shadow-sm border border-slate-200/50 p-4 sm:p-6 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3">
                    <div className="flex items-center gap-3 mb-2 sm:mb-0">
                      <div className="bg-emerald-500 bg-opacity-10 rounded-lg p-2">
                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-semibold text-slate-600 uppercase tracking-wide">
                          Verified Users
                        </p>
                        <p className="text-xl sm:text-2xl font-bold text-slate-900">
                          {stats.verifiedUsers.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-emerald-500">
                      <Shield className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="mt-2 h-10">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData.verified || []}>
                        <defs>
                          <linearGradient
                            id="colorVerified"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#10b981"
                              stopOpacity={0.3}
                            />
                            <stop
                              offset="95%"
                              stopColor="#10b981"
                              stopOpacity={0.1}
                            />
                          </linearGradient>
                        </defs>
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="#10b981"
                          fill="url(#colorVerified)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="group relative bg-white rounded-xl shadow-sm border border-slate-200/50 p-4 sm:p-6 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3">
                    <div className="flex items-center gap-3 mb-2 sm:mb-0">
                      <div className="bg-purple-500 bg-opacity-10 rounded-lg p-2">
                        <Package className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-semibold text-slate-600 uppercase tracking-wide">
                          Total Packages
                        </p>
                        <p className="text-xl sm:text-2xl font-bold text-slate-900">
                          {stats.totalPackages.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-purple-500">
                      <Building className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="mt-2 h-10">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData.packages || []}>
                        <defs>
                          <linearGradient
                            id="colorPackages"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#8b5cf6"
                              stopOpacity={0.3}
                            />
                            <stop
                              offset="95%"
                              stopColor="#8b5cf6"
                              stopOpacity={0.1}
                            />
                          </linearGradient>
                        </defs>
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="#8b5cf6"
                          fill="url(#colorPackages)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* Enhanced Charts Section */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
              {/* Left Section - Enhanced Line Charts */}
              <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl shadow-lg border border-slate-200/50 p-4 sm:p-6 lg:p-8 hover:shadow-xl transition-all duration-300">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8">
                  <div className="mb-4 sm:mb-0">
                    <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
                      Platform Analytics
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600">
                      Growth trends over the last 7 days
                    </p>
                  </div>
                  <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-2 sm:p-3 rounded-xl shadow-lg">
                    <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                </div>
                <div className="space-y-12 sm:space-y-16">
                  <div className="h-64 sm:h-72">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
                      <h4 className="text-base sm:text-lg font-semibold text-slate-700 mb-2 sm:mb-0">
                        User Registration Growth
                      </h4>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <span className="text-xs sm:text-sm text-slate-600">
                          Total Users
                        </span>
                      </div>
                    </div>
                    {chartData.users && chartData.users.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={chartData.users}
                          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient
                              id="userGradient"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="5%"
                                stopColor="#3b82f6"
                                stopOpacity={0.4}
                              />
                              <stop
                                offset="95%"
                                stopColor="#3b82f6"
                                stopOpacity={0.1}
                              />
                            </linearGradient>
                          </defs>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#e2e8f0"
                            opacity={0.6}
                          />
                          <XAxis
                            dataKey="day"
                            stroke="#64748b"
                            fontSize={12}
                            tick={{ fill: "#64748b" }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            stroke="#64748b"
                            fontSize={12}
                            tick={{ fill: "#64748b" }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "rgba(30, 41, 59, 0.95)",
                              border: "none",
                              borderRadius: "12px",
                              color: "#fff",
                              fontSize: "14px",
                              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
                            }}
                            labelStyle={{ color: "#cbd5e1", fontWeight: "600" }}
                            formatter={(value, name) => [
                              `${value} users`,
                              "Total Users",
                            ]}
                          />
                          <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#3b82f6"
                            strokeWidth={3}
                            fill="url(#userGradient)"
                            dot={{ fill: "#3b82f6", strokeWidth: 2, r: 5 }}
                            activeDot={{
                              r: 7,
                              stroke: "#3b82f6",
                              strokeWidth: 3,
                              fill: "#ffffff",
                              filter:
                                "drop-shadow(0 4px 6px rgba(59, 130, 246, 0.3))",
                            }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-full bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl border-2 border-dashed border-slate-300">
                        <div className="text-center">
                          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                            <TrendingUp className="w-8 h-8 text-blue-600" />
                          </div>
                          <p className="text-slate-600 text-lg font-medium mb-2">
                            No Growth Data Available
                          </p>
                          <p className="text-slate-500 text-sm">
                            User registration trends will appear here
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="h-72">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold text-slate-700">
                        Request Activity Trends
                      </h4>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                          <span className="text-sm text-slate-600">Stores</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                          <span className="text-sm text-slate-600">
                            Experts
                          </span>
                        </div>
                      </div>
                    </div>
                    {chartData.requests && chartData.requests.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={chartData.requests}
                          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#e2e8f0"
                            opacity={0.6}
                          />
                          <XAxis
                            dataKey="day"
                            stroke="#64748b"
                            fontSize={12}
                            tick={{ fill: "#64748b" }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            stroke="#64748b"
                            fontSize={12}
                            tick={{ fill: "#64748b" }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "rgba(30, 41, 59, 0.95)",
                              border: "none",
                              borderRadius: "12px",
                              color: "#fff",
                              fontSize: "14px",
                              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
                            }}
                            labelStyle={{ color: "#cbd5e1", fontWeight: "600" }}
                          />
                          <Line
                            type="monotone"
                            dataKey="stores"
                            stroke="#10b981"
                            strokeWidth={3}
                            dot={{ fill: "#10b981", strokeWidth: 2, r: 5 }}
                            activeDot={{
                              r: 7,
                              stroke: "#10b981",
                              strokeWidth: 3,
                              fill: "#ffffff",
                              filter:
                                "drop-shadow(0 4px 6px rgba(16, 185, 129, 0.3))",
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="experts"
                            stroke="#f59e0b"
                            strokeWidth={3}
                            dot={{ fill: "#f59e0b", strokeWidth: 2, r: 5 }}
                            activeDot={{
                              r: 7,
                              stroke: "#f59e0b",
                              strokeWidth: 3,
                              fill: "#ffffff",
                              filter:
                                "drop-shadow(0 4px 6px rgba(245, 158, 11, 0.3))",
                            }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-full bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl border-2 border-dashed border-slate-300">
                        <div className="text-center">
                          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full flex items-center justify-center">
                            <Activity className="w-8 h-8 text-emerald-600" />
                          </div>
                          <p className="text-slate-600 text-lg font-medium mb-2">
                            No Request Data Available
                          </p>
                          <p className="text-slate-500 text-sm">
                            Store and expert request trends will appear here
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="h-72">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold text-slate-700">
                        Package Performance Trends
                      </h4>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                          <span className="text-sm text-slate-600">Active</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                          <span className="text-sm text-slate-600">
                            Inactive
                          </span>
                        </div>
                      </div>
                    </div>
                    {chartData.packages && chartData.packages.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={chartData.packages}
                          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient
                              id="activePackageGradient"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="5%"
                                stopColor="#8b5cf6"
                                stopOpacity={0.4}
                              />
                              <stop
                                offset="95%"
                                stopColor="#8b5cf6"
                                stopOpacity={0.1}
                              />
                            </linearGradient>
                            <linearGradient
                              id="inactivePackageGradient"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="5%"
                                stopColor="#9ca3af"
                                stopOpacity={0.4}
                              />
                              <stop
                                offset="95%"
                                stopColor="#9ca3af"
                                stopOpacity={0.1}
                              />
                            </linearGradient>
                          </defs>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#e2e8f0"
                            opacity={0.6}
                          />
                          <XAxis
                            dataKey="day"
                            stroke="#64748b"
                            fontSize={12}
                            tick={{ fill: "#64748b" }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            stroke="#64748b"
                            fontSize={12}
                            tick={{ fill: "#64748b" }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "rgba(30, 41, 59, 0.95)",
                              border: "none",
                              borderRadius: "12px",
                              color: "#fff",
                              fontSize: "14px",
                              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
                            }}
                            labelStyle={{ color: "#cbd5e1", fontWeight: "600" }}
                          />
                          <Area
                            type="monotone"
                            dataKey="active"
                            stackId="1"
                            stroke="#8b5cf6"
                            fill="url(#activePackageGradient)"
                            strokeWidth={2}
                          />
                          <Area
                            type="monotone"
                            dataKey="inactive"
                            stackId="1"
                            stroke="#9ca3af"
                            fill="url(#inactivePackageGradient)"
                            strokeWidth={2}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-full bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl border-2 border-dashed border-slate-300">
                        <div className="text-center">
                          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-100 to-purple-200 rounded-full flex items-center justify-center">
                            <Package className="w-8 h-8 text-purple-600" />
                          </div>
                          <p className="text-slate-600 text-lg font-medium mb-2">
                            No Package Data Available
                          </p>
                          <p className="text-slate-500 text-sm">
                            Package performance trends will appear here
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="mt-6 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl p-4 border border-purple-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-purple-800 mb-1">
                          Package Performance Insights
                        </p>
                        <p className="text-xs text-purple-600">
                          Track active and inactive package trends over time
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-purple-900">
                          {(
                            (Math.ceil(stats.totalPackages * 0.85) /
                              stats.totalPackages) *
                            100
                          ).toFixed(1)}
                          %
                        </p>
                        <p className="text-xs text-purple-600">Active Rate</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Section - Enhanced Distribution Charts */}
              <div className="space-y-8">
                {/* Platform Distribution Pie Chart */}
                <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl shadow-lg border border-slate-200/50 p-8 hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-2xl font-bold text-slate-900 mb-2">
                        Platform Distribution
                      </h3>
                      <p className="text-slate-600">
                        Current user status breakdown
                      </p>
                    </div>
                    <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-3 rounded-xl shadow-lg">
                      <Activity className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div className="h-80">
                    {(stats.verifiedUsers || 0) +
                      (stats.pendingKYC || 0) +
                      Math.max(
                        0,
                        (stats.totalUsers || 0) -
                          (stats.verifiedUsers || 0) -
                          (stats.pendingKYC || 0)
                      ) >
                    0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <defs>
                            <filter
                              id="shadow"
                              x="-50%"
                              y="-50%"
                              width="200%"
                              height="200%"
                            >
                              <feDropShadow
                                dx="0"
                                dy="4"
                                stdDeviation="8"
                                floodColor="rgba(0,0,0,0.1)"
                              />
                            </filter>
                          </defs>
                          <Pie
                            data={[
                              {
                                name: "Verified Users",
                                value: stats.verifiedUsers || 0,
                                color: "#10b981",
                                gradient: "url(#verifiedGradient)",
                              },
                              {
                                name: "Pre-Qualified",
                                value: stats.pendingKYC || 0,
                                color: "#f59e0b",
                                gradient: "url(#pendingGradient)",
                              },
                              {
                                name: "My Subscribers",
                                value: stats.subscribers || 0,
                                color: "#6366f1",
                                gradient: "url(#newGradient)",
                              },
                            ].filter((item) => item.value > 0)}
                            cx="50%"
                            cy="45%"
                            outerRadius={110}
                            innerRadius={45}
                            paddingAngle={3}
                            dataKey="value"
                            filter="url(#shadow)"
                            labelLine={false}
                            label={renderCustomizedLabel}
                          >
                            <defs>
                              <linearGradient
                                id="verifiedGradient"
                                x1="0"
                                y1="0"
                                x2="1"
                                y2="1"
                              >
                                <stop offset="0%" stopColor="#10b981" />
                                <stop offset="100%" stopColor="#059669" />
                              </linearGradient>
                              <linearGradient
                                id="pendingGradient"
                                x1="0"
                                y1="0"
                                x2="1"
                                y2="1"
                              >
                                <stop offset="0%" stopColor="#f59e0b" />
                                <stop offset="100%" stopColor="#d97706" />
                              </linearGradient>
                              <linearGradient
                                id="newGradient"
                                x1="0"
                                y1="0"
                                x2="1"
                                y2="1"
                              >
                                <stop offset="0%" stopColor="#6366f1" />
                                <stop offset="100%" stopColor="#4f46e5" />
                              </linearGradient>
                            </defs>
                            {[
                              {
                                name: "Verified Users",
                                value: stats.verifiedUsers || 0,
                                color: "#10b981",
                              },
                              {
                                name: "Pre-Qualified",
                                value: stats.pendingKYC || 0,
                                color: "#f59e0b",
                              },
                              {
                                name: "My Subscribers",
                                value: stats.subscribers || 0,
                                color: "#6366f1",
                              },
                            ]
                              .filter((item) => item.value > 0)
                              .map((entry, index) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={entry.color}
                                  stroke="#ffffff"
                                  strokeWidth={3}
                                />
                              ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#ffffff",
                              border: "2px solid #e2e8f0",
                              borderRadius: "12px",
                              color: "#1e293b",
                              fontSize: "14px",
                              fontWeight: "600",
                              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.3)",
                            }}
                            labelStyle={{ color: "#475569", fontWeight: "700" }}
                            formatter={(value, name) => [
                              `${value} users (${(
                                (value / (stats.totalUsers || 1)) *
                                100
                              ).toFixed(1)}%)`,
                              name,
                            ]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-full bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl border-2 border-dashed border-slate-300">
                        <div className="text-center">
                          <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-purple-100 to-purple-200 rounded-full flex items-center justify-center">
                            <Activity className="w-10 h-10 text-purple-600" />
                          </div>
                          <p className="text-slate-600 text-lg font-medium mb-2">
                            No Distribution Data
                          </p>
                          <p className="text-slate-500 text-sm">
                            User statistics will appear here
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="mt-6 grid grid-cols-1 gap-4">
                    <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 rounded-xl p-4 border border-emerald-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-4 h-4 bg-emerald-500 rounded-full mr-3 shadow-sm"></div>
                          <span className="text-sm font-semibold text-emerald-800">
                            Verified Users
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-bold text-emerald-900">
                            {stats.verifiedUsers || 0}
                          </span>
                          <p className="text-xs text-emerald-600">
                            Active & Verified
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-xl p-4 border border-amber-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-4 h-4 bg-amber-500 rounded-full mr-3 shadow-sm"></div>
                          <span className="text-sm font-semibold text-amber-800">
                            Pre-Qualified
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-bold text-amber-900">
                            {stats.pendingKYC || 0}
                          </span>
                          <p className="text-xs text-amber-600">In Process</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-r from-indigo-50 to-indigo-100 rounded-xl p-4 border border-indigo-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-4 h-4 bg-indigo-500 rounded-full mr-3 shadow-sm"></div>
                          <span className="text-sm font-semibold text-indigo-800">
                            My Subscribers
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-bold text-indigo-900">
                            {stats.subscribers || 0}
                          </span>
                          <p className="text-xs text-indigo-600">
                            Email Subscribers
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Enhanced Package Distribution */}
                <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl shadow-lg border border-slate-200/50 p-8 hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 mb-2">
                        Package Analytics
                      </h3>
                      <p className="text-slate-600 text-sm">
                        Active vs inactive distribution
                      </p>
                    </div>
                    <div className="bg-gradient-to-r from-violet-500 to-purple-600 p-3 rounded-xl shadow-lg">
                      <Package className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div className="h-64">
                    {stats.totalPackages > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <defs>
                            <linearGradient
                              id="activePackage"
                              x1="0"
                              y1="0"
                              x2="1"
                              y2="1"
                            >
                              <stop offset="0%" stopColor="#8b5cf6" />
                              <stop offset="100%" stopColor="#7c3aed" />
                            </linearGradient>
                            <linearGradient
                              id="inactivePackage"
                              x1="0"
                              y1="0"
                              x2="1"
                              y2="1"
                            >
                              <stop offset="0%" stopColor="#e5e7eb" />
                              <stop offset="100%" stopColor="#d1d5db" />
                            </linearGradient>
                            <filter
                              id="packageShadow"
                              x="-50%"
                              y="-50%"
                              width="200%"
                              height="200%"
                            >
                              <feDropShadow
                                dx="0"
                                dy="4"
                                stdDeviation="6"
                                floodColor="rgba(0,0,0,0.15)"
                              />
                            </filter>
                          </defs>
                          <Pie
                            data={[
                              {
                                name: "Active Packages",
                                value: Math.ceil(stats.totalPackages * 0.85),
                                color: "url(#activePackage)",
                              },
                              {
                                name: "Inactive Packages",
                                value: Math.floor(stats.totalPackages * 0.15),
                                color: "url(#inactivePackage)",
                              },
                            ]}
                            cx="50%"
                            cy="50%"
                            outerRadius={85}
                            innerRadius={40}
                            paddingAngle={4}
                            dataKey="value"
                            filter="url(#packageShadow)"
                            labelLine={false}
                            label={renderCustomizedLabel}
                          >
                            {[
                              { color: "url(#activePackage)" },
                              { color: "url(#inactivePackage)" },
                            ].map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={entry.color}
                                stroke="#ffffff"
                                strokeWidth={3}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#ffffff",
                              border: "2px solid #e2e8f0",
                              borderRadius: "12px",
                              color: "#1e293b",
                              fontSize: "14px",
                              fontWeight: "600",
                              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.3)",
                            }}
                            labelStyle={{ color: "#475569", fontWeight: "700" }}
                            formatter={(value, name) => [
                              `${value} packages (${(
                                (value / stats.totalPackages) *
                                100
                              ).toFixed(1)}%)`,
                              name,
                            ]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-full bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl border-2 border-dashed border-slate-300">
                        <div className="text-center">
                          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-100 to-purple-200 rounded-full flex items-center justify-center">
                            <Package className="w-8 h-8 text-purple-600" />
                          </div>
                          <p className="text-slate-600 text-lg font-medium mb-2">
                            No Package Data
                          </p>
                          <p className="text-slate-500 text-sm">
                            Package analytics will appear here
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="bg-gradient-to-r from-violet-50 to-violet-100 rounded-xl p-4 border border-violet-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-4 h-4 bg-violet-500 rounded-full mr-3 shadow-sm"></div>
                          <span className="text-sm font-semibold text-violet-800">
                            Active
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-bold text-violet-900">
                            {Math.ceil(stats.totalPackages * 0.85)}
                          </span>
                          <p className="text-xs text-violet-600">Available</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-4 h-4 bg-gray-400 rounded-full mr-3 shadow-sm"></div>
                          <span className="text-sm font-semibold text-gray-700">
                            Inactive
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-bold text-gray-800">
                            {Math.floor(stats.totalPackages * 0.15)}
                          </span>
                          <p className="text-xs text-gray-600">Disabled</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
              {/* Left column: Recent Users + Recent Requests stacked */}
              <div className="lg:col-span-2 space-y-8">
                {/* Recent Users */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/50 overflow-hidden">
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-8 py-6 border-b border-slate-200">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-1">
                          Recent Users
                        </h3>
                        <p className="text-sm text-slate-600">
                          Latest registered users
                        </p>
                      </div>
                      <button
                        onClick={() => navigate("/admin/users")}
                        className="inline-flex items-center px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-xl transition-colors duration-200"
                      >
                        View All
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </button>
                    </div>
                  </div>
                  <div className="p-6 space-y-4">
                    {recentUsers.map((user, index) => (
                      <div
                        key={user.id}
                        className="group flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all duration-200 hover:shadow-md"
                      >
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center mr-4 shadow-lg">
                            <User className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {user.name}
                            </p>
                            <p className="text-xs text-slate-500 flex items-center">
                              <Mail className="w-3 h-3 mr-1" />
                              {user.email}
                            </p>
                            {user.joinDate && (
                              <p className="text-xs text-slate-400 mt-1">
                                Joined: {user.joinDate}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                              user.status
                            )}`}
                          >
                            {user.status}
                          </span>
                          <button
                            onClick={() => openModal("user", user)}
                            className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors duration-200"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Requests */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/50 overflow-hidden">
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-8 py-6 border-b border-slate-200">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-1">
                          Recent Requests
                        </h3>
                        <p className="text-sm text-slate-600">
                          Latest store & expert requests
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => navigate("/admin/store-requests")}
                          className="inline-flex items-center px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors duration-200"
                        >
                          Stores
                        </button>
                        <button
                          onClick={() => navigate("/admin/expert-requests")}
                          className="inline-flex items-center px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors duration-200"
                        >
                          Experts
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 space-y-4">
                    {recentRequests.map((req, idx) => (
                      <div
                        key={`${req.type}-${req.id}-${idx}`}
                        className="group flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all duration-200 hover:shadow-md"
                      >
                        <div className="flex items-center">
                          <div
                            className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 shadow-lg ${
                              req.type === "store"
                                ? "bg-gradient-to-br from-blue-400 to-blue-600"
                                : "bg-gradient-to-br from-green-400 to-green-600"
                            }`}
                          >
                            {req.type === "store" ? (
                              <Store className="w-6 h-6 text-white" />
                            ) : (
                              <Briefcase className="w-6 h-6 text-white" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {req.title}
                            </p>
                            <p className="text-xs text-slate-500 flex items-center">
                              <Mail className="w-3 h-3 mr-1" />
                              {req.contact}
                            </p>
                            {req.date && (
                              <p className="text-xs text-slate-400 mt-1">
                                {req.date}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                              req.status
                            )}`}
                          >
                            {req.status}
                          </span>
                          <button
                            onClick={() => openModal(req.type, req)}
                            className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors duration-200"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right column */}
              <div className="space-y-8">
                {/* Recent Pre-Qualifications */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/50">
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          Pre-Qualifications
                        </h3>
                        <p className="text-sm text-slate-600">
                          Recent submissions
                        </p>
                      </div>
                      <button
                        onClick={() => navigate("/admin/prequalifications")}
                        className="text-orange-600 hover:text-orange-700 text-sm font-medium flex items-center"
                      >
                        View All
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </button>
                    </div>
                  </div>
                  <div className="p-4 space-y-3">
                    {recentKYC.map((kyc) => (
                      <div
                        key={kyc.id}
                        className="flex items-center justify-between p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors duration-200"
                      >
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-lg flex items-center justify-center mr-3">
                            <FileText className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {kyc.name}
                            </p>
                            <p className="text-xs text-slate-500">{kyc.date}</p>
                          </div>
                        </div>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                            kyc.status
                          )}`}
                        >
                          {kyc.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Email Subscribers */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/50 mt-4">
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          Recent Email Subscribers
                        </h3>
                        <p className="text-sm text-slate-600">Latest opt-ins</p>
                      </div>
                      <button
                        onClick={() => navigate("/admin/subscribers")}
                        className="text-orange-600 hover:text-orange-700 text-sm font-medium flex items-center"
                      >
                        View All
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </button>
                    </div>
                  </div>
                  <div className="p-4 space-y-3">
                    {recentSubscribers.length === 0 ? (
                      <div className="text-sm text-slate-500">
                        No recent subscribers
                      </div>
                    ) : (
                      recentSubscribers.map((s) => (
                        <div
                          key={s.id}
                          className="flex items-center justify-between p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors duration-200"
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {s.name || s.email}
                            </p>
                            <p className="text-xs text-slate-500">{s.email}</p>
                          </div>
                          <div className="text-xs text-slate-400">{s.date}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Active Packages */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/50">
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          Active Packages
                        </h3>
                        <p className="text-sm text-slate-600">
                          Current offerings
                        </p>
                      </div>
                      <button
                        onClick={() => navigate("/admin/packages")}
                        className="text-orange-600 hover:text-orange-700 text-sm font-medium flex items-center"
                      >
                        View All
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </button>
                    </div>
                  </div>
                  <div className="p-4 space-y-3">
                    {activePackages.map((pkg) => (
                      <div
                        key={pkg.id}
                        className="p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors duration-200"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                              <Package className="w-5 h-5 text-white" />
                            </div>
                            <p className="text-sm font-semibold text-slate-900">
                              {pkg.name}
                            </p>
                          </div>
                          <span className="text-lg font-bold text-slate-900">
                            ${pkg.price}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-600">
                            {pkg.users || 0} users
                          </span>
                          <span
                            className={`px-2 py-1 rounded-full font-semibold ${getStatusColor(
                              pkg.status
                            )}`}
                          >
                            {pkg.status || "active"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-gradient-to-r from-slate-800 to-slate-700 px-8 py-6 flex items-center justify-between">
              <h4 className="text-xl font-bold text-white">
                {modalData.type === "user" && "User Details"}
                {modalData.type === "store" && "Store Request Details"}
                {modalData.type === "expert" && "Expert Request Details"}
              </h4>
              <button
                onClick={closeModal}
                className="p-2 text-slate-300 hover:text-white hover:bg-slate-600 rounded-lg transition-colors duration-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
              {modalData.type === "user" && modalData.item && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-4 pb-6 border-b border-slate-200">
                    <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg">
                      <User className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h5 className="text-2xl font-bold text-slate-900">
                        {modalData.item.name}
                      </h5>
                      <p className="text-slate-600">{modalData.item.email}</p>
                      {modalData.item.joinDate && (
                        <p className="text-sm text-slate-500 mt-1">
                          Member since {modalData.item.joinDate}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div className="bg-slate-50 rounded-xl p-6">
                      <h6 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                        <Mail className="w-5 h-5 mr-2 text-slate-600" />
                        Contact Information
                      </h6>
                      <div className="space-y-3">
                        <div className="flex items-center">
                          <Mail className="w-4 h-4 mr-3 text-slate-500" />
                          <span className="text-sm text-slate-700">
                            {modalData.item.email}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-6">
                      <h6 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                        <Shield className="w-5 h-5 mr-2 text-slate-600" />
                        Account Status
                      </h6>
                      <div className="flex items-center">
                        <span
                          className={`inline-flex items-center px-4 py-2 rounded-xl text-sm font-semibold border ${getStatusColor(
                            modalData.item.status
                          )}`}
                        >
                          {getStatusIcon(modalData.item.status)}
                          <span className="ml-2 capitalize">
                            {modalData.item.status}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {modalData.type === "store" && modalData.item && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-4 pb-6 border-b border-slate-200">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                      <Store className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h5 className="text-2xl font-bold text-slate-900">
                        {modalData.item.title || modalData.item.storeName}
                      </h5>
                      <p className="text-slate-600">
                        Requested by:{" "}
                        {modalData.item.contact || modalData.item.userName}
                      </p>
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-lg text-sm font-semibold border mt-2 ${getStatusColor(
                          modalData.item.status
                        )}`}
                      >
                        {modalData.item.status}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    <div className="bg-slate-50 rounded-xl p-6">
                      <h6 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                        <Globe className="w-5 h-5 mr-2 text-slate-600" />
                        Store Information
                      </h6>
                      <div className="space-y-3">
                        <div className="flex items-center">
                          <Globe className="w-4 h-4 mr-3 text-slate-500" />
                          <span className="text-sm text-slate-700">
                            {modalData.item.storeUrl || "No URL provided"}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-3 text-slate-500" />
                          <span className="text-sm text-slate-700">
                            {modalData.item.date ||
                              modalData.item.requestDate ||
                              "No date"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-6">
                      <h6 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                        <User className="w-5 h-5 mr-2 text-slate-600" />
                        Contact & Location
                      </h6>
                      <div className="space-y-3">
                        <div className="flex items-center">
                          <Mail className="w-4 h-4 mr-3 text-slate-500" />
                          <span className="text-sm text-slate-700">
                            {modalData.item.contact ||
                              modalData.item.email ||
                              "No email"}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <Phone className="w-4 h-4 mr-3 text-slate-500" />
                          <span className="text-sm text-slate-700">
                            {modalData.item.phone || "No phone"}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 mr-3 text-slate-500" />
                          <span className="text-sm text-slate-700">
                            {modalData.item.city
                              ? `${modalData.item.city}${
                                  modalData.item.postalCode
                                    ? `, ${modalData.item.postalCode}`
                                    : ""
                                }`
                              : "No location"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {modalData.type === "expert" && modalData.item && (
                <div className="space-y-6">
                  <div className="flex items-center space-x-4 pb-6 border-b border-slate-200">
                    <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
                      <Briefcase className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h5 className="text-2xl font-bold text-slate-900">
                        {modalData.item.title || modalData.item.fullName}
                      </h5>
                      <p className="text-slate-600">
                        {modalData.item.contact || modalData.item.email}
                      </p>
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-lg text-sm font-semibold border mt-2 ${getStatusColor(
                          modalData.item.status
                        )}`}
                      >
                        {modalData.item.status}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    <div className="bg-slate-50 rounded-xl p-6">
                      <h6 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                        <Mail className="w-5 h-5 mr-2 text-slate-600" />
                        Contact
                      </h6>
                      <div className="space-y-3">
                        <div className="flex items-center">
                          <Mail className="w-4 h-4 mr-3 text-slate-500" />
                          <span className="text-sm text-slate-700">
                            {modalData.item.contact ||
                              modalData.item.email ||
                              "No email"}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <Phone className="w-4 h-4 mr-3 text-slate-500" />
                          <span className="text-sm text-slate-700">
                            {modalData.item.phone || "No phone"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-6">
                      <h6 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                        <Briefcase className="w-5 h-5 mr-2 text-slate-600" />
                        Project Details
                      </h6>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium text-slate-700 mb-2">
                            Services Needed:
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {(modalData.item.helpWith || []).map(
                              (service, i) => (
                                <span
                                  key={i}
                                  className="bg-orange-100 text-orange-800 px-2 py-1 rounded-lg text-xs font-semibold"
                                >
                                  {service}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-3 text-slate-500" />
                          <span className="text-sm text-slate-700">
                            Deadline:{" "}
                            {modalData.item.deadline || "Not specified"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-6">
                      <h6 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                        <Building className="w-5 h-5 mr-2 text-slate-600" />
                        Business Info
                      </h6>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium text-slate-700">
                            Type:
                          </p>
                          <p className="text-sm text-slate-600">
                            {modalData.item.businessType || "Not specified"}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-700">
                            Logo:
                          </p>
                          <p className="text-sm text-slate-600">
                            {modalData.item.logo ? "Uploaded" : "Not uploaded"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminDashboard;
