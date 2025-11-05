import React, { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext.jsx";
import { TranslationProvider } from "./contexts/TranslationContext.jsx";
import {
  ProtectedRoute,
  PublicRoute,
  AdminRoute,
} from "./components/ProtectedRoute.jsx";
import ReviewModalProvider from "./components/ReviewModalProvider.jsx";
import AuthDebugger from "./components/AuthDebugger.jsx";
import LoginPage from "../pages/auth/LoginPage";
import LandingPage from "../pages/auth/LandingPage";
import BusinessSetupLanding from "../pages/auth/BusinessSetupLanding";
import ReviewsPage from "../pages/auth/ReviewsPage";
import ChamberBengalReviews from "../pages/auth/ChamberBengalReviews";
import RaymanKhanPage from "../pages/auth/RaymanKhanPage";
import SystemsPage from "../pages/auth/SystemsPage";
import LegalCompliance from "../pages/auth/LegalCompliance";
import CookiePolicy from "../pages/auth/CookiePolicy";
import ContactUs from "../pages/ContactUs";
import AdminLogin from "../pages/admin/AdminLogin";
import AdminDashboard from "../pages/admin/AdminDashboard";
import UserManagement from "../pages/admin/UserManagement";
import KYCManagement from "../pages/admin/KYCManagement";
import PackageManagement from "../pages/admin/PackageManagement";
import AdminProfile from "../pages/admin/AdminProfile";
import StoreRequests from "../pages/admin/StoreRequests";
import ExpertRequests from "../pages/admin/ExpertRequests";
import PreQualifications from "../pages/admin/PreQualifications";
import Subscribers from "../pages/admin/Subscribers";
import NotBookedAutomation from "../pages/admin/NotBookedAutomation";
import Reviews from "../pages/admin/Reviews";
import KYCDashboard from "../pages/Dashboard/KYCDashboard";
import BusinessManualGenerator from "../pages/Dashboard/BusinessManualGenerator";
import BusinessSetupGuide from "../pages/Dashboard/BusinessSetupGuide";
import BusinessManualLibrary from "../pages/Dashboard/BusinessManualLibrary";
import Documents from "../pages/Dashboard/Documents";
import Profile from "../pages/Dashboard/Profile";

// Component to handle dashboard routing based on userStage
const DashboardRouter = () => {
  const { userStage, stageValidated } = useAuth();

  // Wait for stage validation before making routing decisions
  if (!stageValidated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (userStage === "complete") {
    // If we have a persisted generated manual, prefer the setup guide where the
    // generated manual preview and tools live. This makes re-login and tab
    // navigation return the user to the setup page if they previously generated one.
    const storedManual =
      typeof window !== "undefined" &&
      sessionStorage.getItem("business_manual_response");
    if (storedManual) {
      return <Navigate to="/dashboard/business-setup-guide" replace />;
    }
    return <Navigate to="/dashboard/business-manual" replace />;
  }

  return <KYCDashboard />;
};

export default function App() {
  // Helper component that ensures Stripe's success redirect lands on the business manual page
  const RedirectHandler = () => {
    const navigate = useNavigate();
    useEffect(() => {
      const checkPaymentStatus = async () => {
        try {
          const params = new URLSearchParams(window.location.search);
          const purchaseSuccess = params.get("purchase_success") === "1";
          const purchaseId = params.get("purchase_id");
          const sessionId = params.get("session_id");

          if (purchaseSuccess && purchaseId) {
            console.log(
              "[RedirectHandler] Checking payment status for purchase:",
              purchaseId
            );

            // Try to update purchase status if webhook failed
            if (sessionId) {
              try {
                const apiUrl = import.meta.env.VITE_API_URL;
                const response = await fetch(
                  `${apiUrl}/stripe/session/${sessionId}`
                );
                const data = await response.json();

                if (data.success && data.session.payment_status === "paid") {
                  console.log(
                    "[RedirectHandler] Payment confirmed, updating purchase status"
                  );
                  await fetch(
                    `${apiUrl}/stripe/update-purchase/${purchaseId}`,
                    {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ status: "paid" }),
                    }
                  );
                }
              } catch (err) {
                console.warn(
                  "[RedirectHandler] Could not verify payment status:",
                  err
                );
              }
            }

            // Redirect to business manual page
            navigate(`/dashboard/business-manual${window.location.search}`, {
              replace: true,
            });
          }
        } catch (err) {
          console.warn("[RedirectHandler] Error:", err);
        }
      };

      checkPaymentStatus();
    }, [navigate]);
    return null;
  };
  return (
    <TranslationProvider>
      <AuthProvider>
        <ReviewModalProvider>
          {/* <AuthDebugger /> */}
          <BrowserRouter>
            <RedirectHandler />
            <Routes>
              {/* Public Routes */}
              <Route
                path="/"
                element={
                  <PublicRoute>
                    <LandingPage />
                  </PublicRoute>
                }
              />
              <Route
                path="/business-setup"
                element={<Navigate to="/" replace />}
              />
              <Route
                path="/reviews"
                element={
                  <PublicRoute>
                    <ReviewsPage />
                  </PublicRoute>
                }
              />
              <Route
                path="/chamber/bengal"
                element={
                  <PublicRoute>
                    <ChamberBengalReviews />
                  </PublicRoute>
                }
              />
              <Route path="/systems" element={<SystemsPage />} />
              <Route
                path="/rayman"
                element={
                  <PublicRoute>
                    <RaymanKhanPage />
                  </PublicRoute>
                }
              />
              <Route
                path="/legal-compliance"
                element={
                  <PublicRoute>
                    <LegalCompliance />
                  </PublicRoute>
                }
              />
              <Route
                path="/cookie-policy"
                element={
                  <PublicRoute>
                    <CookiePolicy />
                  </PublicRoute>
                }
              />
              <Route
                path="/contact"
                element={
                  <PublicRoute>
                    <ContactUs />
                  </PublicRoute>
                }
              />
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <LoginPage />
                  </PublicRoute>
                }
              />
              <Route
                path="/signup"
                element={
                  <PublicRoute>
                    <LoginPage defaultIsLogin={false} />
                  </PublicRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <PublicRoute>
                    <AdminLogin />
                  </PublicRoute>
                }
              />
              <Route
                path="/admin/dashboard"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <AdminRoute>
                    <UserManagement />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/kyc"
                element={
                  <AdminRoute>
                    <KYCManagement />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/packages"
                element={
                  <AdminRoute>
                    <PackageManagement />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/store-requests"
                element={
                  <AdminRoute>
                    <StoreRequests />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/expert-requests"
                element={
                  <AdminRoute>
                    <ExpertRequests />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/profile"
                element={
                  <AdminRoute>
                    <AdminProfile />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/subscribers"
                element={
                  <AdminRoute>
                    <Subscribers />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/reviews"
                element={
                  <AdminRoute>
                    <Reviews />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/prequalifications"
                element={
                  <AdminRoute>
                    <PreQualifications />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/not-booked-automation"
                element={
                  <AdminRoute>
                    <NotBookedAutomation />
                  </AdminRoute>
                }
              />

              {/* Protected User Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardRouter />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/kyc"
                element={
                  <ProtectedRoute>
                    <KYCDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/business-manual"
                element={
                  <ProtectedRoute>
                    <BusinessManualGenerator />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/business-setup-guide"
                element={
                  <ProtectedRoute>
                    <BusinessSetupGuide />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/business-manual-library"
                element={
                  <ProtectedRoute>
                    <BusinessManualLibrary />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/documents"
                element={
                  <ProtectedRoute>
                    <Documents />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />

              {/* Default redirect */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </BrowserRouter>
        </ReviewModalProvider>
      </AuthProvider>
    </TranslationProvider>
  );
}
