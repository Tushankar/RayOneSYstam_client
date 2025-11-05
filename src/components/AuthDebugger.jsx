import React, { useState, useEffect } from "react";
import AuthService from "../services/authService.js";
import { useAuth } from "../contexts/AuthContext.jsx";

const AuthDebugger = () => {
  const [firebaseToken, setFirebaseToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await AuthService.getIdToken();
        setFirebaseToken(token);
        console.log("Firebase Token:", token ? "Available" : "Not available");
        console.log("User from context:", user);
      } catch (error) {
        console.error("Error getting token:", error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [user]);

  if (loading) return <div>Checking auth...</div>;

  return (
    <div className="fixed top-4 right-4 bg-white p-4 border rounded shadow-lg z-50 text-sm">
      <h3 className="font-bold mb-2">Auth Debug</h3>
      <p>
        <strong>User:</strong> {user ? user.email : "Not logged in"}
      </p>
      <p>
        <strong>Firebase Token:</strong>{" "}
        {firebaseToken ? "✅ Available" : "❌ Not available"}
      </p>
      <p>
        <strong>User Stage:</strong>{" "}
        {user ? "Authenticated" : "Not authenticated"}
      </p>
    </div>
  );
};

export default AuthDebugger;
