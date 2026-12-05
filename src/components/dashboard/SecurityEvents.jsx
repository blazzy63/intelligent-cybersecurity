import {
  AlertTriangle,
  ShieldCheck,
  Activity,
  Eye,
  RefreshCw
} from "lucide-react";

import useSecurityEvents from "../../hooks/useSecurityEvents";

const formatDate = (dateValue) => {
  if (!dateValue) return "Unknown";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Unknown";
  }

  return date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short"
  });
};

const SecurityEvents = () => {
  const {
    events,
    loading,
    error,
    refreshEvents
  } = useSecurityEvents({ limit: 5 });

  return (
    <div className="security-events">

      {/* Heading */}

      <div className="events-heading">

        <div>
          <h3>Recent Security Events</h3>

          <p>
            Latest activities detected by the monitoring system.
          </p>
        </div>

        <div className="events-icon">
          <Activity size={21} />
        </div>

      </div>

      {/* Loading State */}

      {loading && (
        <div className="threat-empty-state">
          <RefreshCw size={28} />

          <h3>Loading Security Events</h3>

          <p>
            Retrieving security events from PostgreSQL...
          </p>
        </div>
      )}

      {/* Error State */}

      {!loading && error && (
        <div className="threat-empty-state">

          <AlertTriangle size={30} />

          <h3>Unable to Load Security Events</h3>

          <p>{error}</p>

          <button
            type="button"
            onClick={refreshEvents}
            className="threat-filter-button"
          >
            Try Again
          </button>

        </div>
      )}

      {/* Events Table */}

      {!loading && !error && (

        <div className="events-table-container">

          {events.length === 0 ? (

            <div className="threat-empty-state">

              <ShieldCheck size={35} />

              <h3>No Security Events</h3>

              <p>
                No security events have been recorded yet.
              </p>

            </div>

          ) : (

            <table className="events-table">

              <thead>
                <tr>
                  <th>SECURITY EVENT</th>
                  <th>IP ADDRESS</th>
                  <th>EVENT TYPE</th>
                  <th>SEVERITY</th>
                  <th>TIME DETECTED</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>

                {events.map((item) => {

                  const severity = (
                    item.severity || "low"
                  ).toLowerCase();

                  const status = (
                    item.status || "new"
                  ).toLowerCase();

                  const eventDescription =
                    item.description ||
                    item.event_type ||
                    "Security event detected";

                  const ipAddress =
                    item.source_ip ||
                    item.destination_ip ||
                    "Not available";

                  const statusLabel = status
                    .replace("_", " ")
                    .replace(/\b\w/g, (letter) =>
                      letter.toUpperCase()
                    );

                  const severityLabel =
                    severity.charAt(0).toUpperCase() +
                    severity.slice(1);

                  return (

                    <tr key={item.id}>

                      <td>
                        <div className="event-name">

                          <AlertTriangle size={16} />

                          {eventDescription}

                        </div>
                      </td>

                      <td>{ipAddress}</td>

                      <td>{item.event_type}</td>

                      <td>

                        <span
                          className={`severity-badge ${severity}`}
                        >
                          {severityLabel}
                        </span>

                      </td>

                      <td>
                        {formatDate(item.detected_at)}
                      </td>

                      <td>

                        <span
                          className={`event-status ${status.replace("_", "-")}`}
                        >
                          {statusLabel}
                        </span>

                      </td>

                    </tr>

                  );

                })}

              </tbody>

            </table>

          )}

        </div>

      )}

      {/* Footer */}

      <div className="events-footer">

        <div>
          <ShieldCheck size={16} />

          <span>
            Security events retrieved from the CyberGuard database.
          </span>
        </div>

        <button
          type="button"
          onClick={refreshEvents}
          disabled={loading}
        >
          <RefreshCw size={15} />

          Refresh Events
        </button>

      </div>

    </div>
  );
};

export default SecurityEvents;