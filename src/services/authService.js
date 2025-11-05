import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import { UserService } from "./apiService.js";

// Firebase configuration
const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    "AIzaSyDkAw38yLyIHqNftir1kVzFVx0u6ZkC6Pw",
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "rayOne-42372.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "rayOne-42372",
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "rayOne-42372.appspot.com",
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "505957273029",
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    "1:505957273029:web:rayOne42372webapp",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

/**
 * Authentication Service
 * Handles Firebase Authentication and syncs with backend API
 */
export class AuthService {
  /**
   * Sign up a new user
   */
  static async signUp(email, password, fullName, additionalData = {}) {
    try {
      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const firebaseUser = userCredential.user;

      // Update Firebase profile with display name
      await updateProfile(firebaseUser, {
        displayName: fullName,
      });

      // Send email verification
      try {
        await sendEmailVerification(firebaseUser);
      } catch (err) {
        console.warn("Failed to send verification email:", err);
      }

      // Sign the user out so they must verify email before signing in
      try {
        await signOut(auth);
      } catch (err) {
        // ignore
      }

      // Create user record in our database
      const userData = {
        email: firebaseUser.email,
        name: fullName,
        role: "user",
        profile: {
          phone: "",
          company: "",
          businessType: "",
          isEmailVerified: firebaseUser.emailVerified,
          kycStatus: "pending",
        },
        preferences: {
          notifications: true,
          newsletter: true,
        },
        ...additionalData,
      };

      // Create user in our backend database
      const result = await UserService.createUser(userData);

      if (!result.success) {
        console.error("Failed to create user in database:", result.error);
        // Return failure so UI can surface this and user record can be investigated
        return {
          success: false,
          error:
            "Account created in Firebase but failed to save user profile to the backend. Please contact support.",
        };
      }

      return {
        success: true,
        message:
          "Account created. A verification email has been sent. Please verify your email before logging in.",
        user: {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          emailVerified: firebaseUser.emailVerified,
          ...userData,
        },
      };
    } catch (error) {
      console.error("Sign up error:", error);
      return {
        success: false,
        error: this.getErrorMessage(error.code) || error.message,
      };
    }
  }

  /**
   * Sign in an existing user
   */
  static async signIn(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const firebaseUser = userCredential.user;

      // Enforce email verification before allowing sign in
      if (!firebaseUser.emailVerified) {
        // Optionally, attempt to resend verification email
        try {
          await sendEmailVerification(firebaseUser);
        } catch (err) {
          // ignore resend errors
        }

        // Immediately sign out the not-yet-verified user
        try {
          await signOut(auth);
        } catch (err) {
          // ignore
        }

        return {
          success: false,
          error:
            "Email not verified. A verification email has been sent. Please verify your email before logging in.",
        };
      }
      // Get user data from our database
      const userResult = await UserService.getUserByEmail(email);

      let userData = null;
      if (userResult.success) {
        userData = userResult.user;

        // If backend marks the user as inactive, prevent login regardless of Firebase state
        if (userData?.status === "inactive") {
          try {
            await signOut(auth);
          } catch (err) {
            // ignore
          }
          return {
            success: false,
            error:
              "Your account has been deactivated by an administrator. Please contact support.",
          };
        }

        // If backend thinks email is not verified but Firebase says it is, sync it
        try {
          const backendIsVerified = userData?.profile?.isEmailVerified;
          if (!backendIsVerified && firebaseUser.emailVerified && userData.id) {
            const updatedProfile = {
              ...userData.profile,
              isEmailVerified: true,
            };
            await UserService.updateUser(userData.id, {
              profile: updatedProfile,
            });
            // reflect change locally
            userData.profile = updatedProfile;
          }
        } catch (err) {
          console.warn("Failed to sync email verification to backend:", err);
        }
      } else {
        // If user doesn't exist in our database, create them
        const newUserData = {
          email: firebaseUser.email,
          name: firebaseUser.displayName || "User",
          role: "user",
          profile: {
            phone: "",
            company: "",
            businessType: "",
            isEmailVerified: firebaseUser.emailVerified,
            kycStatus: "pending",
          },
          preferences: {
            notifications: true,
            newsletter: true,
          },
        };

        const createResult = await UserService.createUser(newUserData);
        if (createResult.success) {
          userData = createResult.user;
        }
      }

      return {
        success: true,
        user: {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          emailVerified: firebaseUser.emailVerified,
          ...userData,
        },
      };
    } catch (error) {
      console.error("Sign in error:", error);
      return {
        success: false,
        error: this.getErrorMessage(error.code) || error.message,
      };
    }
  }

  /**
   * Send password reset email
   */
  static async resetPassword(email) {
    try {
      await sendPasswordResetEmail(auth, email);
      return {
        success: true,
        message: "Password reset email sent successfully",
      };
    } catch (error) {
      console.error("Password reset error:", error);
      return {
        success: false,
        error: this.getErrorMessage(error.code) || error.message,
      };
    }
  }

  /**
   * Sign out current user
   */
  static async signOut() {
    try {
      await signOut(auth);
      return { success: true };
    } catch (error) {
      console.error("Sign out error:", error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Get current user
   */
  static getCurrentUser() {
    return auth.currentUser;
  }

  /**
   * Listen to authentication state changes
   */
  static onAuthStateChanged(callback) {
    return onAuthStateChanged(auth, callback);
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated() {
    return !!auth.currentUser;
  }

  /**
   * Get user authentication token
   */
  static async getIdToken() {
    try {
      const user = auth.currentUser;
      if (user) {
        return await user.getIdToken();
      }
      return null;
    } catch (error) {
      console.error("Error getting ID token:", error);
      return null;
    }
  }

  /**
   * Convert Firebase error codes to user-friendly messages
   */
  static getErrorMessage(errorCode) {
    const errorMessages = {
      "auth/user-not-found": "No account found with this email address.",
      "auth/wrong-password": "Incorrect password. Please try again.",
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/user-disabled":
        "Your account has been deactivated by an administrator. Please contact support.",
      "auth/email-already-in-use": "An account with this email already exists.",
      "auth/weak-password": "Password should be at least 6 characters long.",
      "auth/operation-not-allowed":
        "This operation is not allowed. Please contact support.",
      "auth/too-many-requests":
        "Too many failed attempts. Please try again later.",
      "auth/invalid-credential":
        "Invalid email or password. Please check your credentials.",
      "auth/network-request-failed":
        "Network error. Please check your internet connection.",
      "auth/requires-recent-login": "Please sign in again to continue.",
      "auth/invalid-verification-code": "Invalid verification code.",
      "auth/invalid-verification-id": "Invalid verification ID.",
      "auth/missing-email": "Please enter your email address.",
      "auth/missing-password": "Please enter your password.",
    };

    return (
      errorMessages[errorCode] ||
      "An unexpected error occurred. Please try again."
    );
  }

  /**
   * Validate password strength
   */
  static validatePassword(password) {
    const requirements = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };

    const isValid = Object.values(requirements).every((req) => req);

    return {
      isValid,
      requirements,
      score: Object.values(requirements).filter((req) => req).length,
    };
  }

  /**
   * Validate email format
   */
  static validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

export default AuthService;
