import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

/**
 * Protected Route Component
 * Redirects to login if user is not authenticated
 */
export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, userStage, stageValidated } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication or validating user stage
  if (loading || (isAuthenticated && !stageValidated)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login with return URL if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If user already completed purchase/onboarding, send them to the business manual
  // Only redirect after stage validation is complete. Don't force-redirect if
  // the user is already navigating to a specific dashboard page (e.g. the
  // business setup guide) — only redirect when they land on the dashboard root.
  if (stageValidated && userStage === "complete") {
    // If the user is at the dashboard root, determine where to send them
    if (
      location.pathname === "/dashboard" ||
      location.pathname === "/dashboard/"
    ) {
      // Check if user has existing business manuals
      const latestManual = sessionStorage.getItem("latest_business_manual");
      
      if (latestManual) {
        try {
          const manualData = JSON.parse(latestManual);
          // If we have a stored manual, send them to the setup guide to view it
          return <Navigate to="/dashboard/business-setup-guide" replace />;
        } catch (e) {
          console.warn("Could not parse stored business manual:", e);
          sessionStorage.removeItem("latest_business_manual");
        }
      }
      
      // If no existing manual or stored manual is invalid, send them to generate a new one
      return <Navigate to="/dashboard/business-manual" replace />;
    }
    // Otherwise allow access to explicit dashboard routes (including business-setup-guide)
  }

  // Render protected content
  return children;
};

/**
 * Public Route Component
 * Redirects to dashboard if user is already authenticated
 */
export const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading, userStage, stageValidated } = useAuth();

  // Show loading spinner while checking authentication or validating user stage
  if (loading || (isAuthenticated && !stageValidated)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to appropriate dashboard if already authenticated
  if (isAuthenticated && stageValidated) {
    if (userStage === "complete") {
      // Check if user has existing business manuals
      const latestManual = sessionStorage.getItem("latest_business_manual");
      if (latestManual) {
        return <Navigate to="/dashboard/business-setup-guide" replace />;
      }
      return <Navigate to="/dashboard/business-manual" replace />;
    }
    return <Navigate to="/dashboard/kyc" replace />;
  }

  // Render public content
  return children;
};

/**
 * Admin Route Component
 * Redirects to login if user is not authenticated or not an admin
 */
export const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/admin" state={{ from: location }} replace />;
  }

  // Redirect to user dashboard if not admin
  if (user?.role !== "admin") {
    return <Navigate to="/dashboard/kyc" replace />;
  }

  // Render admin content
  return children;
};

export default ProtectedRoute;
