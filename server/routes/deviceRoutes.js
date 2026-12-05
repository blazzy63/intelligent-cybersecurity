const express = require("express");

const {
  getDevices,
  addDevice,
  updateDeviceStatus,
} = require("../controllers/deviceController");

const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authenticateToken);

router.get("/", getDevices);

router.post(
  "/",
  authorizeRoles("admin", "analyst"),
  addDevice
);

router.patch(
  "/:id/status",
  authorizeRoles("admin", "analyst"),
  updateDeviceStatus
);

module.exports = router;