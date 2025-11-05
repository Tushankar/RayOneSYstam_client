import ApiService from "./apiService";
import { endpoints } from "../config/firebase.js";

class SubscribeService {
  static async subscribe(payload) {
    return ApiService.post(endpoints.subscribe, payload);
  }

  // Admin: get list of subscribers
  static async getAll(limit = 500) {
    const params = new URLSearchParams();
    if (limit) params.append("limit", limit);
    return ApiService.get(`${endpoints.subscribe}?${params.toString()}`);
  }
}

export default SubscribeService;
