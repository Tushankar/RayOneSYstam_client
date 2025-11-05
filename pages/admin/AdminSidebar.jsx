import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../src/contexts/AuthContext.jsx";
import {
  LayoutDashboard,
  Users,
  FileText,
  Package,
  User,
  Mail,
  Bell,
  Store,
  Briefcase,
  Star,
  X,
  LogOut,
} from "lucide-react";

const AdminSidebar = ({ sidebarOpen, setSidebarOpen, activeItem }) => {
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const { signOut } = useAuth();
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
    { name: "Members", icon: Users, path: "/admin/users" },
    { name: "Subscribers", icon: Mail, path: "/admin/subscribers" },
    { name: "Reviews", icon: Star, path: "/admin/reviews" },
    { name: "KYC Documents", icon: FileText, path: "/admin/kyc" },
    {
      name: "Pre-Qualifications",
      icon: FileText,
      path: "/admin/prequalifications",
    },
    { name: "Store Requests", icon: Store, path: "/admin/store-requests" },
    {
      name: "Expert Requests",
      icon: Briefcase,
      path: "/admin/expert-requests",
    },
    {
      name: "Automation",
      icon: Bell,
      path: "/admin/not-booked-automation",
    },
    { name: "Packages", icon: Package, path: "/admin/packages" },
    { name: "Profile", icon: User, path: "/admin/profile" },
  ];

  const handleNavigation = (path) => {
    navigate(path);
    setSidebarOpen(false);
  };

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-60 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-2xl transform transition-all duration-300 ease-in-out lg:translate-x-0 lg:fixed lg:inset-y-0 flex flex-col backdrop-blur-sm bg-white/95 border-r border-gray-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      >
        <div className="flex items-center justify-between h-14 sm:h-16 px-4 sm:px-6 border-b border-gray-200 bg-gradient-to-r from-white to-gray-50">
          <div className="flex items-center min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl overflow-hidden mr-2 sm:mr-3 shadow-md ring-2 ring-orange-100 flex-shrink-0">
              <img
                src="/logoPng.png"
                alt="rayOne logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <span className="text-lg sm:text-xl font-bold text-gray-800 truncate block">
                Admin Panel
              </span>
              <p className="text-xs text-gray-500 -mt-1 truncate">
                Management Dashboard
              </p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all duration-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-6 sm:mt-8 px-3 sm:px-4 flex-1 flex flex-col">
          <div className="space-y-1 sm:space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeItem === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => handleNavigation(item.path)}
                  className={`w-full flex items-center px-3 sm:px-4 py-2.5 sm:py-3 text-sm font-medium rounded-xl transition-all duration-200 group relative overflow-hidden ${
                    isActive
                      ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg transform scale-[1.02]"
                      : "text-gray-600 hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 hover:text-gray-900 hover:shadow-md hover:transform hover:scale-[1.01]"
                  }`}
                >
                  <div
                    className={`absolute inset-0 bg-gradient-to-r from-orange-400/20 to-orange-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-xl ${
                      isActive ? "opacity-100" : ""
                    }`}
                  ></div>
                  <Icon
                    className={`mr-3 sm:mr-4 h-4 w-4 sm:h-5 sm:w-5 relative z-10 transition-colors duration-200 flex-shrink-0 ${
                      isActive
                        ? "text-white"
                        : "text-gray-400 group-hover:text-orange-500"
                    }`}
                  />
                  <span className="relative z-10 text-sm sm:text-base truncate">
                    {item.name}
                  </span>
                  {isActive && (
                    <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-white rounded-l-full"></div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Logout Button */}
          <div className="mt-auto mb-4 sm:mb-6">
            <button
              onClick={() => setShowLogoutModal(true)}
              className="w-full flex items-center px-3 sm:px-4 py-2.5 sm:py-3 text-sm font-medium rounded-xl transition-all duration-200 group relative overflow-hidden text-red-600 hover:bg-gradient-to-r hover:from-red-50 hover:to-red-100 hover:text-red-700 hover:shadow-md hover:transform hover:scale-[1.01]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-red-400/20 to-red-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-xl"></div>
              <LogOut className="mr-3 sm:mr-4 h-4 w-4 sm:h-5 sm:w-5 relative z-10 text-red-500 group-hover:text-red-600 flex-shrink-0" />
              <span className="relative z-10 text-sm sm:text-base">Logout</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Logout Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full transform transition-all duration-300 scale-100">
            <div className="p-8">
              <div className="flex items-center justify-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-red-100 to-red-200 rounded-2xl flex items-center justify-center shadow-lg">
                  <LogOut className="w-8 h-8 text-red-600" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3 text-center">
                Confirm Logout
              </h3>
              <p className="text-gray-600 mb-8 text-center leading-relaxed">
                Are you sure you want to logout from the admin panel? You'll
                need to sign in again to continue.
              </p>

              <div className="flex space-x-4">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 px-6 py-3 rounded-xl font-medium transition-all duration-200 transform hover:scale-105 shadow-sm hover:shadow-md"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    setShowLogoutModal(false);
                    try {
                      await signOut();
                    } catch (err) {
                      console.warn("Sign out failed", err);
                      // still redirect to login page
                    }
                    navigate("/admin");
                  }}
                  className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminSidebar;
