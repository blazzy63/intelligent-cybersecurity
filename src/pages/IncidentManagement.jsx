import { useEffect, useMemo, useState } from "react";

import { userService } from "../services/userService";
import { incidentService } from "../services/incidentService";

import "../styles/IncidentManagement.css";

import {
  ClipboardList,
  Clock,
  ShieldAlert,
  CheckCircle,
  AlertTriangle,
  Search,
  RefreshCw,
  Plus,
  Eye,
  X,
  Activity,
  User,
  Save,
  UserCheck,
  History,
  ArrowRight,
  FileText,
  CircleDot,
} from "lucide-react";

import { useIncidents } from "../hooks/useIncidents";


const IncidentManagement = () => {

  const {
    incidents,
    loading,
    error,
    refreshIncidents,
    updateIncident,
    createIncident
  } = useIncidents();


  // ==========================================
  // STATE MANAGEMENT
  // ==========================================

  const [search, setSearch] = useState("");

  const [severityFilter, setSeverityFilter] = useState("all");

  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedIncident, setSelectedIncident] = useState(null);

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");

  const [analysts, setAnalysts] = useState([]);

  const [analystsLoading, setAnalystsLoading] = useState(false);

  const [analystsError, setAnalystsError] = useState("");


  // ACTIVITY HISTORY STATE

  const [activities, setActivities] = useState([]);

  const [activityLoading, setActivityLoading] = useState(false);

  const [activityError, setActivityError] = useState("");


  const [formData, setFormData] = useState({
    title: "",
    description: "",
    severity: "medium",
    event_id: ""
  });


  // ==========================================
  // LOAD ACTIVE ANALYSTS
  // ==========================================

  useEffect(() => {

    let isMounted = true;

    const loadAnalysts = async () => {

      try {

        setAnalystsLoading(true);

        setAnalystsError("");

        const response = await userService.getAnalysts();

        if (isMounted) {
          setAnalysts(response.analysts || []);
        }

      } catch (err) {

        if (isMounted) {
          setAnalystsError(
            err.message || "Unable to load analysts."
          );
        }

      } finally {

        if (isMounted) {
          setAnalystsLoading(false);
        }

      }

    };

    loadAnalysts();

    return () => {
      isMounted = false;
    };

  }, []);


  // ==========================================
  // LOAD INCIDENT ACTIVITY HISTORY
  // ==========================================

  useEffect(() => {

    let isMounted = true;

    const loadActivity = async () => {

      if (!selectedIncident?.id) {

        setActivities([]);

        setActivityError("");

        setActivityLoading(false);

        return;
      }

      try {

        setActivityLoading(true);

        setActivityError("");

        setActivities([]);

        const response = await incidentService.getActivity(
          selectedIncident.id
        );

        if (isMounted) {

          setActivities(response.activities || []);

        }

      } catch (err) {

        if (isMounted) {

          setActivityError(
            err.message || "Unable to retrieve incident activity."
          );

        }

      } finally {

        if (isMounted) {

          setActivityLoading(false);

        }

      }

    };

    loadActivity();

    return () => {
      isMounted = false;
    };

  }, [selectedIncident?.id]);


  // ==========================================
  // REFRESH ACTIVITY HISTORY
  // ==========================================

  const refreshActivity = async (incidentId) => {

    if (!incidentId) return;

    try {

      setActivityLoading(true);

      setActivityError("");

      const response = await incidentService.getActivity(incidentId);

      setActivities(response.activities || []);

    } catch (err) {

      setActivityError(
        err.message || "Unable to refresh incident activity."
      );

    } finally {

      setActivityLoading(false);

    }

  };


  // ==========================================
  // INCIDENT STATISTICS
  // ==========================================

  const statistics = useMemo(() => ({

    total: incidents.length,

    open: incidents.filter(
      item => item.status === "open"
    ).length,

    investigating: incidents.filter(
      item => item.status === "investigating"
    ).length,

    critical: incidents.filter(
      item =>
        item.severity === "critical" &&
        !["resolved", "closed"].includes(item.status)
    ).length,

    resolved: incidents.filter(
      item => ["resolved", "closed"].includes(item.status)
    ).length

  }), [incidents]);


  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredIncidents = useMemo(() => {

    return incidents.filter(item => {

      const searchValue = search.toLowerCase();

      const matchesSearch =

        (item.title || "").toLowerCase().includes(searchValue) ||

        (item.description || "").toLowerCase().includes(searchValue) ||

        (item.event_type || "").toLowerCase().includes(searchValue) ||

        (item.source_ip || "").toLowerCase().includes(searchValue);


      const matchesSeverity =

        severityFilter === "all" ||
        item.severity === severityFilter;


      const matchesStatus =

        statusFilter === "all" ||
        item.status === statusFilter;


      return matchesSearch && matchesSeverity && matchesStatus;

    });

  }, [incidents, search, severityFilter, statusFilter]);


  // ==========================================
  // DATE FORMATTING
  // ==========================================

  const formatDate = (date) => {

    if (!date) return "Not available";

    return new Date(date).toLocaleString();

  };


  // ==========================================
  // ACTIVITY DESCRIPTION
  // ==========================================

  const getActivityDescription = (activity) => {

    const details = activity.details || {};

    switch (activity.action) {

      case "incident.created":
        return "Incident was created";

      case "incident.assigned":
        return "Incident was assigned to an analyst";

      case "incident.unassigned":
        return "Incident was returned to the unassigned queue";

      case "incident.status_changed":
        return "Incident status was changed";

      case "incident.severity_changed":
        return "Incident severity was changed";

      case "incident.investigation_notes_updated":
        return "Investigation notes were updated";

      case "incident.resolution_notes_updated":
        return "Resolution notes were updated";

      default:
        return activity.action
          ?.replace(/^incident\./, "")
          .replace(/_/g, " ") || "Incident activity recorded";

    }

  };


  // ==========================================
  // ACTIVITY DETAILS
  // ==========================================

  const getActivityDetails = (activity) => {

    const details = activity.details || {};

    switch (activity.action) {

      case "incident.status_changed":
        return (
          <>
            {details.previous_status || "Unknown"}
            <ArrowRight size={13} />
            {details.new_status || "Unknown"}
          </>
        );

      case "incident.severity_changed":
        return (
          <>
            {details.previous_severity || "Unknown"}
            <ArrowRight size={13} />
            {details.new_severity || "Unknown"}
          </>
        );

      case "incident.assigned":

        return details.new_assignee
          ? `Assigned analyst ID: ${details.new_assignee}`
          : "Analyst assigned";

      case "incident.unassigned":
        return "Incident is now unassigned";

      case "incident.created":
        return details.severity
          ? `Initial severity: ${details.severity}`
          : "New incident registered";

      case "incident.investigation_notes_updated":
        return "Investigation information was modified.";

      case "incident.resolution_notes_updated":
        return "Resolution information was modified.";

      default:
        return "Activity recorded in the audit log.";

    }

  };


  // ==========================================
  // GET ACTIVITY ICON
  // ==========================================

  const getActivityIcon = (action) => {

    if (action?.includes("created")) {
      return <Plus size={17} />;
    }

    if (action?.includes("assigned")) {
      return <UserCheck size={17} />;
    }

    if (action?.includes("status")) {
      return <Activity size={17} />;
    }

    if (action?.includes("severity")) {
      return <AlertTriangle size={17} />;
    }

    if (action?.includes("notes")) {
      return <FileText size={17} />;
    }

    return <CircleDot size={17} />;

  };


  // ==========================================
  // CREATE INCIDENT
  // ==========================================

  const handleCreateIncident = async (e) => {

    e.preventDefault();

    try {

      setSaving(true);

      setMessage("");

      await createIncident({

        title: formData.title.trim(),

        description: formData.description.trim(),

        severity: formData.severity,

        event_id: formData.event_id
          ? Number(formData.event_id)
          : null

      });


      setFormData({

        title: "",
        description: "",
        severity: "medium",
        event_id: ""

      });


      setShowCreateModal(false);

      setMessage("Incident created successfully.");

    } catch (err) {

      setMessage(
        err.message || "Unable to create incident."
      );

    } finally {

      setSaving(false);

    }

  };


  // ==========================================
  // UPDATE INCIDENT
  // ==========================================

  const handleUpdateIncident = async (id, updates) => {

    try {

      setSaving(true);

      setMessage("");

      const response = await updateIncident(id, updates);


      if (response.incident) {

        setSelectedIncident(previous => ({

          ...previous,

          ...response.incident

        }));

      }


      await refreshActivity(id);

      setMessage("Incident updated successfully.");

    } catch (err) {

      setMessage(
        err.message || "Unable to update incident."
      );

    } finally {

      setSaving(false);

    }

  };


  // ==========================================
  // ASSIGN INCIDENT TO ANALYST
  // ==========================================

  const handleAssignAnalyst = async (analystId) => {

    const assignedTo = analystId
      ? Number(analystId)
      : null;

    try {

      setSaving(true);

      setMessage("");

      const response = await updateIncident(
        selectedIncident.id,
        { assigned_to: assignedTo }
      );


      const selectedAnalyst = analysts.find(
        analyst => Number(analyst.id) === assignedTo
      );


      setSelectedIncident(previous => ({

        ...previous,

        ...(response.incident || {}),

        assigned_to: assignedTo,

        assigned_user: selectedAnalyst?.full_name || null

      }));


      await refreshActivity(selectedIncident.id);


      setMessage(

        assignedTo

          ? "Incident assigned successfully."

          : "Incident returned to the unassigned queue."

      );

    } catch (err) {

      setMessage(
        err.message || "Unable to assign analyst."
      );

    } finally {

      setSaving(false);

    }

  };


  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {

    return (

      <div className="module-page">

        <div className="incident-loading">

          <RefreshCw
            className="incident-spinner"
            size={28}
          />

          <p>Loading security incidents...</p>

        </div>

      </div>

    );

  }


  // ==========================================
  // MAIN PAGE
  // ==========================================

  return (

    <div className="module-page incident-page">


      {/* PAGE HEADER */}

      <div className="module-heading">

        <div>

          <h1>Incident Management</h1>

          <p>
            Track, investigate and manage cybersecurity incidents.
          </p>

        </div>


        <div className="incident-header-actions">

          <button
            className="incident-refresh-btn"
            onClick={refreshIncidents}
          >

            <RefreshCw size={16} />

            Refresh

          </button>


          <button
            className="incident-create-btn"
            onClick={() => setShowCreateModal(true)}
          >

            <Plus size={17} />

            Create Incident

          </button>

        </div>

      </div>


      {/* NOTIFICATIONS */}

      {error && (

        <div className="incident-alert incident-error">
          {error}
        </div>

      )}


      {message && (

        <div className="incident-alert incident-success">
          {message}
        </div>

      )}


      {/* STATISTICS */}

      <div className="module-stat-grid incident-stats-grid">

        <div className="module-stat-card">

          <ClipboardList size={23} />

          <p>Total Incidents</p>

          <h2>{statistics.total}</h2>

        </div>


        <div className="module-stat-card critical-stat">

          <ShieldAlert size={23} />

          <p>Open Incidents</p>

          <h2>{statistics.open}</h2>

        </div>


        <div className="module-stat-card">

          <Activity size={23} />

          <p>Investigating</p>

          <h2>{statistics.investigating}</h2>

        </div>


        <div className="module-stat-card">

          <AlertTriangle size={23} />

          <p>Critical Incidents</p>

          <h2>{statistics.critical}</h2>

        </div>


        <div className="module-stat-card">

          <CheckCircle size={23} />

          <p>Resolved Incidents</p>

          <h2>{statistics.resolved}</h2>

        </div>

      </div>


      {/* INCIDENT REGISTER */}

      <div className="module-section">

        <div className="module-section-heading">

          <div>

            <h3>Security Incident Register</h3>

            <p>
              Live incidents retrieved from your CyberGuard database.
            </p>

          </div>

          <ShieldAlert size={21} />

        </div>


        {/* SEARCH AND FILTERS */}

        <div className="incident-filters">

          <div className="incident-search">

            <Search size={18} />

            <input
              type="text"
              placeholder="Search incidents, events or IP addresses..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

          </div>


          <select
            value={severityFilter}
            onChange={e => setSeverityFilter(e.target.value)}
          >

            <option value="all">All Severities</option>

            <option value="critical">Critical</option>

            <option value="high">High</option>

            <option value="medium">Medium</option>

            <option value="low">Low</option>

          </select>


          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >

            <option value="all">All Statuses</option>

            <option value="open">Open</option>

            <option value="investigating">Investigating</option>

            <option value="contained">Contained</option>

            <option value="resolved">Resolved</option>

            <option value="closed">Closed</option>

          </select>

        </div>


        {/* INCIDENT RECORDS */}

        <div className="incident-list">

          {filteredIncidents.map(incident => (

            <div
              className="incident-item"
              key={incident.id}
            >

              <div className="incident-icon">

                <ShieldAlert size={21} />

              </div>


              <div className="incident-content">

                <h4>{incident.title}</h4>

                <p>
                  INC-{String(incident.id).padStart(3, "0")}
                  {" · "}
                  {incident.event_type || "Security Incident"}
                </p>


                <span>

                  <Clock size={13} />

                  {formatDate(incident.created_at)}

                </span>


                <small>
                  Assigned to: {incident.assigned_user || "Unassigned"}
                </small>


                <small>
                  Source IP: {incident.source_ip || "N/A"}
                </small>

              </div>


              <div className="incident-labels">

                <span className={`module-badge ${incident.severity}`}>
                  {incident.severity}
                </span>


                <span className={`incident-status status-${incident.status}`}>
                  {incident.status}
                </span>


                <button
                  className="incident-view-btn"
                  onClick={() => setSelectedIncident(incident)}
                >

                  <Eye size={15} />

                  View

                </button>

              </div>

            </div>

          ))}


          {filteredIncidents.length === 0 && (

            <div className="incident-empty">

              <ClipboardList size={35} />

              <h3>No incidents found</h3>

              <p>
                Try changing your search or filters.
              </p>

            </div>

          )}

        </div>

      </div>


      {/* CREATE INCIDENT MODAL */}

      {showCreateModal && (

        <div className="incident-modal-overlay">

          <div className="incident-modal">

            <div className="incident-modal-header">

              <h2>Create New Incident</h2>

              <button
                onClick={() => setShowCreateModal(false)}
              >

                <X size={20} />

              </button>

            </div>


            <form onSubmit={handleCreateIncident}>

              <label>Incident Title</label>

              <input
                type="text"
                required
                maxLength={255}
                value={formData.title}
                onChange={e =>
                  setFormData({
                    ...formData,
                    title: e.target.value
                  })
                }
                placeholder="Enter incident title"
              />


              <label>Description</label>

              <textarea
                rows="4"
                value={formData.description}
                onChange={e =>
                  setFormData({
                    ...formData,
                    description: e.target.value
                  })
                }
                placeholder="Describe the incident..."
              />


              <label>Severity</label>

              <select
                value={formData.severity}
                onChange={e =>
                  setFormData({
                    ...formData,
                    severity: e.target.value
                  })
                }
              >

                <option value="low">Low</option>

                <option value="medium">Medium</option>

                <option value="high">High</option>

                <option value="critical">Critical</option>

              </select>


              <label>Related Security Event ID (Optional)</label>

              <input
                type="number"
                min="1"
                value={formData.event_id}
                onChange={e =>
                  setFormData({
                    ...formData,
                    event_id: e.target.value
                  })
                }
                placeholder="Enter event ID"
              />


              <button
                type="submit"
                className="incident-submit-btn"
                disabled={saving}
              >

                <Plus size={17} />

                {saving ? "Creating..." : "Create Incident"}

              </button>

            </form>

          </div>

        </div>

      )}


      {/* INCIDENT DETAILS MODAL */}

      {selectedIncident && (

        <div className="incident-modal-overlay">

          <div className="incident-modal incident-details-modal">

            <div className="incident-modal-header">

              <div>

                <h2>Incident Investigation</h2>

                <small>
                  Incident #{selectedIncident.id}
                </small>

              </div>


              <button
                onClick={() => setSelectedIncident(null)}
              >

                <X size={20} />

              </button>

            </div>


            <div className="incident-details-content">

              <h3>{selectedIncident.title}</h3>


              <p>
                {selectedIncident.description || "No description provided."}
              </p>


              {/* INCIDENT INFORMATION */}

              <div className="incident-detail-grid">

                <div>

                  <AlertTriangle size={17} />

                  <span>Severity</span>

                  <strong>{selectedIncident.severity}</strong>

                </div>


                <div>

                  <Activity size={17} />

                  <span>Status</span>

                  <strong>{selectedIncident.status}</strong>

                </div>


                <div>

                  <User size={17} />

                  <span>Assigned Analyst</span>

                  <strong>
                    {selectedIncident.assigned_user || "Unassigned"}
                  </strong>

                </div>


                <div>

                  <Clock size={17} />

                  <span>Created</span>

                  <strong>
                    {formatDate(selectedIncident.created_at)}
                  </strong>

                </div>

              </div>


              {/* MANAGE INVESTIGATION */}

              <div className="incident-update-section">

                <h3>Manage Investigation</h3>


                {/* ANALYST ASSIGNMENT */}

                <label>Assign Incident to Analyst</label>

                <select
                  value={selectedIncident.assigned_to || ""}
                  disabled={saving || analystsLoading}
                  onChange={e => handleAssignAnalyst(e.target.value)}
                >

                  <option value="">Unassigned</option>

                  {analysts.map(analyst => (

                    <option
                      key={analyst.id}
                      value={analyst.id}
                    >

                      {analyst.full_name} ({analyst.email})

                    </option>

                  ))}

                </select>


                {analystsLoading && (
                  <small>Loading analysts...</small>
                )}


                {analystsError && (

                  <small className="incident-error">
                    {analystsError}
                  </small>

                )}


                {/* CHANGE SEVERITY */}

                <label>Change Severity</label>

                <select
                  value={selectedIncident.severity}
                  disabled={saving}
                  onChange={e =>
                    handleUpdateIncident(
                      selectedIncident.id,
                      { severity: e.target.value }
                    )
                  }
                >

                  <option value="low">Low</option>

                  <option value="medium">Medium</option>

                  <option value="high">High</option>

                  <option value="critical">Critical</option>

                </select>


                {/* UPDATE STATUS */}

                <label>Update Status</label>

                <select
                  value={selectedIncident.status}
                  disabled={saving}
                  onChange={e =>
                    handleUpdateIncident(
                      selectedIncident.id,
                      { status: e.target.value }
                    )
                  }
                >

                  <option value="open">Open</option>

                  <option value="investigating">Investigating</option>

                  <option value="contained">Contained</option>

                  <option value="resolved">Resolved</option>

                  <option value="closed">Closed</option>

                </select>


                {/* INVESTIGATION NOTES */}

                <label>Investigation / Resolution Notes</label>

                <textarea
                  id="incident-notes"
                  rows="4"
                  defaultValue={selectedIncident.resolution_notes || ""}
                  placeholder="Enter investigation findings..."
                />


                <button
                  className="incident-submit-btn"
                  disabled={saving}
                  onClick={() =>
                    handleUpdateIncident(
                      selectedIncident.id,
                      {
                        resolution_notes:
                          document.getElementById("incident-notes").value
                      }
                    )
                  }
                >

                  <Save size={17} />

                  Save Investigation Notes

                </button>

              </div>


              {/* ==================================
                  INCIDENT ACTIVITY HISTORY
              ================================== */}

              <div className="incident-activity-section">

                <div className="incident-activity-heading">

                  <div>

                    <h3>
                      <History size={19} />
                      Investigation Activity History
                    </h3>

                    <p>
                      A record of actions performed on this incident.
                    </p>

                  </div>


                  <button
                    type="button"
                    className="incident-refresh-btn"
                    onClick={() => refreshActivity(selectedIncident.id)}
                    disabled={activityLoading}
                    title="Refresh activity history"
                  >

                    <RefreshCw
                      size={15}
                      className={activityLoading ? "incident-spinner" : ""}
                    />

                    Refresh

                  </button>

                </div>


                {/* ACTIVITY ERROR */}

                {activityError && (

                  <div className="incident-alert incident-error">

                    {activityError}

                  </div>

                )}


                {/* ACTIVITY LOADING */}

                {activityLoading && (

                  <div className="incident-activity-loading">

                    <RefreshCw
                      size={22}
                      className="incident-spinner"
                    />

                    <span>Loading investigation history...</span>

                  </div>

                )}


                {/* ACTIVITY TIMELINE */}

                {!activityLoading && !activityError && activities.length > 0 && (

                  <div className="incident-activity-list">

                    {activities.map(activity => (

                      <div
                        className="incident-activity-item"
                        key={activity.id}
                      >

                        <div className="incident-activity-icon">

                          {getActivityIcon(activity.action)}

                        </div>


                        <div className="incident-activity-body">

                          <div className="incident-activity-title">

                            <strong>
                              {getActivityDescription(activity)}
                            </strong>

                            <span className="incident-activity-date">
                              {formatDate(activity.created_at)}
                            </span>

                          </div>


                          <p className="incident-activity-user">

                            <User size={13} />

                            {activity.full_name || "System / Unknown User"}

                          </p>


                          <div className="incident-activity-details">

                            {getActivityDetails(activity)}

                          </div>

                        </div>

                      </div>

                    ))}

                  </div>

                )}


                {/* EMPTY ACTIVITY HISTORY */}

                {!activityLoading &&
                  !activityError &&
                  activities.length === 0 && (

                    <div className="incident-activity-empty">

                      <History size={30} />

                      <h4>No activity recorded yet</h4>

                      <p>
                        Actions performed on this incident will appear here.
                      </p>

                    </div>

                  )}

              </div>

            </div>

          </div>

        </div>

      )}

    </div>

  );

};


export default IncidentManagement;