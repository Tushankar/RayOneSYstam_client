import React, { useState } from "react";
import { Menu, Search, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "../../src/contexts/AuthContext.jsx";
import UserAvatar from "../../src/components/UserAvatar.jsx";
import LogoutModal from "./LogoutModal";

const Header = ({ sidebarOpen, setSidebarOpen, title = "Dashboard" }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const { user } = useAuth();

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-64 z-40 bg-gradient-to-r from-orange-200 via-white to-green-200 shadow-sm border-b border-gray-200 h-16 flex items-center justify-between px-6">
      <div className="flex items-center">
        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden text-gray-500 hover:text-gray-700 mr-4"
        >
          <Menu className="w-6 h-6" />
        </button>
        <h1 className="text-2xl font-semibold text-gray-800">{title}</h1>
      </div>

      <div className="flex items-center space-x-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search..."
            className="pl-10 pr-4 py-2 bg-white/80 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 text-sm"
          />
        </div>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center space-x-2 bg-white/80 hover:bg-white/90 border border-gray-200 rounded-full px-3 py-2 transition-all duration-200 hover:shadow-md"
          >
            <UserAvatar user={user} size="md" />
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-gray-700">
                {user?.name || user?.displayName || "User"}
              </p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-700">
                  {user?.name || user?.displayName || "User"}
                </p>
                <p className="text-xs text-gray-500">{user?.email}</p>
                <p className="text-xs text-gray-400 capitalize">
                  {user?.role || "User"}
                </p>
              </div>

              <button
                onClick={() => {
                  setShowLogoutModal(true);
                  setShowDropdown(false);
                }}
                className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100 flex items-center transition-colors"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Click outside to close dropdown */}
      {showDropdown && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => setShowDropdown(false)}
        />
      )}

      <LogoutModal
        showModal={showLogoutModal}
        setShowModal={setShowLogoutModal}
      />
    </header>
  );
};

export default Header;
