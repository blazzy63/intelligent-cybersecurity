const pool = require("../config/database");
const { logActivity } = require("../services/auditService");

// ==========================================
// GET ALL INCIDENTS
// ==========================================

async function getIncidents(req, res) {
  try {
    const result = await pool.query(
      `SELECT
         i.*,
         u.full_name AS assigned_user,
         e.event_type,
         e.source_ip
       FROM incidents i
       LEFT JOIN users u ON i.assigned_to = u.id
       LEFT JOIN security_events e ON i.event_id = e.id
       ORDER BY i.created_at DESC
       LIMIT 200`
    );

    return res.json({
      success: true,
      count: result.rows.length,
      incidents: result.rows,
    });

  } catch (error) {
    console.error("Get incidents error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve incidents",
    });
  }
}


// ==========================================
// GET INCIDENT BY ID
// ==========================================

async function getIncidentById(req, res) {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT
         i.*,
         u.full_name AS assigned_user,
         e.event_type,
         e.source_ip
       FROM incidents i
       LEFT JOIN users u ON i.assigned_to = u.id
       LEFT JOIN security_events e ON i.event_id = e.id
       WHERE i.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    return res.json({
      success: true,
      incident: result.rows[0],
    });

  } catch (error) {
    console.error("Get incident details error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve incident details",
    });
  }
}


// ==========================================
// CREATE INCIDENT
// ==========================================

async function createIncident(req, res) {
  const client = await pool.connect();

  try {
    const {
      event_id,
      title,
      description,
      severity,
    } = req.body;

    if (!title || !severity) {
      return res.status(400).json({
        success: false,
        message: "Incident title and severity are required",
      });
    }

    if (!["low", "medium", "high", "critical"].includes(severity)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident severity",
      });
    }

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Incident title must be valid text",
      });
    }

    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO incidents
       (event_id, title, description, severity)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        event_id || null,
        title.trim(),
        description || null,
        severity,
      ]
    );

    const incident = result.rows[0];

    await logActivity({
      userId: req.user.id,
      action: "incident.created",
      resourceType: "incident",
      resourceId: incident.id,
      ipAddress: req.ip,
      details: {
        title: incident.title,
        severity: incident.severity,
        status: incident.status,
      },
      client,
    });

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Incident created successfully",
      incident,
    });

  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Create incident error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create incident",
    });

  } finally {
    client.release();
  }
}


// ==========================================
// UPDATE INCIDENT
// ==========================================

async function updateIncident(req, res) {
  const client = await pool.connect();

  try {
    const { id } = req.params;

    const {
      status,
      severity,
      assigned_to,
      description,
      resolution_notes,
    } = req.body;

    const allowedStatuses = [
      "open",
      "investigating",
      "contained",
      "resolved",
      "closed",
    ];

    const allowedSeverities = [
      "low",
      "medium",
      "high",
      "critical",
    ];

    // Validate status
    if (
      status !== undefined &&
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident status",
      });
    }

    // Validate severity
    if (
      severity !== undefined &&
      !allowedSeverities.includes(severity)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident severity",
      });
    }

    // Validate analyst assignment
    if (assigned_to !== undefined) {
      if (
        assigned_to !== null &&
        (
          !Number.isInteger(Number(assigned_to)) ||
          Number(assigned_to) <= 0
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid analyst ID",
        });
      }
    }

    const updates = [];
    const values = [];

    function addUpdate(column, value) {
      values.push(value);
      updates.push(`${column} = $${values.length}`);
    }

    await client.query("BEGIN");

    // Retrieve and lock the existing incident.
    const existingResult = await client.query(
      `SELECT *
       FROM incidents
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (existingResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    const existing = existingResult.rows[0];

    const activities = [];

    // --------------------------------------
    // STATUS CHANGE
    // --------------------------------------

    if (
      status !== undefined &&
      status !== existing.status
    ) {
      addUpdate("status", status);

      activities.push({
        action: "incident.status_changed",
        details: {
          previous_status: existing.status,
          new_status: status,
        },
      });
    }

    // --------------------------------------
    // SEVERITY CHANGE
    // --------------------------------------

    if (
      severity !== undefined &&
      severity !== existing.severity
    ) {
      addUpdate("severity", severity);

      activities.push({
        action: "incident.severity_changed",
        details: {
          previous_severity: existing.severity,
          new_severity: severity,
        },
      });
    }

    // --------------------------------------
    // ANALYST ASSIGNMENT
    // --------------------------------------

    if (assigned_to !== undefined) {
      const newAssignedTo =
        assigned_to === null || assigned_to === ""
          ? null
          : Number(assigned_to);

      if (String(existing.assigned_to ?? "") !== String(newAssignedTo ?? "")) {
        addUpdate("assigned_to", newAssignedTo);

        activities.push({
          action: newAssignedTo === null
            ? "incident.unassigned"
            : "incident.assigned",
          details: {
            previous_assignee: existing.assigned_to,
            new_assignee: newAssignedTo,
          },
        });
      }
    }

    // --------------------------------------
    // INVESTIGATION DESCRIPTION
    // --------------------------------------

    if (
      description !== undefined &&
      description !== existing.description
    ) {
      addUpdate("description", description);

      activities.push({
        action: "incident.investigation_notes_updated",
        details: {
          updated: true,
        },
      });
    }

    // --------------------------------------
    // RESOLUTION NOTES
    // --------------------------------------

    if (
      resolution_notes !== undefined &&
      resolution_notes !== existing.resolution_notes
    ) {
      addUpdate("resolution_notes", resolution_notes);

      activities.push({
        action: "incident.resolution_notes_updated",
        details: {
          updated: true,
        },
      });
    }

    if (updates.length === 0) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "No incident changes detected",
      });
    }

    // Update modification timestamp.
    updates.push("updated_at = CURRENT_TIMESTAMP");

    // Update resolution timestamp when appropriate.
    if (status === "resolved" || status === "closed") {
      updates.push("resolved_at = CURRENT_TIMESTAMP");
    } else if (status === "open" || status === "investigating") {
      updates.push("resolved_at = NULL");
    }

    values.push(id);

    const result = await client.query(
      `UPDATE incidents
       SET ${updates.join(", ")}
       WHERE id = $${values.length}
       RETURNING *`,
      values
    );

    const incident = result.rows[0];

    // --------------------------------------
    // RECORD AUDIT ACTIVITIES
    // --------------------------------------

    for (const activity of activities) {
      await logActivity({
        userId: req.user.id,
        action: activity.action,
        resourceType: "incident",
        resourceId: incident.id,
        ipAddress: req.ip,
        details: activity.details,
        client,
      });
    }

    await client.query("COMMIT");

    return res.json({
      success: true,
      message: "Incident updated successfully",
      incident,
    });

  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Update incident error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update incident",
    });

  } finally {
    client.release();
  }
}


// ==========================================
// EXPORT CONTROLLER FUNCTIONS
// ==========================================

module.exports = {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
};