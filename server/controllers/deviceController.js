const pool = require("../config/database");

// GET ALL REGISTERED DEVICES
async function getDevices(req, res) {
  try {
    const result = await pool.query(
      `SELECT *
       FROM monitored_devices
       ORDER BY created_at DESC`
    );

    return res.json({
      success: true,
      count: result.rows.length,
      devices: result.rows,
    });

  } catch (error) {
    console.error("Get devices error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve devices.",
    });
  }
}

// REGISTER A NEW DEVICE
async function addDevice(req, res) {
  try {
    const {
      device_name,
      ip_address,
      mac_address,
      device_type,
      operating_system,
    } = req.body;

    if (!device_name?.trim() || !ip_address?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Device name and IP address are required.",
      });
    }

    const result = await pool.query(
      `INSERT INTO monitored_devices
       (device_name, ip_address, mac_address, device_type, operating_system)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        device_name.trim(),
        ip_address.trim(),
        mac_address?.trim() || null,
        device_type || null,
        operating_system?.trim() || null,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Device registered successfully.",
      device: result.rows[0],
    });

  } catch (error) {
    console.error("Add device error:", error.message);

    if (
      error.code === "23505" &&
      error.constraint === "unique_device_ip"
    ) {
      return res.status(409).json({
        success: false,
        message: "This IP address is already registered to another device.",
      });
    }

    if (
      error.code === "23505" &&
      error.constraint === "unique_device_mac"
    ) {
      return res.status(409).json({
        success: false,
        message: "This MAC address is already registered to another device.",
      });
    }

    return res.status(400).json({
      success: false,
      message: "Unable to register device. Check the supplied details.",
    });
  }
}

// UPDATE DEVICE STATUS
async function updateDeviceStatus(req, res) {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!["active", "inactive", "maintenance"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid device status.",
      });
    }

    const result = await pool.query(
      `UPDATE monitored_devices
       SET status = $1::text,
           last_seen = CASE
             WHEN $1::text = 'active'
             THEN CURRENT_TIMESTAMP
             ELSE last_seen
           END
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Device not found.",
      });
    }

    return res.json({
      success: true,
      message: "Device status updated successfully.",
      device: result.rows[0],
    });

  } catch (error) {
    console.error("Update device error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update device.",
    });
  }
}

module.exports = {
  getDevices,
  addDevice,
  updateDeviceStatus,
};