const express = require("express");

const {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
} = require("../controllers/incidentController");

const {
  getIncidentActivity,
} = require("../controllers/auditController");

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// All incident routes require authentication.
router.use(authenticateToken);

// ==========================================
// GET ALL INCIDENTS
// ==========================================

router.get("/", getIncidents);


// ==========================================
// GET INCIDENT ACTIVITY HISTORY
// ==========================================

router.get(
  "/:id/activity",
  authorizeRoles("admin", "analyst"),
  getIncidentActivity
);


// ==========================================
// GET INDIVIDUAL INCIDENT
// ==========================================

router.get("/:id", getIncidentById);


// ==========================================
// CREATE INCIDENT
// ==========================================

router.post(
  "/",
  authorizeRoles("admin", "analyst"),
  createIncident
);


// ==========================================
// UPDATE INCIDENT
// ==========================================

router.patch(
  "/:id",
  authorizeRoles("admin", "analyst"),
  updateIncident
);

module.exports = router;