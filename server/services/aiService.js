const axios = require("axios");

const AI_SERVICE_URL =
  process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

const aiClient = axios.create({
  baseURL: AI_SERVICE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

async function analyzeNetworkObservation(observation) {
  try {
    const response = await aiClient.post(
      "/api/analyze",
      observation
    );

    return response.data;
  } catch (error) {
    console.error(
      "AI service communication failed:",
      error.response?.data || error.message
    );

    throw new Error("Unable to communicate with the CyberGuard AI service.");
  }
}

async function checkAIServiceHealth() {
  try {
    const response = await aiClient.get("/health");

    return response.data;
  } catch (error) {
    console.error("AI health check failed:", error.message);

    throw new Error("CyberGuard AI service is unavailable.");
  }
}

module.exports = {
  analyzeNetworkObservation,
  checkAIServiceHealth,
};