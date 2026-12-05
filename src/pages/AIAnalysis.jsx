import {
  BrainCircuit,
  Activity,
  ShieldAlert,
  AlertTriangle,
  RefreshCw,
  Clock,
  Lightbulb
} from "lucide-react";

import useSecurityEvents from "../hooks/useSecurityEvents";

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString();
};

const AIAnalysis = () => {

  const {
    events,
    loading,
    error,
    refreshEvents
  } = useSecurityEvents({ limit: 500 });

  const aiEvents = events.filter(
    (event) =>
      String(event.detection_source || "").toLowerCase() === "ai"
  );

  return (

    <div className="module-page">

      <div className="module-heading">

        <div>
          <h1>AI Security Analysis</h1>

          <p>
            Machine-learning network anomaly detection and analysis.
          </p>
        </div>

        <span className="module-status">
          <Activity size={16} />
          Isolation Forest
        </span>

      </div>

      <div className="ai-overview-card">

        <BrainCircuit size={38} />

        <div>
          <h2>CyberGuard AI Detection Engine</h2>

          <p>
            CyberGuard uses an Isolation Forest machine-learning
            model to identify unusual network observations.
            Detected anomalies are stored in the security database.
          </p>
        </div>

      </div>

      <div className="module-section">

        <div className="module-section-heading">

          <div>
            <h3>AI Detection Findings</h3>

            <p>
              Actual AI-generated events retrieved from PostgreSQL.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshEvents}
            className="threat-filter-button"
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

        </div>

        {loading ? (

          <div className="threat-empty-state">
            <RefreshCw size={30} />
            <h3>Loading AI Findings</h3>
            <p>Retrieving machine-learning detection records...</p>
          </div>

        ) : error ? (

          <div className="threat-empty-state">
            <AlertTriangle size={30} />

            <h3>Unable to Retrieve Findings</h3>

            <p>{error}</p>

            <button
              type="button"
              onClick={refreshEvents}
              className="threat-filter-button"
            >
              Retry
            </button>
          </div>

        ) : aiEvents.length === 0 ? (

          <div className="threat-empty-state">
            <BrainCircuit size={38} />

            <h3>No AI Findings Available</h3>

            <p>
              No AI-generated anomalies have been recorded.
              Submit a network observation to the AI service
              to generate an analysis.
            </p>
          </div>

        ) : (

          <div className="ai-findings-list">

            {aiEvents.map((event) => (

              <div
                className="ai-finding"
                key={event.id}
              >

                <div className="ai-finding-icon">
                  <ShieldAlert size={20} />
                </div>

                <div className="ai-finding-content">

                  <h4>{event.event_type}</h4>

                  <p>{event.description}</p>

                  <span>
                    <Clock size={13} />

                    {" "}{formatDate(event.detected_at)}
                  </span>

                  <p>
                    Anomaly score:{" "}
                    {Number(event.confidence_score || 0).toFixed(2)}
                    /100
                  </p>

                  <p>
                    Model: Isolation Forest
                  </p>

                  <p>
                    Status: {event.status}
                  </p>

                </div>

                <span
                  className={`module-badge ${
                    String(event.severity || "low").toLowerCase()
                  }`}
                >
                  {event.severity}
                </span>

              </div>

            ))}

          </div>

        )}

      </div>

      <div className="module-section">

        <div className="module-section-heading">

          <div>
            <h3>Analyst Recommendations</h3>

            <p>
              General actions for investigating detected anomalies.
            </p>
          </div>

          <Lightbulb size={21} />

        </div>

        <div className="recommendation-item">
          <Activity size={19} />
          Investigate unusual network connections.
        </div>

        <div className="recommendation-item">
          <Activity size={19} />
          Review the source and destination of suspicious traffic.
        </div>

        <div className="recommendation-item">
          <Activity size={19} />
          Investigate repeated anomalies and document findings.
        </div>

      </div>

    </div>

  );
};

export default AIAnalysis;