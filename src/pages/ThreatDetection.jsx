import { useMemo, useState } from "react";

import {
  ShieldAlert,
  Search,
  Filter,
  AlertTriangle,
  Activity,
  ShieldCheck,
  RefreshCw
} from "lucide-react";

import useSecurityEvents from "../hooks/useSecurityEvents";

const ThreatDetection = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");

  const { events, loading, error } = useSecurityEvents();

  const threatStats = [
    {
      title: "Total Threats",
      value: events.length,
      icon: ShieldAlert,
      color: "blue"
    },
    {
      title: "Critical Threats",
      value: events.filter(
        (event) => event.severity === "critical"
      ).length,
      icon: AlertTriangle,
      color: "red"
    },
    {
      title: "Under Investigation",
      value: events.filter(
        (event) => event.status === "investigating"
      ).length,
      icon: Activity,
      color: "orange"
    },
    {
      title: "Resolved Threats",
      value: events.filter(
        (event) => event.status === "resolved"
      ).length,
      icon: ShieldCheck,
      color: "green"
    }
  ];

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (event.event_type || "").toLowerCase().includes(search) ||
        (event.description || "").toLowerCase().includes(search) ||
        (event.source_ip || "").toLowerCase().includes(search) ||
        (event.destination_ip || "").toLowerCase().includes(search);

      const matchesSeverity =
        severityFilter === "all" ||
        event.severity === severityFilter;

      const matchesStatus =
        statusFilter === "all" ||
        event.status === statusFilter;

      const matchesSource =
        sourceFilter === "all" ||
        event.detection_source === sourceFilter;

      return (
        matchesSearch &&
        matchesSeverity &&
        matchesStatus &&
        matchesSource
      );
    });
  }, [
    events,
    searchTerm,
    severityFilter,
    statusFilter,
    sourceFilter
  ]);

  return (
    <div className="threat-detection-page">

      {/* Page Heading */}
      <div className="threat-page-heading">
        <div>
          <h1>Threat Detection</h1>
          <p>
            Identify, monitor and investigate cybersecurity threats.
          </p>
        </div>

        <span className="threat-monitoring-status">
          <span></span>
          Monitoring Active
        </span>
      </div>

      {/* Statistics */}
      <div className="threat-stat-grid">
        {threatStats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="threat-stat-card" key={stat.title}>
              <div className={`threat-stat-icon ${stat.color}`}>
                <Icon size={22} />
              </div>

              <p>{stat.title}</p>

              <h2>{loading ? "..." : stat.value}</h2>
            </div>
          );
        })}
      </div>

      {/* Investigation Centre */}
      <div className="threat-investigation">

        <div className="investigation-heading">
          <div>
            <h3>Threat Investigation Centre</h3>
            <p>
              Search, filter and review detected security threats.
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="threat-search-area">

          <div className="threat-search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by IP address or threat name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filters */}
          <div className="threat-filter-controls">

            <div className="threat-filter-heading">
              <Filter size={17} />
              <span>Filters</span>
            </div>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="investigating">Investigating</option>
              <option value="resolved">Resolved</option>
              <option value="false_positive">False Positive</option>
            </select>

            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
            >
              <option value="all">All Sources</option>
              <option value="AI">AI Detection</option>
              <option value="manual_test">Manual Test</option>
              <option value="automatic">Automatic Detection</option>
            </select>

          </div>
        </div>

        {/* Results Count */}
        {!loading && !error && (
          <div className="threat-results-heading">
            <h3>Detected Events</h3>
            <span>{filteredEvents.length} events found</span>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="threat-empty-state">
            <RefreshCw size={30} />
            <h3>Loading Security Events</h3>
            <p>
              Retrieving threat records from the server...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="threat-empty-state">
            <AlertTriangle size={35} />
            <h3>Unable to Load Security Events</h3>
            <p>{error}</p>
          </div>
        )}

        {/* Events */}
        {!loading && !error && (
          <div className="threat-events-list">

            {filteredEvents.length === 0 ? (
              <div className="threat-empty-state">
                <ShieldCheck size={38} />
                <h3>No Security Events Found</h3>
                <p>
                  No security events match your search or selected filters.
                </p>
              </div>
            ) : (

              filteredEvents.map((event) => (

                <div className="threat-event-card" key={event.id}>

                  <div className="threat-event-main">

                    <div className="threat-event-title">
                      <h3>{event.event_type}</h3>

                      <p>
                        {event.description || "No description available."}
                      </p>
                    </div>

                    <span
                      className={`threat-severity ${(
                        event.severity || "unknown"
                      ).toLowerCase()}`}
                    >
                      {event.severity || "Unknown"}
                    </span>

                  </div>

                  {/* Event Information */}
                  <div className="threat-event-details">

                    <div className="threat-detail-item">
                      <span>Source IP</span>
                      <strong>{event.source_ip || "N/A"}</strong>
                    </div>

                    <div className="threat-detail-item">
                      <span>Detection Method</span>
                      <strong>{event.detection_source || "N/A"}</strong>
                    </div>

                    <div className="threat-detail-item">
                      <span>Status</span>
                      <strong className="threat-event-status">
                        {event.status || "N/A"}
                      </strong>
                    </div>

                    {event.detection_source === "AI" && (
                      <div className="threat-detail-item">
                        <span>AI Anomaly Score</span>
                        <strong>
                          {event.confidence_score ?? "N/A"}
                        </strong>
                      </div>
                    )}

                    <div className="threat-detail-item threat-detected-time">
                      <span>Detected At</span>
                      <strong>
                        {event.detected_at
                          ? new Date(event.detected_at).toLocaleString()
                          : "N/A"}
                      </strong>
                    </div>

                  </div>

                </div>

              ))
            )}

          </div>
        )}

      </div>
    </div>
  );
};

export default ThreatDetection;