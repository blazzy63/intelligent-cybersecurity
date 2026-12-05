const express = require("express");

const { getAuditLogs } = require("../controllers/auditController");

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authenticateToken);
router.use(authorizeRoles("admin"));

router.get("/", getAuditLogs);

module.exports = router;