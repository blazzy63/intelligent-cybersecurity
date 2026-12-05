const pool = require("../config/database");

async function getDashboardStats(req, res) {
  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*)
         FROM monitored_devices) AS total_devices,

        (SELECT COUNT(*)
         FROM monitored_devices
         WHERE status = 'active') AS active_devices,

        (SELECT COUNT(*)
         FROM security_events) AS total_events,

        (SELECT COUNT(*)
         FROM security_events
         WHERE severity IN ('high', 'critical')
           AND status NOT IN ('resolved', 'false_positive')
        ) AS active_threats,

        (SELECT COUNT(*)
         FROM incidents
         WHERE status IN ('open', 'investigating', 'contained')
        ) AS open_incidents,

        (SELECT COUNT(*)
         FROM incidents
         WHERE status IN ('resolved', 'closed')
        ) AS resolved_incidents
    `);

    const row = result.rows[0];

    return res.json({
      success: true,
      stats: {
        totalDevices: Number(row.total_devices),
        activeDevices: Number(row.active_devices),
        totalEvents: Number(row.total_events),
        activeThreats: Number(row.active_threats),
        openIncidents: Number(row.open_incidents),
        resolvedIncidents: Number(row.resolved_incidents),
      },
    });

  } catch (error) {
    console.error("Dashboard statistics error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve dashboard statistics.",
    });
  }
}

module.exports = { getDashboardStats };
