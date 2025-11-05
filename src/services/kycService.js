import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "https://rayone.kyptronix.us";

class KYCService {
  constructor() {
    this.baseURL = `${API_URL}/kyc`;
  }

  /**
   * Get KYC status for a user
   */
  async getKYCStatus(userId) {
    try {
      const response = await axios.get(`${this.baseURL}/user/${userId}/status`);
      return response.data.data;
    } catch (error) {
      console.error("Error fetching KYC status:", error);
      throw error;
    }
  }

  /**
   * Upload KYC documents
   */
  async uploadDocuments(formData) {
    try {
      // Do not set Content-Type manually — let the browser/axios include the proper boundary
      const response = await axios.post(`${this.baseURL}/upload`, formData);
      return response.data;
    } catch (error) {
      console.error("Error uploading documents:", error);
      throw error;
    }
  }

  /**
   * Verify KYC documents with DIDit API
   */
  async verifyKYC(formData) {
    try {
      // Let axios/browser set Content-Type with boundary for multipart/form-data
      const response = await axios.post(`${this.baseURL}/verify`, formData);
      return response.data;
    } catch (error) {
      console.error("Error verifying KYC:", error);
      if (error.response) {
        return {
          success: false,
          error: error.response.data.error || "Verification failed",
        };
      }
      throw error;
    }
  }

  /**
   * Submit KYC for manual review
   */
  async submitKYC(kycData) {
    try {
      const response = await axios.post(`${this.baseURL}/submit`, kycData);
      return response.data;
    } catch (error) {
      console.error("Error submitting KYC:", error);
      throw error;
    }
  }

  /**
   * Submit KYC with verification
   */
  async submitWithVerification(data) {
    try {
      const response = await axios.post(
        `${this.baseURL}/submit-with-verification`,
        data
      );
      return response.data;
    } catch (error) {
      console.error("Error submitting KYC with verification:", error);
      throw error;
    }
  }

  /**
   * Get KYC submission by user ID
   */
  async getKYCByUserId(userId) {
    try {
      const response = await axios.get(`${this.baseURL}/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching KYC data:", error);
      throw error;
    }
  }

  /**
   * Get KYC submission by ID
   */
  async getKYCById(kycId) {
    try {
      const response = await axios.get(`${this.baseURL}/${kycId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching KYC by ID:", error);
      throw error;
    }
  }

  /**
   * Update KYC status (admin only)
   */
  async updateKYCStatus(kycId, status, reviewNotes = "", approvedBy = null) {
    try {
      const response = await axios.put(`${this.baseURL}/${kycId}/status`, {
        status,
        reviewNotes,
        approvedBy,
      });
      return response.data;
    } catch (error) {
      console.error("Error updating KYC status:", error);
      throw error;
    }
  }

  /**
   * Get all KYC submissions (admin only)
   */
  async getAllKYCSubmissions(status = null, limit = 20) {
    try {
      const params = new URLSearchParams();
      if (status) params.append("status", status);
      params.append("limit", limit);

      const response = await axios.get(`${this.baseURL}?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching KYC submissions:", error);
      throw error;
    }
  }

  /**
   * Get pending KYC submissions (admin only)
   */
  async getPendingKYCSubmissions(limit = 20) {
    try {
      const response = await axios.get(
        `${this.baseURL}/status/pending?limit=${limit}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching pending KYC submissions:", error);
      throw error;
    }
  }

  /**
   * Get KYC statistics (admin only)
   */
  async getKYCStatistics() {
    try {
      const response = await axios.get(`${this.baseURL}/admin/statistics`);
      return response.data;
    } catch (error) {
      console.error("Error fetching KYC statistics:", error);
      throw error;
    }
  }

  /**
   * Test approve KYC (development only)
   */
  async testApproveKYC(userId) {
    try {
      const response = await axios.post(
        `${this.baseURL}/test/approve/${userId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error in test approve KYC:", error);
      throw error;
    }
  }

  /**
   * Helper function to validate file before upload
   */
  validateFile(file, type) {
    const validTypes = {
      governmentId: ["image/jpeg", "image/png", "image/jpg"],
      selfie: ["image/jpeg", "image/png", "image/jpg"],
      proofOfAddress: [
        "image/jpeg",
        "image/png",
        "image/jpg",
        "application/pdf",
      ],
    };

    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!validTypes[type]) {
      return { valid: false, error: "Invalid document type" };
    }

    if (!validTypes[type].includes(file.type)) {
      return {
        valid: false,
        error: `Invalid file type. Accepted types: ${validTypes[type].join(
          ", "
        )}`,
      };
    }

    if (file.size > maxSize) {
      return { valid: false, error: "File size must be less than 10MB" };
    }

    return { valid: true };
  }

  /**
   * Helper function to compress image before upload
   */
  async compressImage(file, maxWidth = 1920, maxHeight = 1080, quality = 0.8) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;

          // Calculate new dimensions
          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              resolve(
                new File([blob], file.name, {
                  type: "image/jpeg",
                  lastModified: Date.now(),
                })
              );
            },
            "image/jpeg",
            quality
          );
        };
        img.onerror = reject;
      };
      reader.onerror = reject;
    });
  }

  /**
   * Format KYC status for display
   */
  formatStatus(status) {
    const statusMap = {
      not_started: "Not Started",
      submitted: "Submitted",
      under_review: "Under Review",
      approved: "Approved",
      verified: "Verified",
      rejected: "Rejected",
      failed: "Failed",
      pending: "Pending",
      requires_resubmission: "Requires Resubmission",
    };
    return statusMap[status] || status;
  }

  /**
   * Get status color class
   */
  getStatusColorClass(status) {
    const colorMap = {
      approved: "text-green-600 bg-green-100",
      verified: "text-green-600 bg-green-100",
      rejected: "text-red-600 bg-red-100",
      failed: "text-red-600 bg-red-100",
      pending: "text-yellow-600 bg-yellow-100",
      under_review: "text-blue-600 bg-blue-100",
      submitted: "text-blue-600 bg-blue-100",
      requires_resubmission: "text-orange-600 bg-orange-100",
      not_started: "text-gray-600 bg-gray-100",
    };
    return colorMap[status] || "text-gray-600 bg-gray-100";
  }
}

export const kycService = new KYCService();
export default kycService;
