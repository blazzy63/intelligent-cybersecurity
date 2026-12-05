const pool = require("../config/database");

// ==========================================
// GET ALL AUDIT LOGS (ADMIN)
// ==========================================

async function getAuditLogs(req, res) {
  try {
    const result = await pool.query(
      `SELECT a.*, u.full_name, u.email
       FROM audit_logs a
       LEFT JOIN users u ON a.user_id = u.id
       ORDER BY a.created_at DESC
       LIMIT 200`
    );

    return res.json({
      success: true,
      count: result.rows.length,
      logs: result.rows,
    });

  } catch (error) {
    console.error("Audit log error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve audit logs",
    });
  }
}


// ==========================================
// GET ACTIVITY HISTORY FOR ONE INCIDENT
// ==========================================

async function getIncidentActivity(req, res) {
  try {
    const { id } = req.params;

    // Validate incident ID
    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    // Check whether the incident exists
    const incidentResult = await pool.query(
      `SELECT id
       FROM incidents
       WHERE id = $1`,
      [id]
    );

    if (incidentResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    // Retrieve activities belonging to this incident
    const result = await pool.query(
      `SELECT
         a.id,
         a.user_id,
         a.action,
         a.resource_type,
         a.resource_id,
         a.ip_address,
         a.details,
         a.created_at,
         u.full_name,
         u.email
       FROM audit_logs a
       LEFT JOIN users u ON a.user_id = u.id
       WHERE a.resource_type = 'incident'
       AND a.resource_id = $1
       ORDER BY a.created_at DESC`,
      [id]
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      activities: result.rows,
    });

  } catch (error) {
    console.error("Incident activity error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve incident activity",
    });
  }
}


// ==========================================
// EXPORT CONTROLLER FUNCTIONS
// ==========================================

module.exports = {
  getAuditLogs,
  getIncidentActivity,
};