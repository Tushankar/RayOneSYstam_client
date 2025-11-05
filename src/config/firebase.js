// Firebase configuration for client-side
// Note: These are public configuration values, not secrets

export const firebaseConfig = {
  apiKey: "AIzaSyDkAw38yLyIHqNftir1kVzFVx0u6ZkC6Pw",
  authDomain: "rayOne-42372.firebaseapp.com",
  projectId: "rayOne-42372",
  storageBucket: "rayOne-42372.appspot.com",
  messagingSenderId: "505957273029",
  appId: "1:505957273029:web:rayOne42372webapp",
};

// API endpoints
// Use environment variable if set, otherwise use production backend URL
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://rayone.kyptronix.us/api";

// Fallback API URL for when proxy/redirects fail
export const FALLBACK_API_URL = "https://rayone.kyptronix.us/api";

export const endpoints = {
  // User endpoints
  users: `${API_BASE_URL}/users`,
  userById: (id) => `${API_BASE_URL}/users/${id}`,
  userByEmail: (email) => `${API_BASE_URL}/users/email/${email}`,

  // Business Manual endpoints
  businessManual: {
    submit: `${API_BASE_URL}/business-manual/submit`,
    generate: `${API_BASE_URL}/business-manual/generate`,
    submissions: (id) => `${API_BASE_URL}/business-manual/submissions/${id}`,
    userSubmissions: (userId) =>
      `${API_BASE_URL}/business-manual/user/${userId}`,
    updateStatus: (id) =>
      `${API_BASE_URL}/business-manual/submissions/${id}/status`,
    createResponse: `${API_BASE_URL}/business-manual/response`,
    getResponse: (submissionId) =>
      `${API_BASE_URL}/business-manual/response/submission/${submissionId}`,
    userResponses: (userId) =>
      `${API_BASE_URL}/business-manual/responses/user/${userId}`,
    pending: `${API_BASE_URL}/business-manual/pending`,
  },

  // KYC endpoints
  kyc: {
    submit: `${API_BASE_URL}/kyc/submit`,
    getById: (id) => `${API_BASE_URL}/kyc/${id}`,
    getByUser: (userId) => `${API_BASE_URL}/kyc/user/${userId}`,
    updateStatus: (id) => `${API_BASE_URL}/kyc/${id}/status`,
    updateDocumentStatus: (id, docType) =>
      `${API_BASE_URL}/kyc/${id}/document/${docType}/status`,
    getAll: `${API_BASE_URL}/kyc`,
    getPending: `${API_BASE_URL}/kyc/status/pending`,
    getStatistics: `${API_BASE_URL}/kyc/admin/statistics`,
  },
  // Subscribe endpoint for landing page free manual opt-in
  subscribe: `${API_BASE_URL}/subscribe`,
};
