import React, { useState } from "react";
import {
  Shield,
  CreditCard,
  User,
  LogOut,
  X,
  BookOpen,
  Building2,
  Library,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../src/contexts/AuthContext.jsx";
import UserAvatar from "../../src/components/UserAvatar.jsx";
import LogoutModal from "./LogoutModal";

const Sidebar = ({
  sidebarOpen,
  setSidebarOpen,
  activeItem = "KYC Verification",
  userStage = "kyc",
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  // fallback to localStorage if parent didn't pass userStage
  if (!userStage) userStage = localStorage.getItem("userStage") || "kyc";
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleNavigation = (label) => {
    // Close mobile sidebar when navigating
    setSidebarOpen(false);

    switch (label) {
      case "KYC Verification":
        navigate("/dashboard/kyc");
        break;
      case "Business Manual Generator":
        navigate("/dashboard/business-manual");
        break;
      case "Business Manual Library":
        navigate("/dashboard/business-manual-library");
        break;
      case "Business Setup Guide":
        navigate("/dashboard/business-setup-guide");
        break;
      case "Subscribe":
        // Handle subscription navigation
        break;
      case "Profile":
        navigate("/dashboard/profile");
        break;
      // removed Settings navigation
      default:
        break;
    }
  };
  // Dynamic logo items based on user stage
  const getSidebarItems = () => {
    const profileAndSettings = [
      { icon: User, label: "Profile", active: activeItem === "Profile" },
    ];

    switch (userStage) {
      case "kyc":
        return [
          {
            icon: Shield,
            label: "KYC Verification",
            active: activeItem === "KYC Verification",
          },
        ];
      case "subscribe":
        return [
          {
            icon: Shield,
            label: "KYC Verification",
            active: activeItem === "KYC Verification",
          },
          {
            icon: CreditCard,
            label: "Subscribe",
            active: activeItem === "Subscribe",
          },
        ];
      case "complete":
        return [
          {
            icon: BookOpen,
            label: "Business Manual Generator",
            active: activeItem === "Business Manual Generator",
          },
          {
            icon: Library,
            label: "Business Manual Library",
            active: activeItem === "Business Manual Library",
          },
          {
            icon: Building2,
            label: "Business Setup Guide",
            active: activeItem === "Business Setup Guide",
          },
          ...profileAndSettings,
        ];
      default:
        return [
          {
            icon: Shield,
            label: "KYC Verification",
            active: activeItem === "KYC Verification",
          },
          ...profileAndSettings,
        ];
    }
  };

  const sidebarItems = getSidebarItems();

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-orange-200 via-white to-green-200 shadow-lg transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center">
              <img
                src="/logoPng.png"
                alt="rayOne logo"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-green-600 bg-clip-text text-transparent tracking-wide">
              rayOne
            </span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex flex-col h-[calc(100vh-4rem)]">
          <nav className="flex-1 mt-6 px-3 overflow-y-auto">
            {sidebarItems.map((item, index) => (
              <button
                key={index}
                onClick={() => handleNavigation(item.label)}
                className={`flex items-center w-full px-3 py-3 text-sm font-medium rounded-lg mb-1 transition-colors ${
                  item.active
                    ? "bg-gradient-to-r from-orange-400 to-orange-600 text-white"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="p-3 border-t border-gray-200">
            {/* User Info Section */}
            <div className="mb-3 p-3 bg-white/60 rounded-lg border border-gray-200">
              <UserAvatar
                user={user}
                size="lg"
                showName={true}
                showEmail={true}
                showRole={true}
                className="w-full"
              />
            </div>

            {/* Logout Button */}
            {/* Logout Button */}
            <button
              onClick={() => setShowLogoutModal(true)}
              className="w-full flex items-center space-x-3 px-3 py-2 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors group"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>

          <LogoutModal
            showModal={showLogoutModal}
            setShowModal={setShowLogoutModal}
          />
        </div>
      </div>
    </>
  );
};

export default Sidebar;
