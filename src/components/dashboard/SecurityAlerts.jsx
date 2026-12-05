import {
  Bell,
  ShieldAlert,
  AlertTriangle,
  Info,
  Clock,
  RefreshCw
} from "lucide-react";

import useSecurityEvents from "../../hooks/useSecurityEvents";

const getIcon = (severity) => {
  switch (severity?.toLowerCase()) {
    case "critical":
      return ShieldAlert;
    case "high":
      return AlertTriangle;
    default:
      return Info;
  }
};

const formatTime = (value) => {
  if (!value) return "Time unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Time unavailable";
  }

  return date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short"
  });
};

const SecurityAlerts = () => {
  const {
    events,
    loading,
    error,
    refreshEvents
  } = useSecurityEvents({ limit: 5 });

  return (
    <div className="security-alerts">

      <div className="alerts-heading">
        <div className="alerts-title">
          <div className="alerts-main-icon">
            <Bell size={21} />
          </div>

          <div>
            <h3>Security Alerts</h3>
            <p>Recent notifications from security monitoring</p>
          </div>
        </div>

        <span className="alerts-count">
          {events.length} Alerts
        </span>
      </div>

      {loading ? (
        <div className="threat-empty-state">
          <RefreshCw size={25} />
          <p>Loading security alerts...</p>
        </div>
      ) : error ? (
        <div className="threat-empty-state">
          <p>{error}</p>

          <button type="button" onClick={refreshEvents}>
            Retry
          </button>
        </div>
      ) : events.length === 0 ? (
        <div className="threat-empty-state">
          <Info size={30} />
          <h3>No Security Alerts</h3>
          <p>No security events have been recorded.</p>
        </div>
      ) : (
        <div className="alerts-list">
          {events.map((alert) => {
            const severity = alert.severity || "low";
            const Icon = getIcon(severity);

            return (
              <div className="alert-item" key={alert.id}>
                <div
                  className={`alert-icon ${severity.toLowerCase()}`}
                >
                  <Icon size={20} />
                </div>

                <div className="alert-content">
                  <div className="alert-title-row">
                    <h4>
                      {alert.event_type || "Security Event"}
                    </h4>

                    <span
                      className={`alert-severity ${severity.toLowerCase()}`}
                    >
                      {severity}
                    </span>
                  </div>

                  <p>
                    {alert.description || "Security event detected."}
                  </p>

                  <span className="alert-time">
                    <Clock size={13} />
                    {formatTime(alert.detected_at)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button
        className="view-alerts-button"
        type="button"
        onClick={refreshEvents}
        disabled={loading}
      >
        Refresh Alerts
        <RefreshCw size={16} />
      </button>

    </div>
  );
};

export default SecurityAlerts;