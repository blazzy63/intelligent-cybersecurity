const express = require("express");

const { getAnalysts } = require("../controllers/userController");

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authenticateToken);

router.get(
  "/analysts",
  authorizeRoles("admin", "analyst"),
  getAnalysts
);

module.exports = router;