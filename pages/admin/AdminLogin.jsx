import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, User, Shield } from "lucide-react";
import { useAuth } from "../../src/contexts/AuthContext.jsx";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { setExternalUser } = useAuth();

  const handleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL;
      const res = await fetch(`${apiUrl}/users/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        setLoading(false);
        return;
      }

      // Save token and minimal user info
      if (data.token) {
        localStorage.setItem("admin_token", data.token);
      }
      if (data.user) {
        localStorage.setItem("admin_user", JSON.stringify(data.user));
        // Inform app-level auth state about admin user
        try {
          setExternalUser(data.user);
        } catch (err) {
          console.warn("Failed to set external user:", err);
        }
      }

      setLoading(false);
      navigate("/admin/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      setError("Network error");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-200 via-white to-green-200 flex items-center justify-center p-4">
      <div className="flex flex-col md:flex-row max-w-5xl w-full bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden h-auto md:h-[650px]">
        {/* Left side - Admin Login Form */}
        <div className="w-full md:w-1/2 p-4 md:p-6 flex flex-col justify-center bg-gradient-to-b from-white/95 to-gray-50/95 min-h-0 overflow-y-auto">
          <div className="max-w-sm sm:max-w-md mx-auto w-full px-2 md:px-0 lg:max-w-sm">
            <div className="text-center mb-6">
              <div className="w-12 h-12 md:w-16 md:h-16 rounded-lg overflow-hidden mx-auto mb-3 flex items-center justify-center">
                <img
                  src="/logoPng.png"
                  alt="rayOne logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <h2 className="text-lg md:text-xl lg:text-xl font-bold text-gray-800 mb-1">
                Admin Portal
              </h2>
              <p className="text-gray-600 text-xs">
                Secure administrative access
              </p>
            </div>

            {/* Username Field */}
            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter admin username"
                  className="w-full pl-8 pr-3 py-3 md:py-2 bg-gray-100/80 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400 transition-all duration-200 text-gray-700 placeholder-gray-500 text-sm"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-3 pr-8 py-3 md:py-2 bg-gray-100/80 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition-all duration-200 text-gray-700 placeholder-gray-500 text-sm touch-manipulation"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-3 h-3" />
                  ) : (
                    <Eye className="w-3 h-3" />
                  )}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full py-3 md:py-2 rounded-lg font-semibold transition-all duration-200 transform hover:scale-[1.01] shadow-lg hover:shadow-xl mb-3 text-base md:text-sm bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700"
            >
              {loading ? "Signing in..." : "Admin Sign In"}
            </button>

            {error && (
              <div className="text-center text-sm text-red-600 mt-2">
                {error}
              </div>
            )}

            {/* Forgot Password */}
            <div className="text-center mb-4">
              <button
                onClick={() => console.log("Forgot password clicked")}
                className="text-xs text-orange-600 hover:text-orange-700 hover:underline transition-colors"
              >
                Forgot Password?
              </button>
            </div>

            {/* Additional Info */}
            <div className="text-center space-y-2">
              <p className="text-xs text-gray-500">Authorized personnel only</p>
              <p className="text-xs text-gray-400">
                All activities are monitored and logged
              </p>
            </div>
          </div>
        </div>

        {/* Right side - Admin Image Section */}
        <div className="hidden md:block w-1/2 relative overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1557754897-ca12c5049d83?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTF8fGFkbWlufGVufDB8fDB8fHww"
              alt="Admin Dashboard"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-orange-400/20 via-yellow-400/10 to-green-400/20"></div>
            <div className="absolute inset-0 bg-black/5"></div>
          </div>

          <div className="absolute inset-0 flex flex-col justify-between p-6 z-10">
            <div className="text-right">
              <div className="inline-block bg-white/20 backdrop-blur-md rounded-xl px-4 py-2 border border-white/30">
                <h1 className="text-2xl font-bold text-white">Admin Access</h1>
              </div>
            </div>

            <div className="text-center text-white">
              <div className="bg-white/15 backdrop-blur-md rounded-2xl px-6 py-4 border border-white/25">
                <h3 className="text-xl font-bold mb-2">Secure Management</h3>
                <p className="text-white/90 text-sm">
                  Administrative control panel
                </p>
              </div>
            </div>

            <div className="flex justify-between items-end">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-white/60 rounded-full"></div>
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <div className="w-2 h-2 bg-white/60 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
