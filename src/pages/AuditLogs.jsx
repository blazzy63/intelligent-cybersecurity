import { useEffect, useMemo, useState } from "react";

import {
  ShieldCheck,
  Activity,
  Users,
  Search,
  RefreshCw,
  Clock,
  Globe,
  FileText,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

import { auditService } from "../services/auditService";

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [resourceFilter, setResourceFilter] = useState("all");

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await auditService.getAll();

      setLogs(response.logs || []);
    } catch (err) {
      console.error("Audit logs error:", err);

      setError(err.message || "Unable to retrieve audit logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        log.action?.toLowerCase().includes(searchText) ||
        log.full_name?.toLowerCase().includes(searchText) ||
        log.email?.toLowerCase().includes(searchText) ||
        log.resource_type?.toLowerCase().includes(searchText) ||
        log.resource_id?.toString().includes(searchText) ||
        log.ip_address?.toLowerCase().includes(searchText) ||
        JSON.stringify(log.details || {})
          .toLowerCase()
          .includes(searchText);

      const matchesAction =
        actionFilter === "all" || log.action === actionFilter;

      const matchesResource =
        resourceFilter === "all" ||
        log.resource_type === resourceFilter;

      return matchesSearch && matchesAction && matchesResource;
    });
  }, [logs, search, actionFilter, resourceFilter]);

  const uniqueActions = [
    ...new Set(logs.map((log) => log.action).filter(Boolean)),
  ];

  const uniqueResources = [
    ...new Set(
      logs.map((log) => log.resource_type).filter(Boolean)
    ),
  ];

  const uniqueUsers = new Set(
    logs.map((log) => log.user_id).filter(Boolean)
  ).size;

  const formatDate = (date) => {
    if (!date) return "Unknown";

    return new Date(date).toLocaleString();
  };

  const formatAction = (action) => {
    if (!action) return "Unknown activity";

    return action
      .replace(/\./g, " ")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  return (
    <div className="module-page">

      {/* PAGE HEADER */}
      <div className="module-heading">
        <div>
          <h1>Global Audit Logs</h1>

          <p>
            Monitor, review and investigate security activities
            across CyberGuard.
          </p>
        </div>

        <span className="module-status">
          <ShieldCheck size={16} />
          Administrator Access
        </span>
      </div>

      {/* STATISTICS */}
      <div className="module-stat-grid">

        <div className="module-stat-card">
          <Activity size={23} />
          <p>Total Activities</p>
          <h2>{logs.length}</h2>
        </div>

        <div className="module-stat-card">
          <Users size={23} />
          <p>Users Involved</p>
          <h2>{uniqueUsers}</h2>
        </div>

        <div className="module-stat-card">
          <FileText size={23} />
          <p>Activity Types</p>
          <h2>{uniqueActions.length}</h2>
        </div>

        <div className="module-stat-card">
          <Globe size={23} />
          <p>Resource Types</p>
          <h2>{uniqueResources.length}</h2>
        </div>

      </div>

      {/* AUDIT LOG SECTION */}
      <div className="module-section">

        <div className="module-section-heading">
          <div>
            <h3>Activity Records</h3>
            <p>Review recorded activities and user actions.</p>
          </div>

          <button
            type="button"
            className="report-download-button"
            onClick={fetchLogs}
            disabled={loading}
            title="Refresh audit logs"
          >
            <RefreshCw
              size={18}
              className={loading ? "audit-spinning" : ""}
            />
          </button>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="audit-filter-container">

          <div className="audit-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search activities, users, IP addresses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
          >
            <option value="all">All Activities</option>

            {uniqueActions.map((action) => (
              <option key={action} value={action}>
                {formatAction(action)}
              </option>
            ))}
          </select>

          <select
            value={resourceFilter}
            onChange={(e) => setResourceFilter(e.target.value)}
          >
            <option value="all">All Resources</option>

            {uniqueResources.map((resource) => (
              <option key={resource} value={resource}>
                {resource}
              </option>
            ))}
          </select>

        </div>

        {/* LOADING */}
        {loading && (
          <div className="audit-message">
            <RefreshCw size={20} className="audit-spinning" />
            <p>Loading audit records...</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="audit-message audit-error">
            <AlertCircle size={22} />
            <p>{error}</p>

            <button type="button" onClick={fetchLogs}>
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredLogs.length === 0 && (
          <div className="audit-message">
            <FileText size={28} />
            <h3>No Audit Records Found</h3>

            <p>
              {logs.length === 0
                ? "No activities have been recorded yet."
                : "No records match your current search or filters."}
            </p>
          </div>
        )}

        {/* AUDIT TABLE */}
        {!loading && !error && filteredLogs.length > 0 && (
          <div className="audit-table-wrapper">

            <table className="audit-table">

              <thead>
                <tr>
                  <th>Activity</th>
                  <th>User</th>
                  <th>Resource</th>
                  <th>IP Address</th>
                  <th>Date & Time</th>
                </tr>
              </thead>

              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.id}>

                    <td>
                      <div className="audit-action">
                        <CheckCircle size={17} />
                        <span>{formatAction(log.action)}</span>
                      </div>
                    </td>

                    <td>
                      <div className="audit-user">
                        <strong>
                          {log.full_name || "Unknown User"}
                        </strong>

                        <small>
                          {log.email || "No email available"}
                        </small>
                      </div>
                    </td>

                    <td>
                      <div className="audit-resource">
                        <strong>
                          {log.resource_type || "General"}
                        </strong>

                        <small>
                          ID: {log.resource_id || "N/A"}
                        </small>
                      </div>
                    </td>

                    <td>{log.ip_address || "N/A"}</td>

                    <td>
                      <div className="audit-date">
                        <Clock size={15} />
                        <span>{formatDate(log.created_at)}</span>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

        {/* FOOTER */}
        {!loading && !error && logs.length > 0 && (
          <div className="audit-footer">
            <Activity size={16} />
            Showing {filteredLogs.length} of {logs.length} audit records.
          </div>
        )}

      </div>
    </div>
  );
};

export default AuditLogs;