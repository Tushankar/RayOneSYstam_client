import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  X,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { useAuth } from "../../src/contexts/AuthContext.jsx";
import { useToast } from "../../src/contexts/ToastContext.jsx";
import AuthService from "../../src/services/authService.js";

export default function LoginPage({ defaultIsLogin = true }) {
  const navigate = useNavigate();
  const {
    signIn,
    signUp,
    resetPassword,
    loading,
    error,
    clearError,
    isAuthenticated,
    userStage,
    stageValidated,
  } = useAuth();

  const { showToast } = useToast();

  const [isLogin, setIsLogin] = useState(defaultIsLogin);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordRequirements, setPasswordRequirements] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
  });
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [localError, setLocalError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if already authenticated - wait for stage validation
  useEffect(() => {
    if (isAuthenticated && stageValidated) {
      if (userStage === "complete") {
        // If a generated manual exists in sessionStorage, send user to the
        // Business Setup Guide first so they can view/edit their generated manual.
        const storedManual =
          typeof window !== "undefined" &&
          sessionStorage.getItem("business_manual_response");
        if (storedManual) {
          navigate("/dashboard/business-setup-guide");
        } else {
          navigate("/dashboard/business-manual");
        }
      } else {
        navigate("/dashboard/kyc");
      }
    }
  }, [isAuthenticated, stageValidated, userStage, navigate]);

  // Clear errors when switching between login/signup
  useEffect(() => {
    setLocalError("");
    setSuccessMessage("");
    clearError();
  }, [isLogin, clearError]);

  const validateForm = () => {
    setLocalError("");

    if (!email.trim()) {
      setLocalError("Email is required");
      return false;
    }

    if (!AuthService.validateEmail(email)) {
      setLocalError("Please enter a valid email address");
      return false;
    }

    if (!password.trim()) {
      setLocalError("Password is required");
      return false;
    }

    if (!isLogin) {
      if (!fullName.trim()) {
        setLocalError("Full name is required");
        return false;
      }

      if (password !== confirmPassword) {
        setLocalError("Passwords do not match");
        return false;
      }

      const passwordValidation = AuthService.validatePassword(password);
      if (!passwordValidation.isValid) {
        setLocalError("Please meet all password requirements");
        return false;
      }

      if (!agreeToTerms) {
        setLocalError("Please agree to the Terms and Conditions");
        return false;
      }
    }

    return true;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    setLocalError("");

    try {
      const result = await signIn(email, password);

      if (result.success) {
        setSuccessMessage("Login successful! Redirecting...");
        // Remove manual redirect - let the useEffect handle it based on userStage
        // The redirect will happen automatically after stage validation
      } else {
        // Friendly toasts for common auth errors
        if (result.error && result.error.includes("wrong-password")) {
          showToast("Email and password don't match.", "error");
        } else if (result.error && result.error.includes("user-not-found")) {
          showToast("No account found. Please create an account.", "error");
          // Optionally switch to sign up view
          setTimeout(() => setIsLogin(false), 800);
        } else {
          showToast(result.error || "Failed to login", "error");
        }
        setLocalError(result.error);
      }
    } catch (error) {
      setLocalError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    setLocalError("");

    try {
      const result = await signUp(email, password, fullName);

      if (result.success) {
        // Show verification message and instruct user to verify email
        const msg =
          result.message ||
          "Account created. A verification email has been sent. Please verify your email before logging in.";
        setSuccessMessage(msg);
        showToast(msg, "info");
        // Do not auto-redirect — user must verify their email first
      } else {
        setLocalError(result.error);
        showToast(result.error || "Failed to create account", "error");
      }
    } catch (error) {
      setLocalError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendReset = async () => {
    if (!forgotEmail.trim()) {
      setLocalError("Please enter your email address");
      return;
    }

    if (!AuthService.validateEmail(forgotEmail)) {
      setLocalError("Please enter a valid email address");
      return;
    }

    setIsSubmitting(true);
    setLocalError("");

    try {
      const result = await resetPassword(forgotEmail);

      if (result.success) {
        setSuccessMessage("Password reset email sent! Check your inbox.");
        setForgotOpen(false);
        setForgotEmail("");
      } else {
        setLocalError(result.error);
      }
    } catch (error) {
      setLocalError("Failed to send reset email. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSocialLogin = (provider) => {
    setLocalError("Social login will be available soon!");
  };

  const checkPasswordRequirements = (pwd) => {
    const validation = AuthService.validatePassword(pwd);
    setPasswordRequirements(validation.requirements);
  };

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    if (!isLogin) {
      checkPasswordRequirements(newPassword);
    }
  };

  const displayError = localError || error;

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-200 via-white to-green-200 flex items-center justify-center p-4">
      <div className="flex flex-col md:flex-row max-w-5xl w-full bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden h-auto md:h-[650px]">
        {/* Left side - Login Form */}
        <div className="w-full md:w-1/2 p-4 md:p-6 flex flex-col justify-center bg-gradient-to-b from-white/95 to-gray-50/95 min-h-0 overflow-y-auto scrollbar-hide">
          <div className="max-w-sm sm:max-w-md lg:max-w-sm mx-auto w-full px-2 md:px-0">
            <div className="text-center mb-6">
              {isLogin && (
                <div className="w-12 h-12 md:w-16 md:h-16 rounded-lg overflow-hidden mx-auto mb-3 bg-white flex items-center justify-center">
                  <img
                    src="/logoPng.png"
                    alt="rayOne logo"
                    className="w-full h-full object-contain"
                  />
                </div>
              )}
              <h2 className="text-lg md:text-xl font-bold text-gray-800 mb-1">
                {isLogin ? "Welcome Back" : "Create Account"}
              </h2>
              <p className="text-gray-600 text-xs">
                {isLogin
                  ? "Sign in to continue to your account"
                  : "Sign up to get started"}
              </p>
            </div>

            {/* Error/Success Messages */}
            {displayError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center">
                <AlertCircle className="w-4 h-4 text-red-500 mr-2 flex-shrink-0" />
                <span className="text-red-700 text-xs">{displayError}</span>
              </div>
            )}

            {successMessage && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                <span className="text-green-700 text-xs">{successMessage}</span>
              </div>
            )}

            {/* Full Name Field - Only for Sign Up */}
            {!isLogin && (
              <div className="mb-3">
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full pl-8 pr-3 py-2 bg-gray-100/80 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400 transition-all duration-200 text-gray-700 placeholder-gray-500 text-sm"
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full pl-8 pr-3 py-3 md:py-2 bg-gray-100/80 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition-all duration-200 text-gray-700 placeholder-gray-500 text-sm touch-manipulation"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="mb-2">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                {isLogin ? "Password" : "Create Password"}
              </label>
              <div className="relative">
                <Lock className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={handlePasswordChange}
                  placeholder={
                    isLogin ? "Enter your password" : "Create a strong password"
                  }
                  className="w-full pl-8 pr-8 py-3 md:py-2 bg-gray-100/80 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition-all duration-200 text-gray-700 placeholder-gray-500 text-sm touch-manipulation"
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

            {/* Confirm Password Field - Only for Sign Up */}
            {!isLogin && (
              <div className="mb-3">
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full pl-8 pr-8 py-3 md:py-2 bg-gray-100/80 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition-all duration-200 text-gray-700 placeholder-gray-500 text-sm touch-manipulation"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-3 h-3" />
                    ) : (
                      <Eye className="w-3 h-3" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Password Requirements - Only for Sign Up */}
            {!isLogin && (
              <div className="mb-3">
                <h4 className="text-xs font-medium text-orange-600 mb-2">
                  Password Requirements
                </h4>
                <div className="space-y-1">
                  <div className="flex items-center text-xs text-gray-600">
                    <div
                      className={`w-3 h-3 rounded-full border mr-2 flex items-center justify-center ${
                        passwordRequirements.length
                          ? "bg-green-500 border-green-500"
                          : "border-gray-300"
                      }`}
                    >
                      {passwordRequirements.length && (
                        <span className="text-white text-xs">✓</span>
                      )}
                    </div>
                    At least 8 characters
                  </div>
                  <div className="flex items-center text-xs text-gray-600">
                    <div
                      className={`w-3 h-3 rounded-full border mr-2 flex items-center justify-center ${
                        passwordRequirements.uppercase
                          ? "bg-green-500 border-green-500"
                          : "border-gray-300"
                      }`}
                    >
                      {passwordRequirements.uppercase && (
                        <span className="text-white text-xs">✓</span>
                      )}
                    </div>
                    Contains uppercase letter
                  </div>
                  <div className="flex items-center text-xs text-gray-600">
                    <div
                      className={`w-3 h-3 rounded-full border mr-2 flex items-center justify-center ${
                        passwordRequirements.lowercase
                          ? "bg-green-500 border-green-500"
                          : "border-gray-300"
                      }`}
                    >
                      {passwordRequirements.lowercase && (
                        <span className="text-white text-xs">✓</span>
                      )}
                    </div>
                    Contains lowercase letter
                  </div>
                  <div className="flex items-center text-xs text-gray-600">
                    <div
                      className={`w-3 h-3 rounded-full border mr-2 flex items-center justify-center ${
                        passwordRequirements.number
                          ? "bg-green-500 border-green-500"
                          : "border-gray-300"
                      }`}
                    >
                      {passwordRequirements.number && (
                        <span className="text-white text-xs">✓</span>
                      )}
                    </div>
                    Contains number
                  </div>
                </div>
              </div>
            )}

            {/* Terms Agreement - Only for Sign Up */}
            {!isLogin && (
              <div className="mb-3">
                <label className="flex items-start text-xs text-gray-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreeToTerms}
                    onChange={(e) => setAgreeToTerms(e.target.checked)}
                    className="mt-0.5 mr-2 w-3 h-3 text-orange-600 bg-gray-100 border-gray-300 rounded focus:ring-orange-500 focus:ring-1"
                  />
                  <span>
                    I agree to the{" "}
                    <button
                      type="button"
                      onClick={() => navigate("/legal-compliance")}
                      className="text-orange-600 hover:text-orange-700 underline"
                    >
                      Terms and Conditions
                    </button>{" "}
                    and{" "}
                    <button
                      type="button"
                      onClick={() => navigate("/legal-compliance")}
                      className="text-orange-600 hover:text-orange-700 underline"
                    >
                      Privacy Policy
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/legal-compliance")}
                      className="ml-2 text-xs text-blue-400 hover:text-blue-500 underline"
                    >
                      View
                    </button>
                  </span>
                </label>
              </div>
            )}

            {/* Forgot Password - Only for Login */}
            {isLogin && (
              <div className="mb-4 text-right">
                <button
                  onClick={() => setForgotOpen(true)}
                  className="text-xs text-orange-600 hover:text-orange-700 font-medium transition-colors"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            {/* Login/SignUp Button */}
            <button
              onClick={isLogin ? handleLogin : handleSignUp}
              disabled={isSubmitting || loading || (!isLogin && !agreeToTerms)}
              className={`w-full py-3 md:py-2 rounded-lg font-semibold transition-all duration-200 transform hover:scale-[1.01] shadow-lg hover:shadow-xl mb-4 text-base md:text-sm disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none ${
                isLogin
                  ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700"
                  : "bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700"
              }`}
            >
              {isSubmitting || loading ? (
                <div className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  {isLogin ? "Signing In..." : "Creating Account..."}
                </div>
              ) : isLogin ? (
                "Sign In"
              ) : (
                "Create Account"
              )}
            </button>

            {/* Divider */}
            <div className="flex items-center mb-4">
              <div className="flex-1 border-t border-gray-300"></div>
              <span className="px-3 text-xs text-gray-500 font-medium">OR</span>
              <div className="flex-1 border-t border-gray-300"></div>
            </div>

            {/* Social Login Buttons */}
            <div className="flex justify-center space-x-2 mb-4">
              <button
                onClick={() => handleSocialLogin("google")}
                className="flex items-center justify-center px-3 py-2 sm:px-4 sm:py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 transform hover:scale-105 shadow-sm text-xs sm:text-sm font-medium text-gray-700"
              >
                <svg className="w-3 h-3 mr-1" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Google
              </button>
              <button
                onClick={() => handleSocialLogin("facebook")}
                className="flex items-center justify-center px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 transform hover:scale-105 shadow-sm text-xs font-medium text-gray-700"
              >
                <svg
                  className="w-3 h-3 mr-1 text-blue-600"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                Facebook
              </button>
            </div>

            {/* Sign Up/Login Link */}
            <div className="text-center">
              <span className="text-xs text-gray-600">
                {isLogin
                  ? "Don't have an account? "
                  : "Already have an account? "}
              </span>
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-xs text-orange-600 hover:text-orange-700 font-semibold transition-colors"
              >
                {isLogin ? "Sign Up" : "Sign In"}
              </button>
            </div>
          </div>
        </div>

        {/* Right side - Enhanced Image Section */}
        <div className="hidden md:block w-1/2 relative overflow-hidden">
          {/* Background Image with overlay */}
          <div className="absolute inset-0">
            <img
              src="https://previews.123rf.com/images/vectorideas/vectorideas2411/vectorideas241100032/243287515-business-goal-celebrating-celebrating-success-and-victory-concept-of-win-achievement-and-luck.jpg"
              alt="Business Success Celebration"
              className="w-full h-full object-cover"
            />
            {/* Gradient overlay for better contrast */}
            <div className="absolute inset-0 bg-gradient-to-br from-orange-400/20 via-yellow-400/10 to-green-400/20"></div>
            <div className="absolute inset-0 bg-black/5"></div>
          </div>

          {/* Content overlay */}
          <div className="absolute inset-0 flex flex-col justify-between p-6 z-10">
            {/* Header section */}
            <div className="text-right">
              <div className="inline-block bg-white/20 backdrop-blur-md rounded-xl px-4 py-2 border border-white/30">
                <h1 className="text-2xl font-bold text-white">
                  {isLogin ? "Sign Up" : "Login"}
                </h1>
              </div>
            </div>

            {/* Center content */}
            <div className="text-center text-white">
              <div className="bg-white/15 backdrop-blur-md rounded-2xl px-6 py-4 border border-white/25">
                <h3 className="text-xl font-bold mb-2">
                  {isLogin ? "Ready to Succeed?" : "Join the Community!"}
                </h3>
                <p className="text-white/90 text-sm">
                  {isLogin
                    ? "Join thousands of professionals achieving their goals"
                    : "Start your journey to success today"}
                </p>
              </div>
            </div>

            {/* Bottom section */}
            <div className="flex justify-between items-end">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-white/60 rounded-full"></div>
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <div className="w-2 h-2 bg-white/60 rounded-full"></div>
              </div>
              <div className="bg-white/15 backdrop-blur-md rounded-xl p-3 border border-white/25">
                <div className="text-2xl animate-bounce">🚀</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setForgotOpen(false)}
          ></div>
          <div className="relative z-70 w-full max-w-md mx-4">
            <div className="bg-white rounded-2xl shadow-2xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">
                    Reset Password
                  </h3>
                  <p className="text-xs text-gray-500">
                    Enter your account email and we'll send reset instructions.
                  </p>
                </div>
                <button
                  onClick={() => setForgotOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <label className="block text-xs font-medium text-gray-700 mb-1">
                Email
              </label>
              <div className="relative mb-4">
                <Mail className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full pl-8 pr-3 py-2 bg-gray-100/80 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400 transition-all duration-200 text-gray-700 placeholder-gray-500 text-sm"
                />
              </div>

              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => setForgotOpen(false)}
                  disabled={isSubmitting}
                  className="px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendReset}
                  disabled={isSubmitting || !forgotEmail.trim()}
                  className="px-4 py-2 text-sm rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {isSubmitting ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-1 h-3 w-3 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Sending...
                    </>
                  ) : (
                    "Send"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
