import {
  endpoints,
  API_BASE_URL,
  FALLBACK_API_URL,
} from "../config/firebase.js";

/**
 * API Service for making HTTP requests to the backend
 */
class ApiService {
  /**
   * Make a HTTP request
   */
  static async request(url, options = {}) {
    try {
      return await this._makeRequest(url, options);
    } catch (error) {
      // If we get an HTML response (typically when proxy/redirects fail), try with fallback URL
      if (error.message.includes("HTML instead of JSON")) {
        console.warn("Primary API URL failed, trying fallback URL...");
        let fallbackUrl = url;

        // If the URL starts with /api, replace with full backend URL
        if (url.startsWith("/api")) {
          fallbackUrl = url.replace("/api", FALLBACK_API_URL);
        }
        // If it's a Netlify URL with /api, replace the domain with backend URL
        else if (url.includes(".netlify.app/api")) {
          fallbackUrl = url.replace(
            /https:\/\/[^\/]+\.netlify\.app\/api/,
            FALLBACK_API_URL
          );
        }

        console.log("Retrying with fallback URL:", fallbackUrl);
        return await this._makeRequest(fallbackUrl, options);
      }
      throw error;
    }
  }

  /**
   * Internal method to make HTTP request
   */
  static async _makeRequest(url, options = {}) {
    try {
      // Log the API_BASE_URL for debugging
      console.log("API_BASE_URL:", API_BASE_URL);

      const config = {
        headers: {
          ...options.headers,
        },
        ...options,
      };

      // Ensure Content-Type is set correctly for JSON requests
      if (options.body && typeof options.body === "object") {
        config.headers["Content-Type"] = "application/json";
      }

      // Add authentication headers
      const adminToken = localStorage.getItem("admin_token");
      if (adminToken) {
        config.headers.Authorization = `Bearer ${adminToken}`;
        console.log("Using admin token for API request");
      } else {
        // Try to get Firebase ID token for regular users
        try {
          // Import dynamically to avoid circular dependency issues
          const { default: AuthService } = await import("./authService.js");
          const firebaseToken = await AuthService.getIdToken();
          if (firebaseToken) {
            config.headers.Authorization = `Bearer ${firebaseToken}`;
            console.log("Using Firebase token for API request");
          } else {
            console.warn("No Firebase token available");
          }
        } catch (error) {
          console.warn("Could not get Firebase ID token:", error);
        }
      }

      if (options.body && typeof options.body === "object") {
        config.body = JSON.stringify(options.body);
      }

      console.log("Making API request to:", url);
      console.log("Request config:", {
        method: config.method || "GET",
        headers: config.headers,
        body: config.body ? config.body.substring(0, 200) + "..." : undefined,
      });

      const response = await fetch(url, config);
      console.log("API response status:", response.status);
      console.log(
        "API response headers:",
        Object.fromEntries(response.headers.entries())
      );

      // Check if response is actually JSON
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        // Get the response text for debugging
        const text = await response.text();
        console.error("Expected JSON but got:", contentType);
        console.error(
          "Response text (first 500 chars):",
          text.substring(0, 500)
        );

        // If it's HTML and contains error information, try to extract it
        if (contentType && contentType.includes("text/html")) {
          throw new Error(
            `Server returned HTML instead of JSON. This usually means the API endpoint doesn't exist or there's a server error. Status: ${response.status}`
          );
        } else {
          throw new Error(
            `Server returned ${contentType} instead of JSON. Response: ${text.substring(
              0,
              200
            )}...`
          );
        }
      }

      const data = await response.json();
      console.log("API response data:", data);

      if (!response.ok) {
        throw new Error(
          data.error || `HTTP ${response.status}: ${response.statusText}`
        );
      }

      return data;
    } catch (error) {
      console.error("API Request failed:", error);
      // Check if it's a network error
      if (error.name === "TypeError" && error.message.includes("fetch")) {
        throw new Error(
          "Network error: Please check if the server is running and accessible."
        );
      }
      throw error;
    }
  }

  // GET request
  static async get(url, options = {}) {
    return this.request(url, { method: "GET", ...options });
  }

  // POST request
  static async post(url, body = null, options = {}) {
    return this.request(url, { method: "POST", body, ...options });
  }

  // PUT request
  static async put(url, body = null, options = {}) {
    return this.request(url, { method: "PUT", body, ...options });
  }

  // DELETE request
  static async delete(url, options = {}) {
    return this.request(url, { method: "DELETE", ...options });
  }
}

/**
 * User Service
 */
export class UserService {
  static async createUser(userData) {
    return ApiService.post(endpoints.users, userData);
  }

  static async getUserById(userId) {
    return ApiService.get(endpoints.userById(userId));
  }

  static async getUserByEmail(email) {
    return ApiService.get(endpoints.userByEmail(email));
  }

  static async updateUser(userId, updateData) {
    return ApiService.put(endpoints.userById(userId), updateData);
  }

  static async deleteUser(userId) {
    return ApiService.delete(endpoints.userById(userId));
  }

  static async getAllUsers(limit = 10, startAfter = null) {
    const params = new URLSearchParams();
    if (limit) params.append("limit", limit);
    if (startAfter) params.append("startAfter", startAfter);

    return ApiService.get(`${endpoints.users}?${params.toString()}`);
  }

  static async toggleUserStatus(userId) {
    return ApiService.put(`${endpoints.users}/${userId}/toggle-status`);
  }
}

/**
 * KYC Service
 */
export class KYCService {
  static async submitKYC(kycData) {
    return ApiService.post(endpoints.kyc.submit, kycData);
  }

  static async getKYCById(kycId) {
    return ApiService.get(endpoints.kyc.getById(kycId));
  }

  static async getKYCByUserId(userId) {
    return ApiService.get(endpoints.kyc.getByUser(userId));
  }

  static async updateKYCStatus(
    kycId,
    status,
    reviewNotes = "",
    approvedBy = null
  ) {
    return ApiService.put(endpoints.kyc.updateStatus(kycId), {
      status,
      reviewNotes,
      approvedBy,
    });
  }

  static async updateDocumentStatus(kycId, documentType, status) {
    return ApiService.put(
      endpoints.kyc.updateDocumentStatus(kycId, documentType),
      {
        status,
      }
    );
  }

  static async getAllKYCSubmissions(status = null, limit = 20) {
    const params = new URLSearchParams();
    if (status) params.append("status", status);
    if (limit) params.append("limit", limit);

    return ApiService.get(`${endpoints.kyc.getAll}?${params.toString()}`);
  }

  static async getPendingKYCSubmissions(limit = 20) {
    const params = new URLSearchParams();
    if (limit) params.append("limit", limit);

    return ApiService.get(`${endpoints.kyc.getPending}?${params.toString()}`);
  }

  static async getKYCStatistics() {
    return ApiService.get(endpoints.kyc.getStatistics);
  }
}

/**
 * Business Manual Service
 */
export class BusinessManualService {
  static async submitBusinessManual(submissionData) {
    return ApiService.post(endpoints.businessManual.submit, submissionData);
  }

  static async generateBusinessManual(submissionData) {
    return ApiService.post(endpoints.businessManual.generate, submissionData);
  }

  static async getSubmissionById(submissionId) {
    return ApiService.get(endpoints.businessManual.submissions(submissionId));
  }

  static async getUserSubmissions(userId, limit = 10) {
    return ApiService.get(
      `${endpoints.businessManual.userSubmissions(userId)}?limit=${limit}`
    );
  }

  static async getUserResponses(userId, limit = 10) {
    return ApiService.get(
      `${endpoints.businessManual.userResponses(userId)}?limit=${limit}`
    );
  }

  static async getResponseBySubmissionId(submissionId) {
    return ApiService.get(endpoints.businessManual.getResponse(submissionId));
  }

  static async getPendingSubmissions(limit = 20) {
    return ApiService.get(`${endpoints.businessManual.pending}?limit=${limit}`);
  }
}

/**
 * Review Service
 */
export class ReviewService {
  static async submitReview(reviewData) {
    // Ensure user is authenticated before submitting review
    try {
      const { default: AuthService } = await import("./authService.js");
      const firebaseToken = await AuthService.getIdToken();

      if (!firebaseToken) {
        throw new Error("User not authenticated");
      }

      return ApiService.post("/api/reviews/submit", reviewData, {
        headers: {
          Authorization: `Bearer ${firebaseToken}`,
        },
      });
    } catch (error) {
      console.error("Error in ReviewService.submitReview:", error);
      return {
        success: false,
        error: error.message || "Authentication failed",
      };
    }
  }

  static async checkUserReview(userId) {
    return ApiService.get(`/api/reviews/check/${userId}`);
  }

  static async getUserReview(userId) {
    return ApiService.get(`/api/reviews/user/${userId}`);
  }

  static async getPublicReviews(limit = 10) {
    const params = new URLSearchParams();
    if (limit) params.append("limit", limit);
    return ApiService.get(`/api/reviews/public?${params.toString()}`);
  }

  static async getReviewStats() {
    return ApiService.get("/api/reviews/stats");
  }

  // Admin methods
  static async getAllReviews(limit = 50, startAfter = null) {
    const params = new URLSearchParams();
    if (limit) params.append("limit", limit);
    if (startAfter) params.append("startAfter", startAfter);
    return ApiService.get(`/api/reviews/admin/all?${params.toString()}`);
  }

  static async approveReview(reviewId, isApproved = true) {
    return ApiService.put(`/api/reviews/admin/${reviewId}/approve`, {
      isApproved,
    });
  }

  static async deleteReview(reviewId) {
    return ApiService.delete(`/api/reviews/admin/${reviewId}`);
  }
}

export default ApiService;
