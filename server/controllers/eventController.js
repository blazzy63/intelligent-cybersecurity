const pool = require("../config/database");

// Retrieve security events with optional filters.
async function getEvents(req, res) {
  try {
    const {
      severity,
      status,
      detection_source,
      limit = 200,
    } = req.query;

    const conditions = [];
    const values = [];

    if (severity) {
      values.push(severity);
      conditions.push(`e.severity = $${values.length}`);
    }

    if (status) {
      values.push(status);
      conditions.push(`e.status = $${values.length}`);
    }

    if (detection_source) {
      values.push(detection_source);
      conditions.push(`e.detection_source = $${values.length}`);
    }

    const parsedLimit = Number.parseInt(limit, 10);

    if (
      !Number.isInteger(parsedLimit) ||
      parsedLimit < 1 ||
      parsedLimit > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Limit must be between 1 and 500",
      });
    }

    values.push(parsedLimit);

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const query = `
      SELECT
        e.*,
        d.device_name
      FROM security_events e
      LEFT JOIN monitored_devices d
        ON e.device_id = d.id
      ${whereClause}
      ORDER BY e.detected_at DESC
      LIMIT $${values.length}
    `;

    const result = await pool.query(query, values);

    res.json({
      success: true,
      count: result.rows.length,
      events: result.rows,
    });

  } catch (error) {
    console.error("Get events error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve security events",
    });
  }
}


// Create a security event manually.
async function createEvent(req, res) {
  try {
    const {
      device_id,
      event_type,
      severity,
      source_ip,
      destination_ip,
      description,
      detection_source,
      confidence_score,
      event_data,
    } = req.body;

    if (!event_type || !severity || !description) {
      return res.status(400).json({
        success: false,
        message: "Event type, severity and description are required",
      });
    }

    const allowedSeverities = [
      "low",
      "medium",
      "high",
      "critical",
    ];

    if (!allowedSeverities.includes(severity)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event severity",
      });
    }

    const result = await pool.query(
      `INSERT INTO security_events
       (
         device_id,
         event_type,
         severity,
         source_ip,
         destination_ip,
         description,
         detection_source,
         confidence_score,
         event_data
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [
        device_id || null,
        event_type,
        severity,
        source_ip || null,
        destination_ip || null,
        description,
        detection_source || "system",
        confidence_score ?? null,
        event_data || {},
      ]
    );

    res.status(201).json({
      success: true,
      message: "Security event recorded",
      event: result.rows[0],
    });

  } catch (error) {
    console.error("Create event error:", error.message);

    res.status(400).json({
      success: false,
      message: "Unable to record security event. Check the supplied details.",
    });
  }
}


// Update security event status.
async function updateEventStatus(req, res) {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const allowedStatuses = [
      "new",
      "investigating",
      "resolved",
      "false_positive",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event status",
      });
    }

    const result = await pool.query(
      `UPDATE security_events
       SET status = $1
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Security event not found",
      });
    }

    res.json({
      success: true,
      message: "Event status updated",
      event: result.rows[0],
    });

  } catch (error) {
    console.error("Update event error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update event",
    });
  }
}


module.exports = {
  getEvents,
  createEvent,
  updateEventStatus,
};