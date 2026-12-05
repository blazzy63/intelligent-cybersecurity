const express = require("express");

const {
    getEvents,
    createEvent,
    updateEventStatus
} = require("../controllers/eventController");

const {
    checkIPAddress,
    getIPReputationHistory
} = require("../controllers/threatIntelligenceController");

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authenticateToken);

// Security events
router.get("/", getEvents);

router.post(
    "/",
    authorizeRoles("admin", "analyst"),
    createEvent
);

router.patch(
    "/:id/status",
    authorizeRoles("admin", "analyst"),
    updateEventStatus
);

// Threat intelligence
router.get(
    "/threat-intelligence",
    getIPReputationHistory
);

router.post(
    "/threat-intelligence/check",
    authorizeRoles("admin", "analyst"),
    checkIPAddress
);

module.exports = router;