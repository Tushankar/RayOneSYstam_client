import ApiService from "./apiService";

const endpoints = {
  list: "/api/automation/not-booked",
  trigger: "/api/automation/trigger",
  markSent: "/api/automation/mark-sent",
};

export default class AutomationService {
  static async listNotBooked(includeSent = false) {
    const url = includeSent
      ? `${endpoints.list}?includeSent=true`
      : endpoints.list;
    return ApiService.get(url);
  }

  static async triggerAutomation(payload) {
    return ApiService.post(endpoints.trigger, payload);
  }

  static async markSent(ids) {
    return ApiService.post(endpoints.markSent, { ids });
  }
}
