import React, { createContext, useContext, useEffect, useState } from "react";
import AuthService from "../services/authService.js";
import { UserService, ReviewService } from "../services/apiService.js";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userStage, setUserStage] = useState(null); // Start with null, not from localStorage
  const [stageValidated, setStageValidated] = useState(false);

  // Review tracking state
  const [hasReviewed, setHasReviewed] = useState(false);
  const [reviewChecked, setReviewChecked] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewModalDismissedThisSession, setReviewModalDismissedThisSession] =
    useState(false);

  useEffect(() => {
    // If an admin JWT + user is stored in localStorage (from admin login), initialize from that
    try {
      const storedToken = localStorage.getItem("admin_token");
      const storedUser = localStorage.getItem("admin_user");
      if (storedToken && storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          setUser(parsed);
        } catch (err) {
          console.warn("Failed to parse stored admin_user", err);
          localStorage.removeItem("admin_user");
          localStorage.removeItem("admin_token");
        }
        setLoading(false);
      }

      // Listen for Firebase authentication state changes (regular users)
      const unsubscribe = AuthService.onAuthStateChanged(
        async (firebaseUser) => {
          try {
            if (firebaseUser) {
              // User is signed in, get additional data from our database
              const userResult = await UserService.getUserByEmail(
                firebaseUser.email
              );

              if (userResult.success) {
                setUser({
                  uid: firebaseUser.uid,
                  email: firebaseUser.email,
                  displayName: firebaseUser.displayName,
                  emailVerified: firebaseUser.emailVerified,
                  ...userResult.user,
                });
              } else {
                // Fallback to Firebase user data only
                setUser({
                  uid: firebaseUser.uid,
                  email: firebaseUser.email,
                  displayName: firebaseUser.displayName,
                  emailVerified: firebaseUser.emailVerified,
                });
              }
              // After setting user, check if the user already has a paid purchase
              try {
                const tryFetch = async (url) => {
                  try {
                    const r = await fetch(url);
                    if (!r.ok) {
                      console.warn(
                        `Purchase fetch ${url} returned status`,
                        r.status
                      );
                      return { ok: false, status: r.status, body: null };
                    }
                    const body = await r.json();
                    return { ok: true, status: r.status, body };
                  } catch (e) {
                    console.warn(
                      `Purchase fetch ${url} failed`,
                      e.message || e
                    );
                    return { ok: false, status: 0, body: null };
                  }
                };

                // First try proxied path (works in dev with Vite)
                let result = await tryFetch(
                  `/api/stripe/purchase/${firebaseUser.uid}`
                );

                // If proxied path returned 404 or failed, try backend directly
                if (
                  !result.ok &&
                  (result.status === 404 || result.status === 0)
                ) {
                  const backend = import.meta.env.VITE_API_URL || "api";
                  result = await tryFetch(
                    `${backend}/stripe/purchase/${firebaseUser.uid}`
                  );
                }

                if (
                  result.ok &&
                  result.body &&
                  result.body.success &&
                  result.body.purchase &&
                  result.body.purchase.status === "paid"
                ) {
                  localStorage.setItem("userStage", "complete");
                  setUserStage("complete");

                  // Check if user has existing business manuals
                  try {
                    const manualResult = await tryFetch(
                      `/api/business-manual/responses/user/${firebaseUser.uid}?limit=1`
                    );

                    if (
                      !manualResult.ok &&
                      (manualResult.status === 404 || manualResult.status === 0)
                    ) {
                      const backend = import.meta.env.VITE_API_URL || "api";
                      const manualResult2 = await tryFetch(
                        `${backend}/business-manual/responses/user/${firebaseUser.uid}?limit=1`
                      );

                      if (
                        manualResult2.ok &&
                        manualResult2.body?.success &&
                        Array.isArray(manualResult2.body.responses) &&
                        manualResult2.body.responses.length > 0
                      ) {
                        // User has existing business manuals - store the latest one for quick access
                        const latestManual = manualResult2.body.responses[0];
                        sessionStorage.setItem(
                          "latest_business_manual",
                          JSON.stringify(latestManual)
                        );
                      }
                    } else if (
                      manualResult.ok &&
                      manualResult.body?.success &&
                      Array.isArray(manualResult.body.responses) &&
                      manualResult.body.responses.length > 0
                    ) {
                      // User has existing business manuals - store the latest one for quick access
                      const latestManual = manualResult.body.responses[0];
                      sessionStorage.setItem(
                        "latest_business_manual",
                        JSON.stringify(latestManual)
                      );
                    }
                  } catch (manualError) {
                    console.warn(
                      "Could not check for existing business manuals:",
                      manualError
                    );
                  }

                  // Check if user has submitted a review
                  try {
                    const reviewResult = await tryFetch(
                      `/api/reviews/check/${firebaseUser.uid}`
                    );

                    if (
                      !reviewResult.ok &&
                      (reviewResult.status === 404 || reviewResult.status === 0)
                    ) {
                      const backend = import.meta.env.VITE_API_URL || "api";
                      const reviewResult2 = await tryFetch(
                        `${backend}/reviews/check/${firebaseUser.uid}`
                      );

                      if (reviewResult2.ok && reviewResult2.body?.success) {
                        setHasReviewed(reviewResult2.body.hasReviewed);
                        setReviewChecked(true);

                        // Show review modal if user hasn't reviewed and hasn't dismissed it this session
                        if (
                          !reviewResult2.body.hasReviewed &&
                          !reviewModalDismissedThisSession
                        ) {
                          // Delay showing the modal slightly to avoid overwhelming the user
                          setTimeout(() => {
                            setShowReviewModal(true);
                          }, 2000);
                        }
                      }
                    } else if (reviewResult.ok && reviewResult.body?.success) {
                      setHasReviewed(reviewResult.body.hasReviewed);
                      setReviewChecked(true);

                      // Show review modal if user hasn't reviewed and hasn't dismissed it this session
                      if (
                        !reviewResult.body.hasReviewed &&
                        !reviewModalDismissedThisSession
                      ) {
                        // Delay showing the modal slightly to avoid overwhelming the user
                        setTimeout(() => {
                          setShowReviewModal(true);
                        }, 2000);
                      }
                    }
                  } catch (reviewError) {
                    console.warn("Could not check review status:", reviewError);
                    setReviewChecked(true); // Mark as checked even if failed
                  }
                } else if (
                  result.ok &&
                  result.body &&
                  result.body.purchase == null
                ) {
                  // no purchase found; ensure userStage is null
                  localStorage.removeItem("userStage");
                  setUserStage(null);
                } else if (
                  result.ok &&
                  result.body &&
                  result.body.purchase &&
                  result.body.purchase.status !== "paid"
                ) {
                  // purchase exists but not paid; ensure userStage is null
                  localStorage.removeItem("userStage");
                  setUserStage(null);
                } else if (!result.ok) {
                  console.warn(
                    "Could not determine purchase status; server returned",
                    result.status
                  );
                  // On error, don't assume complete status
                  localStorage.removeItem("userStage");
                  setUserStage(null);
                }
              } catch (err) {
                console.warn("Failed to fetch purchase status", err);
                // On error, don't assume complete status
                localStorage.removeItem("userStage");
                setUserStage(null);
              } finally {
                setStageValidated(true);
              }
            } else {
              // No firebase user. If admin token exists we keep admin user; otherwise clear user
              const token = localStorage.getItem("admin_token");
              if (!token) {
                setUser(null);
              }
              setStageValidated(true);
            }
          } catch (error) {
            console.error("Auth state change error:", error);
            setError(error.message);
          } finally {
            setLoading(false);
          }
        }
      );

      // Cleanup
      return () => unsubscribe();
    } catch (err) {
      console.error("Auth initialization error:", err);
      setLoading(false);
    }
  }, []);

  const signUp = async (email, password, fullName, additionalData = {}) => {
    setLoading(true);
    setError(null);

    try {
      const result = await AuthService.signUp(
        email,
        password,
        fullName,
        additionalData
      );

      if (result.success) {
        // After signup we send a verification email and sign the user out.
        // Don't set the user in context until they verify and sign in.
        return { success: true, message: result.message };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      const errorMessage = error.message;
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email, password) => {
    setLoading(true);
    setError(null);

    try {
      const result = await AuthService.signIn(email, password);

      if (result.success) {
        setUser(result.user);
        return { success: true, user: result.user };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      const errorMessage = error.message;
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await AuthService.signOut();

      if (result.success) {
        // Clear firebase user state and any stored admin credentials
        setUser(null);
        setUserStage(null);
        setStageValidated(false);

        // Clear review state
        setHasReviewed(false);
        setReviewChecked(false);
        setShowReviewModal(false);
        setReviewModalDismissedThisSession(false);

        localStorage.removeItem("admin_token");
        localStorage.removeItem("admin_user");
        localStorage.removeItem("userStage");

        // Clear any stored business manual data
        sessionStorage.removeItem("latest_business_manual");
        sessionStorage.removeItem("business_manual_response");

        return { success: true };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      const errorMessage = error.message;
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email) => {
    setError(null);

    try {
      const result = await AuthService.resetPassword(email);

      if (!result.success) {
        setError(result.error);
      }

      return result;
    } catch (error) {
      const errorMessage = error.message;
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const clearError = () => {
    setError(null);
  };

  // Review-related functions
  const handleReviewSubmitted = () => {
    setHasReviewed(true);
    setShowReviewModal(false);
    setReviewModalDismissedThisSession(false); // Reset since they actually submitted
  };

  const handleReviewModalClose = () => {
    setShowReviewModal(false);
    setReviewModalDismissedThisSession(true); // Mark as dismissed for this session
  };

  const triggerReviewModal = () => {
    if (!hasReviewed && reviewChecked) {
      setShowReviewModal(true);
      setReviewModalDismissedThisSession(false);
    }
  };

  const value = {
    user,
    loading,
    error,
    signUp,
    signIn,
    signOut,
    resetPassword,
    clearError,
    // Allow external code (e.g. admin login form) to set the current user
    setExternalUser: (u) => setUser(u),
    isAuthenticated: !!user,
    isEmailVerified: user?.emailVerified || false,
    // expose userStage so pages can react to purchase/KYC progression
    userStage,
    setUserStage,
    stageValidated,

    // Review-related state and functions
    hasReviewed,
    reviewChecked,
    showReviewModal,
    handleReviewSubmitted,
    handleReviewModalClose,
    triggerReviewModal,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
