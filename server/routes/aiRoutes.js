const express = require("express");

const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");

const {
  checkAIServiceHealth,
} = require("../services/aiService");

const {
  analyzeAndStore,
} = require("../controllers/aiController");


// Check AI service health.
router.get("/health", authenticateToken, async (req, res) => {
  try {
    const result = await checkAIServiceHealth();

    res.json({
      success: true,
      message: "CyberGuard AI service is available.",
      data: result
    });

  } catch (error) {
    res.status(503).json({
      success: false,
      message: error.message
    });
  }
});


// Analyze network observations and save anomalies.
router.post(
  "/analyze",
  authenticateToken,
  analyzeAndStore
);


module.exports = router;