const pool = require("../config/database");

const {
  analyzeNetworkObservation,
} = require("../services/aiService");

const ALERT_COOLDOWN_MINUTES = 5;


async function analyzeAndStore(req, res) {
  try {
    const observation = req.body;

    // Validate the submitted observation.
    if (!observation || typeof observation !== "object") {
      return res.status(400).json({
        success: false,
        message: "A valid network observation is required."
      });
    }

    // Analyse the observation using the Python AI service.
    const aiResponse = await analyzeNetworkObservation(observation);

    const result = aiResponse.result;

    // Normal observations do not create security events.
    if (!result.is_anomaly) {
      return res.status(200).json({
        success: true,
        message: "Network observation analyzed successfully.",
        analysis: result,
        event_saved: false
      });
    }

    // Check whether this user already generated an AI anomaly
    // within the five-minute cooldown period.
    const duplicateCheck = await pool.query(
      `
        SELECT id, event_type, severity, status, detected_at
        FROM security_events
        WHERE detection_source = 'AI'
          AND event_type = 'Network Anomaly'
          AND event_data->>'submitted_by' = $1
          AND detected_at >= NOW() - ($2 * INTERVAL '1 minute')
        ORDER BY detected_at DESC
        LIMIT 1
      `,
      [
        String(req.user.id),
        ALERT_COOLDOWN_MINUTES
      ]
    );

    // Suppress repeated alerts during the cooldown.
    if (duplicateCheck.rows.length > 0) {
      const existingEvent = duplicateCheck.rows[0];

      return res.status(200).json({
        success: true,
        message: "Anomaly detected, but a duplicate alert was suppressed.",
        analysis: result,
        event_saved: false,
        duplicate_suppressed: true,
        existing_event: existingEvent,
        cooldown_minutes: ALERT_COOLDOWN_MINUTES
      });
    }

    // Save a new anomaly when no recent event exists.
    const query = `
      INSERT INTO security_events (
        event_type,
        severity,
        description,
        detection_source,
        confidence_score,
        status,
        event_data
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const values = [
      "Network Anomaly",
      result.severity,
      "AI detected unusual network activity.",
      "AI",
      result.anomaly_score,
      "new",
      JSON.stringify({
        observation,
        ai_analysis: result,
        submitted_by: req.user.id
      })
    ];

    const savedEvent = await pool.query(query, values);

    return res.status(201).json({
      success: true,
      message: "Anomaly detected and saved successfully.",
      analysis: result,
      event_saved: true,
      event: savedEvent.rows[0]
    });

  } catch (error) {
    console.error(
      "AI analysis and storage error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to analyze and store network observation."
    });
  }
}


module.exports = {
  analyzeAndStore
};