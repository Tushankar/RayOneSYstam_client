// Debug API Configuration
console.log("=== API Configuration Debug ===");
console.log("VITE_API_URL from env:", import.meta.env.VITE_API_URL);
console.log(
  "API_BASE_URL resolved to:",
  import.meta.env.VITE_API_URL || "/api"
);
console.log("Current window.location.origin:", window.location.origin);
console.log("===============================");

// Test API connectivity
async function testAPIConnection() {
  const apiBaseUrl = import.meta.env.VITE_API_URL || "/api";
  console.log("Testing API connection to:", apiBaseUrl);

  try {
    const response = await fetch(`${apiBaseUrl}/test-cors`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      credentials: "omit", // Don't send credentials for CORS simplicity
    });

    console.log("API Response Status:", response.status);
    console.log("API Response Headers:", [...response.headers.entries()]);

    if (response.ok) {
      const data = await response.json();
      console.log("API Response Data:", data);
      return true;
    } else {
      const errorText = await response.text();
      console.error("API Error Response:", errorText);
      return false;
    }
  } catch (error) {
    console.error("API Connection Error:", error);
    return false;
  }
}

// Run test on page load
window.addEventListener("load", () => {
  console.log("Page loaded, testing API...");
  testAPIConnection();
});

export { testAPIConnection };
