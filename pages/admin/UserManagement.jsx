import React, { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  AlertCircle,
  Download,
  X,
} from "lucide-react";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import { UserService } from "../../src/services/apiService";

const UserManagement = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Utility function to safely render values
  const safeRender = (value) => {
    if (value === null || value === undefined) return "";
    if (typeof value === "object") {
      // Handle Firebase Timestamp objects that might slip through
      if (value._seconds) {
        return new Date(value._seconds * 1000).toISOString().split("T")[0];
      }
      return JSON.stringify(value);
    }
    return String(value);
  };

  // Parse various date shapes (string, Date, Firestore timestamp) into ms since epoch
  const parseDateToMs = (dateValue) => {
    if (!dateValue) return 0;
    try {
      // Firestore Timestamp-like
      if (typeof dateValue === "object") {
        if (typeof dateValue.toDate === "function")
          return dateValue.toDate().getTime();
        if (typeof dateValue._seconds === "number")
          return dateValue._seconds * 1000;
        if (typeof dateValue.seconds === "number")
          return dateValue.seconds * 1000;
      }
      // Date instance
      if (dateValue instanceof Date) return dateValue.getTime();
      // string or number
      const parsed = Date.parse(String(dateValue));
      if (!isNaN(parsed)) return parsed;
    } catch (e) {
      // fallthrough
    }
    return 0;
  };

  // Fetch users from API
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await UserService.getAllUsers(100); // Get more users
      if (response.success) {
        // Ensure all users have the required fields with defaults
        const usersData = response.users || [];
        const processedUsers = usersData.map((user, index) => {
          const formatDate = (dateValue) => {
            if (!dateValue) return "";

            // Handle Firebase Timestamp objects
            if (
              dateValue &&
              typeof dateValue === "object" &&
              dateValue._seconds
            ) {
              return new Date(dateValue._seconds * 1000)
                .toISOString()
                .split("T")[0];
            }

            // Handle Date objects
            if (dateValue instanceof Date) {
              return dateValue.toISOString().split("T")[0];
            }

            // Handle string dates
            try {
              return new Date(dateValue).toISOString().split("T")[0];
            } catch {
              return String(dateValue);
            }
          };

          // Ensure unique ID
          const userId = user.id || `user_${index}_${Date.now()}`;

          const createdAtMs = parseDateToMs(
            user.joinDate ||
              user.createdAt ||
              user.createdAtMs ||
              user.created_at
          );

          return {
            id: userId,
            name: user.name || "Unknown",
            email: user.email || "",
            phone: user.phone || "",
            status: user.status || "pending",
            joinDate: formatDate(user.joinDate || user.createdAt),
            lastActive: formatDate(user.lastActive || user.updatedAt),
            createdAtMs,
          };
        });
        // Show newly created users first
        processedUsers.sort(
          (a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0)
        );
        setUsers(processedUsers);
      } else {
        setError(response.error || "Failed to fetch users");
      }
    } catch (err) {
      console.error("Error fetching users:", err);
      setError(err.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "verified":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "reviewing":
        return "bg-blue-100 text-blue-800";
      case "inactive":
        return "bg-red-100 text-red-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "verified":
        return <CheckCircle className="w-4 h-4" />;
      case "pending":
        return <Clock className="w-4 h-4" />;
      case "reviewing":
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Activate / Deactivate user
  const toggleActive = async (user) => {
    try {
      const response = await UserService.toggleUserStatus(user.id);
      if (response.success) {
        // Process the returned user data to handle Firebase Timestamps
        const formatDate = (dateValue) => {
          if (!dateValue) return "";
          if (
            dateValue &&
            typeof dateValue === "object" &&
            dateValue._seconds
          ) {
            return new Date(dateValue._seconds * 1000)
              .toISOString()
              .split("T")[0];
          }
          if (dateValue instanceof Date) {
            return dateValue.toISOString().split("T")[0];
          }
          try {
            return new Date(dateValue).toISOString().split("T")[0];
          } catch {
            return String(dateValue);
          }
        };

        const createdAtMs = parseDateToMs(
          response.user.joinDate ||
            response.user.createdAt ||
            response.user.created_at
        );

        const processedUser = {
          ...response.user,
          joinDate: formatDate(
            response.user.joinDate || response.user.createdAt
          ),
          lastActive: formatDate(
            response.user.lastActive || response.user.updatedAt
          ),
          createdAtMs,
        };

        // Update the user in the local state
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? processedUser : u))
        );
      } else {
        setError(response.error || "Failed to toggle user status");
      }
    } catch (err) {
      console.error("Error toggling user status:", err);
      setError(err.message || "Failed to toggle user status");
    }
  }; // Modal states and handlers
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [toggleModalOpen, setToggleModalOpen] = useState(false);
  const [modalUser, setModalUser] = useState(null);
  const [toggleUser, setToggleUser] = useState(null);

  const openViewModal = (user) => {
    setModalUser(user);
    setViewModalOpen(true);
  };
  const closeViewModal = () => {
    setModalUser(null);
    setViewModalOpen(false);
  };

  const [editForm, setEditForm] = useState(null);
  const openEditModal = (user) => {
    setEditForm({
      ...user,
      name: safeRender(user.name),
      email: safeRender(user.email),
      phone: safeRender(user.phone),
    });
    setEditModalOpen(true);
  };
  const closeEditModal = () => {
    setEditForm(null);
    setEditModalOpen(false);
  };
  const handleSaveEdit = async () => {
    if (!editForm) return;
    try {
      const response = await UserService.updateUser(editForm.id, editForm);
      if (response.success) {
        // Process the returned user data to handle Firebase Timestamps
        const formatDate = (dateValue) => {
          if (!dateValue) return "";
          if (
            dateValue &&
            typeof dateValue === "object" &&
            dateValue._seconds
          ) {
            return new Date(dateValue._seconds * 1000)
              .toISOString()
              .split("T")[0];
          }
          if (dateValue instanceof Date) {
            return dateValue.toISOString().split("T")[0];
          }
          try {
            return new Date(dateValue).toISOString().split("T")[0];
          } catch {
            return String(dateValue);
          }
        };

        const createdAtMs2 = parseDateToMs(
          response.user.joinDate ||
            response.user.createdAt ||
            response.user.created_at
        );

        const processedUser = {
          ...response.user,
          joinDate: formatDate(
            response.user.joinDate || response.user.createdAt
          ),
          lastActive: formatDate(
            response.user.lastActive || response.user.updatedAt
          ),
          createdAtMs: createdAtMs2,
        };

        // Update the user in the local state with the processed data
        setUsers((prev) =>
          prev.map((u) => (u.id === editForm.id ? processedUser : u))
        );
        closeEditModal();
      } else {
        setError(response.error || "Failed to update user");
      }
    } catch (err) {
      console.error("Error updating user:", err);
      setError(err.message || "Failed to update user");
    }
  };

  const openDeleteModal = (user) => {
    setModalUser(user);
    setDeleteModalOpen(true);
  };
  const closeDeleteModal = () => {
    setModalUser(null);
    setDeleteModalOpen(false);
  };
  const confirmDelete = async () => {
    if (!modalUser) return;
    try {
      const response = await UserService.deleteUser(modalUser.id);
      if (response.success) {
        setUsers((prev) => prev.filter((u) => u.id !== modalUser.id));
        closeDeleteModal();
      } else {
        setError(response.error || "Failed to delete user");
      }
    } catch (err) {
      setError(err.message || "Failed to delete user");
    }
  };

  // Toggle confirmation (activate/deactivate)
  const openToggleModal = (user) => {
    setToggleUser(user);
    setToggleModalOpen(true);
  };
  const closeToggleModal = () => {
    setToggleUser(null);
    setToggleModalOpen(false);
  };

  const confirmToggle = async () => {
    if (!toggleUser) return;
    await toggleActive(toggleUser);
    closeToggleModal();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex w-full">
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeItem="Members"
      />

      <div className="flex-1 lg:ml-64 min-w-0">
        <AdminHeader
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="User Management"
        />

        <div className="pt-20 sm:pt-24 px-4 sm:px-6 lg:px-8 py-6">
          {/* Loading and Error States */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-orange-200 border-t-orange-500 mx-auto mb-4 shadow-lg"></div>
                <p className="text-gray-600 font-medium">Loading users...</p>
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

          {error && (
            <div className="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-200 rounded-2xl p-8 mb-6 shadow-lg">
              <div className="flex items-center">
                <div className="bg-red-500 rounded-full p-3 mr-4">
                  <X className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-red-800 font-semibold text-lg">
                    Error Loading Users
                  </h3>
                  <p className="text-red-600 text-sm mt-2">{error}</p>
                  <button
                    onClick={() => setError(null)}
                    className="mt-4 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Search and Filter */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-4 sm:p-6 mb-6 backdrop-blur-sm bg-white/80">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative group">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-orange-500 transition-colors duration-200" />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-6 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-500 transition-all duration-200 text-gray-700 placeholder-gray-400 shadow-sm hover:shadow-md"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="text-sm text-gray-500 bg-white/80 px-4 py-3 rounded-xl shadow-sm border border-gray-200 text-center sm:text-left">
                  {filteredUsers.length} user
                  {filteredUsers.length !== 1 ? "s" : ""} found
                </div>
                <button className="px-4 sm:px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl font-medium transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center">
                  <Download className="w-5 h-5 mr-2" />
                  Export
                </button>
              </div>
            </div>
          </div>

          {/* Users Table - responsive: cards on small screens, table on md+ screens */}
          {!loading && !error && (
            <>
              {/* Small screen card list */}
              <div className="md:hidden px-4">
                {filteredUsers.length === 0 ? (
                  <div className="py-8">
                    <div className="flex flex-col items-center">
                      <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                        <Search className="w-8 h-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-800 mb-2">
                        No Users Found
                      </h3>
                      <p className="text-gray-500 text-sm">
                        {searchTerm
                          ? "Try adjusting your search criteria."
                          : "No users have been registered yet."}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 pb-6">
                    {filteredUsers.map((user, index) => (
                      <div
                        key={`${user.id}_${index}_card`}
                        className="bg-white rounded-2xl shadow border border-gray-100 p-4 flex items-start justify-between"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex items-center justify-center shadow-md">
                            <span className="text-sm font-semibold text-blue-700">
                              {(user.name || user.email || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-gray-900 truncate">
                              {user.name}
                            </div>
                            <div className="text-xs text-gray-500 truncate">
                              {user.email}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              <span className="font-medium">
                                {safeRender(user.joinDate)}
                              </span>
                              <span className="mx-1">·</span>
                              <span className="capitalize">{user.status}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <div className="flex gap-2">
                            <button
                              onClick={() => openViewModal(user)}
                              className="p-2 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors duration-200"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4 text-blue-600" />
                            </button>
                            <button
                              onClick={() => openEditModal(user)}
                              className="p-2 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors duration-200"
                              title="Edit User"
                            >
                              <Edit className="w-4 h-4 text-orange-600" />
                            </button>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => openToggleModal(user)}
                              className={`p-2 rounded-lg transition-colors duration-200 ${
                                user.status === "inactive"
                                  ? "bg-green-50 hover:bg-green-100"
                                  : "bg-red-50 hover:bg-red-100"
                              }`}
                              title={
                                user.status === "inactive"
                                  ? "Activate user"
                                  : "Deactivate user"
                              }
                            >
                              {user.status === "inactive" ? (
                                <CheckCircle className="w-4 h-4 text-green-600" />
                              ) : (
                                <X className="w-4 h-4 text-red-600" />
                              )}
                            </button>
                            <button
                              onClick={() => openDeleteModal(user)}
                              className="p-2 bg-red-50 hover:bg-red-100 rounded-lg transition-colors duration-200"
                              title="Delete User"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Desktop / large screens: keep existing table intact and hidden on small screens */}
              <div className="hidden md:block bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden backdrop-blur-sm bg-white/90">
                <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                  <h3 className="text-lg font-semibold text-gray-800">
                    User Management
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Manage and monitor user accounts
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          User Details
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Dates
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="px-6 py-12 text-center">
                            <div className="flex flex-col items-center">
                              <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                                <Search className="w-8 h-8 text-gray-400" />
                              </div>
                              <h3 className="text-lg font-medium text-gray-800 mb-2">
                                No Users Found
                              </h3>
                              <p className="text-gray-500 text-sm">
                                {searchTerm
                                  ? "Try adjusting your search criteria."
                                  : "No users have been registered yet."}
                              </p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((user, index) => (
                          <tr
                            key={`${user.id}_${index}`}
                            className="hover:bg-gray-50/50 transition-colors duration-200"
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex items-center justify-center mr-4 shadow-md">
                                  <span className="text-sm font-semibold text-blue-700">
                                    {(user.name || user.email || "U")
                                      .charAt(0)
                                      .toUpperCase()}
                                  </span>
                                </div>
                                <div>
                                  <div className="text-sm font-semibold text-gray-900">
                                    {user.name}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {user.email}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {user.phone}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                                  user.status
                                )}`}
                              >
                                {getStatusIcon(user.status)}
                                <span className="ml-1 capitalize">
                                  {user.status}
                                </span>
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-700">
                                <div className="font-medium">
                                  Joined: {safeRender(user.joinDate)}
                                </div>
                                <div className="text-gray-500">
                                  Active: {safeRender(user.lastActive)}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => openViewModal(user)}
                                  className="p-2 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors duration-200 group"
                                  title="View Details"
                                >
                                  <Eye className="w-4 h-4 text-blue-600 group-hover:text-blue-800" />
                                </button>
                                <button
                                  onClick={() => openEditModal(user)}
                                  className="p-2 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors duration-200 group"
                                  title="Edit User"
                                >
                                  <Edit className="w-4 h-4 text-orange-600 group-hover:text-orange-800" />
                                </button>
                                <button
                                  onClick={() => openToggleModal(user)}
                                  className={`p-2 rounded-lg transition-colors duration-200 group ${
                                    user.status === "inactive"
                                      ? "bg-green-50 hover:bg-green-100"
                                      : "bg-red-50 hover:bg-red-100"
                                  }`}
                                  title={
                                    user.status === "inactive"
                                      ? "Activate user"
                                      : "Deactivate user"
                                  }
                                >
                                  {user.status === "inactive" ? (
                                    <CheckCircle className="w-4 h-4 text-green-600 group-hover:text-green-800" />
                                  ) : (
                                    <X className="w-4 h-4 text-red-600 group-hover:text-red-800" />
                                  )}
                                </button>
                                <button
                                  onClick={() => openDeleteModal(user)}
                                  className="p-2 bg-red-50 hover:bg-red-100 rounded-lg transition-colors duration-200 group"
                                  title="Delete User"
                                >
                                  <Trash2 className="w-4 h-4 text-red-600 group-hover:text-red-800" />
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
            </>
          )}
          {viewModalOpen && modalUser && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden backdrop-blur-sm">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                      <Eye className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        User Details
                      </h3>
                      <p className="text-blue-100 text-sm">
                        View complete user information
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={closeViewModal}
                    className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors duration-200"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4">
                        <h4 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">
                          Basic Information
                        </h4>
                        <div className="space-y-3">
                          <div>
                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Name
                            </label>
                            <p className="text-sm font-medium text-gray-900 mt-1">
                              {modalUser.name}
                            </p>
                          </div>
                          <div>
                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Email
                            </label>
                            <p className="text-sm font-medium text-gray-900 mt-1">
                              {modalUser.email}
                            </p>
                          </div>
                          <div>
                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Phone
                            </label>
                            <p className="text-sm font-medium text-gray-900 mt-1">
                              {modalUser.phone}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4">
                        <h4 className="text-sm font-semibold text-blue-600 uppercase tracking-wider mb-3">
                          Account Status
                        </h4>
                        <div className="flex items-center">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                              modalUser.status
                            )}`}
                          >
                            {getStatusIcon(modalUser.status)}
                            <span className="ml-2 capitalize">
                              {modalUser.status}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4">
                        <h4 className="text-sm font-semibold text-green-600 uppercase tracking-wider mb-3">
                          Activity Timeline
                        </h4>
                        <div className="space-y-3">
                          <div>
                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Join Date
                            </label>
                            <p className="text-sm font-medium text-gray-900 mt-1">
                              {safeRender(modalUser.joinDate)}
                            </p>
                          </div>
                          <div>
                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Last Active
                            </label>
                            <p className="text-sm font-medium text-gray-900 mt-1">
                              {safeRender(modalUser.lastActive)}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4">
                        <h4 className="text-sm font-semibold text-purple-600 uppercase tracking-wider mb-3">
                          Additional Info
                        </h4>
                        <div className="space-y-3">
                          <div>
                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                              User ID
                            </label>
                            <p className="text-sm font-medium text-gray-900 mt-1 font-mono">
                              {modalUser.id}
                            </p>
                          </div>
                          {modalUser.role && (
                            <div>
                              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Role
                              </label>
                              <p className="text-sm font-medium text-gray-900 mt-1 capitalize">
                                {modalUser.role}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-6 py-4 flex justify-end">
                  <button
                    onClick={closeViewModal}
                    className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors duration-200 font-medium"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Edit Modal */}
          {editModalOpen && editForm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden backdrop-blur-sm">
                <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                      <Edit className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        Edit User
                      </h3>
                      <p className="text-orange-100 text-sm">
                        Update user information
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={closeEditModal}
                    className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors duration-200"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                  <div className="space-y-6">
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4">
                      <h4 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-4">
                        Basic Information
                      </h4>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Name
                          </label>
                          <input
                            value={editForm.name}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                name: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-500 transition-all duration-200 text-gray-700 placeholder-gray-400 shadow-sm hover:shadow-md"
                            placeholder="Enter user name"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email
                          </label>
                          <input
                            value={editForm.email}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                email: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-500 transition-all duration-200 text-gray-700 placeholder-gray-400 shadow-sm hover:shadow-md"
                            placeholder="Enter email address"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Phone
                          </label>
                          <input
                            value={editForm.phone}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                phone: e.target.value,
                              }))
                            }
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-500 transition-all duration-200 text-gray-700 placeholder-gray-400 shadow-sm hover:shadow-md"
                            placeholder="Enter phone number"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3">
                  <button
                    onClick={closeEditModal}
                    className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors duration-200 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="px-6 py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-lg transition-all duration-200 font-medium shadow-md hover:shadow-lg"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {deleteModalOpen && modalUser && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden backdrop-blur-sm">
                <div className="bg-gradient-to-r from-red-500 to-red-600 px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                      <Trash2 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        Delete User
                      </h3>
                      <p className="text-red-100 text-sm">
                        This action cannot be undone
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={closeDeleteModal}
                    className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors duration-200"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6">
                  <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-4 border border-red-200">
                    <div className="flex items-start">
                      <div className="bg-red-500 rounded-full p-2 mr-4">
                        <Trash2 className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-red-800 font-semibold mb-2">
                          Confirm Deletion
                        </h4>
                        <p className="text-red-700 text-sm">
                          Are you sure you want to delete{" "}
                          <span className="font-semibold">
                            {modalUser.name}
                          </span>
                          ? This action cannot be undone and all user data will
                          be permanently removed.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3">
                  <button
                    onClick={closeDeleteModal}
                    className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors duration-200 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmDelete}
                    className="px-6 py-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-lg transition-all duration-200 font-medium shadow-md hover:shadow-lg"
                  >
                    Delete User
                  </button>
                </div>
              </div>
            </div>
          )}
          {/* Activate/Deactivate Confirmation Modal */}
          {toggleModalOpen && toggleUser && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden backdrop-blur-sm">
                <div
                  className={`bg-gradient-to-r px-6 py-4 flex items-center justify-between ${
                    toggleUser.status === "inactive"
                      ? "from-green-500 to-green-600"
                      : "from-red-500 to-red-600"
                  }`}
                >
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                      {toggleUser.status === "inactive" ? (
                        <CheckCircle className="w-5 h-5 text-white" />
                      ) : (
                        <X className="w-5 h-5 text-white" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {toggleUser.status === "inactive"
                          ? "Activate User"
                          : "Deactivate User"}
                      </h3>
                      <p
                        className={`text-sm ${
                          toggleUser.status === "inactive"
                            ? "text-green-100"
                            : "text-red-100"
                        }`}
                      >
                        Confirm user status change
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={closeToggleModal}
                    className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors duration-200"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6">
                  <div
                    className={`bg-gradient-to-br rounded-xl p-4 border ${
                      toggleUser.status === "inactive"
                        ? "from-green-50 to-green-100 border-green-200"
                        : "from-red-50 to-red-100 border-red-200"
                    }`}
                  >
                    <div className="flex items-start">
                      <div
                        className={`rounded-full p-2 mr-4 ${
                          toggleUser.status === "inactive"
                            ? "bg-green-500"
                            : "bg-red-500"
                        }`}
                      >
                        {toggleUser.status === "inactive" ? (
                          <CheckCircle className="w-5 h-5 text-white" />
                        ) : (
                          <X className="w-5 h-5 text-white" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h4
                          className={`font-semibold mb-2 ${
                            toggleUser.status === "inactive"
                              ? "text-green-800"
                              : "text-red-800"
                          }`}
                        >
                          Confirm Action
                        </h4>
                        <p
                          className={`text-sm ${
                            toggleUser.status === "inactive"
                              ? "text-green-700"
                              : "text-red-700"
                          }`}
                        >
                          Are you sure you want to{" "}
                          <span className="font-semibold">
                            {toggleUser.status === "inactive"
                              ? "activate"
                              : "deactivate"}
                          </span>{" "}
                          <span className="font-semibold">
                            {toggleUser.name}
                          </span>
                          ?
                          {toggleUser.status === "inactive"
                            ? " The user will regain access to their account."
                            : " The user will lose access to their account."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3">
                  <button
                    onClick={closeToggleModal}
                    className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors duration-200 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmToggle}
                    className={`px-6 py-2 text-white rounded-lg transition-all duration-200 font-medium shadow-md hover:shadow-lg ${
                      toggleUser.status === "inactive"
                        ? "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                        : "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
                    }`}
                  >
                    {toggleUser.status === "inactive"
                      ? "Activate User"
                      : "Deactivate User"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
