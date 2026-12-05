const pool = require("../config/database");

async function recordAuditLog({
  userId,
  action,
  resourceType,
  resourceId,
  ipAddress,
  details = {},
}) {
  try {
    await pool.query(
      `INSERT INTO audit_logs
       (user_id, action, resource_type, resource_id, ip_address, details)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        userId || null,
        action,
        resourceType || null,
        resourceId ? String(resourceId) : null,
        ipAddress || null,
        JSON.stringify(details),
      ]
    );
  } catch (error) {
    console.error("Audit logging failed:", error.message);
  }
}

module.exports = recordAuditLog;