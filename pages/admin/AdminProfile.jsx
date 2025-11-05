import React, { useState, useEffect } from "react";
import { User, Save, Shield } from "lucide-react";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import { UserService } from "../../src/services/apiService.js";
import { useAuth } from "../../src/contexts/AuthContext.jsx";

const AdminProfile = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [profileData, setProfileData] = useState({
    fullName: "Admin User",
    email: "admin@rayOne.com",
    phoneNumber: "+1 555-0123",
    role: "System Administrator",
    joinDate: "2024-01-01",
    lastLogin: "2024-01-20 10:30 AM",
    permissions: [
      "User Management",
      "KYC Review",
      "Package Management",
      "System Settings",
    ],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { setExternalUser } = useAuth();

  const [editData, setEditData] = useState(profileData);

  const handleSave = async () => {
    setLoading(true);
    setError("");
    try {
      // If the profile has an id, try to persist the changes to the backend
      const id = profileData.id || profileData._id;
      if (id) {
        const updatePayload = {
          name: editData.fullName,
          email: editData.email,
          role: editData.role,
        };
        const res = await UserService.updateUser(id, updatePayload);
        if (res && res.success) {
          const updated = res.user || res.data || updatePayload;
          const normalized = {
            ...profileData,
            fullName: updated.name || editData.fullName,
            email: updated.email || editData.email,
            phoneNumber: updated.phone || editData.phoneNumber,
            role: updated.role || editData.role,
          };
          setProfileData(normalized);
          // persist minimal admin_user in localStorage so other parts of app can read it
          try {
            const stored = JSON.parse(
              localStorage.getItem("admin_user") || "{}"
            );
            const merged = { ...stored, ...normalized, id: id };
            localStorage.setItem("admin_user", JSON.stringify(merged));
            try {
              setExternalUser(merged);
            } catch (e) {
              /* ignore */
            }
          } catch (e) {
            localStorage.setItem(
              "admin_user",
              JSON.stringify({ ...normalized, id })
            );
          }
        } else {
          setError(res?.error || "Failed to update profile");
        }
      } else {
        // No id - just update local state
        setProfileData(editData);
        try {
          localStorage.setItem("admin_user", JSON.stringify(editData));
        } catch (e) {}
      }

      setIsEditing(false);
    } catch (err) {
      console.error("Save profile failed", err);
      setError(err.message || "Save failed");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setEditData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // expose simple edit/cancel handlers in case header or other JSX references them
  const handleEdit = () => {
    setIsEditing(true);
    setEditData(profileData);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData(profileData);
  };

  // small date formatter
  const formatDate = (value) => {
    if (!value) return "";
    try {
      // Firestore Timestamp object with toDate()
      if (typeof value === "object") {
        if (typeof value.toDate === "function") {
          const d = value.toDate();
          if (!isNaN(d)) return d.toISOString().split("T")[0];
        }
        // Raw Firestore-like object {_seconds, _nanoseconds}
        if (typeof value._seconds === "number") {
          const d = new Date(value._seconds * 1000);
          if (!isNaN(d)) return d.toISOString().split("T")[0];
        }
        // Some APIs use seconds
        if (typeof value.seconds === "number") {
          const d = new Date(value.seconds * 1000);
          if (!isNaN(d)) return d.toISOString().split("T")[0];
        }
        // fallback: try Date constructor on object
        const maybe = new Date(value);
        if (!isNaN(maybe)) return maybe.toISOString().split("T")[0];
        return "";
      }

      const d = new Date(value);
      if (isNaN(d)) return "";
      return d.toISOString().split("T")[0];
    } catch (e) {
      return "";
    }
  };

  // Load admin profile from localStorage on mount (or optionally fetch)
  useEffect(() => {
    try {
      const raw = localStorage.getItem("admin_user");
      if (raw) {
        const parsed = JSON.parse(raw);
        const mapped = {
          id: parsed.id || parsed._id || parsed.uid || parsed.userId,
          fullName:
            parsed.name ||
            parsed.fullName ||
            parsed.displayName ||
            "Admin User",
          email: parsed.email || "admin@rayOne.com",
          phoneNumber: parsed.phone || parsed.phoneNumber || "",
          role: parsed.role || "System Administrator",
          joinDate: formatDate(parsed.createdAt || parsed.joinDate),
          lastLogin: formatDate(
            parsed.lastLogin || parsed.last_sign_in_time || parsed.lastLogin
          ),
          permissions: parsed.permissions || profileData.permissions,
        };
        setProfileData(mapped);
        setEditData(mapped);
      }
    } catch (e) {
      console.warn("Failed to load admin_user from localStorage", e);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex w-full">
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeItem="Profile"
      />

      <div className="flex-1 lg:ml-64 min-w-0">
        <AdminHeader
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="Admin Profile"
        />

        <div className="pt-20 sm:pt-24 px-4 sm:px-6 lg:px-8 py-6">
          <div className="w-full space-y-6">
            {/* Profile Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-orange-400 to-orange-600 px-6 py-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-6">
                      <Shield className="w-10 h-10 text-white" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold text-white">
                        {profileData.fullName}
                      </h1>
                      <p className="text-orange-100">{profileData.email}</p>
                      <div className="flex items-center mt-2">
                        <span className="bg-white bg-opacity-20 text-white px-3 py-1 rounded-full text-sm font-medium">
                          {profileData.role}
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* Edit button removed */}
                </div>
              </div>
            </div>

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
                    className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-all flex items-center"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                    />
                  ) : (
                    <p className="text-gray-800 py-2">{profileData.fullName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-2">
                    Email Address
                  </label>
                  {isEditing ? (
                    <input
                      type="email"
                      value={editData.email}
                      onChange={(e) =>
                        handleInputChange("email", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    />
                  ) : (
                    <p className="text-gray-800 py-2">{profileData.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-2">
                    Join Date
                  </label>
                  <p className="text-gray-800 py-2">
                    {profileData.joinDate || ""}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-2">
                    Role
                  </label>
                  <p className="text-gray-800 py-2">{profileData.role}</p>
                </div>
              </div>
            </div>

            {/* Account Information removed per request */}

            {/* Permissions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                <Shield className="w-5 h-5 mr-2 text-orange-600" />
                Permissions
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {profileData.permissions.map((permission, index) => (
                  <div
                    key={index}
                    className="flex items-center p-3 bg-green-50 rounded-lg"
                  >
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                    <span className="text-gray-700">{permission}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
