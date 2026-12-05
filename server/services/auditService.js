const pool = require("../config/database");

/**
 * Records an activity in the audit_logs table.
 */
async function logActivity({
  userId = null,
  action,
  resourceType = null,
  resourceId = null,
  ipAddress = null,
  details = {},
  client = pool,
}) {
  if (!action) {
    throw new Error("Audit action is required");
  }

  await client.query(
    `INSERT INTO audit_logs
      (user_id, action, resource_type, resource_id, ip_address, details)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      userId,
      action,
      resourceType,
      resourceId !== null ? String(resourceId) : null,
      ipAddress,
      JSON.stringify(details),
    ]
  );
}

module.exports = {
  logActivity,
};