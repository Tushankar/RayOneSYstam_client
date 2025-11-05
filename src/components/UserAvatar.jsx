import React from "react";
import { User } from "lucide-react";

/**
 * UserAvatar Component
 * Displays user avatar with fallback to initials or icon
 */
const UserAvatar = ({
  user,
  size = "md",
  showName = false,
  showEmail = false,
  showRole = false,
  className = "",
}) => {
  const sizeClasses = {
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: "w-10 h-10",
    xl: "w-12 h-12",
  };

  const textSizeClasses = {
    sm: "text-xs",
    md: "text-xs",
    lg: "text-sm",
    xl: "text-sm",
  };

  const iconSizeClasses = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-5 h-5",
    xl: "w-6 h-6",
  };

  // Get user initials
  const getInitials = (name) => {
    if (!name) return "";
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const userName = user?.name || user?.displayName || "";
  const userEmail = user?.email || "";
  const userRole = user?.role || "user";
  const initials = getInitials(userName);

  if (showName || showEmail || showRole) {
    return (
      <div className={`flex items-center space-x-3 ${className}`}>
        <div
          className={`${sizeClasses[size]} bg-gradient-to-r from-orange-400 to-orange-600 rounded-full flex items-center justify-center flex-shrink-0`}
        >
          {initials ? (
            <span className={`text-white font-medium ${textSizeClasses[size]}`}>
              {initials}
            </span>
          ) : (
            <User className={`text-white ${iconSizeClasses[size]}`} />
          )}
        </div>
        <div className="flex-1 min-w-0">
          {showName && (
            <p
              className={`font-medium text-gray-700 truncate ${textSizeClasses[size]}`}
            >
              {userName || "User"}
            </p>
          )}
          {showEmail && (
            <p
              className={`text-gray-500 truncate ${
                size === "sm" ? "text-xs" : "text-xs"
              }`}
            >
              {userEmail}
            </p>
          )}
          {showRole && (
            <p
              className={`text-orange-600 capitalize font-medium ${
                size === "sm" ? "text-xs" : "text-xs"
              }`}
            >
              {userRole}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${sizeClasses[size]} bg-gradient-to-r from-orange-400 to-orange-600 rounded-full flex items-center justify-center ${className}`}
    >
      {initials ? (
        <span className={`text-white font-medium ${textSizeClasses[size]}`}>
          {initials}
        </span>
      ) : (
        <User className={`text-white ${iconSizeClasses[size]}`} />
      )}
    </div>
  );
};

export default UserAvatar;
