import { useState, useEffect } from "react";

import {
  Network,
  Wifi,
  Activity,
  Server,
  ShieldCheck,
  Monitor,
  ArrowDown,
  RefreshCw,
  AlertTriangle,
  Plus,
  X,
  Save,
  MoreVertical,
  Eye,
  CheckCircle,
  Clock,
  Ban
} from "lucide-react";

import useDevices from "../hooks/useDevices";

import {
  addDevice,
  updateDeviceStatus
} from "../services/deviceService";

const initialForm = {
  device_name: "",
  ip_address: "",
  mac_address: "",
  device_type: "Workstation",
  operating_system: ""
};

const NetworkMonitoring = () => {
  const {
    devices,
    loading,
    error,
    refreshDevices
  } = useDevices();

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [openActionId, setOpenActionId] = useState(null);
  const [updatingDevice, setUpdatingDevice] = useState(null);
  const [selectedDevice, setSelectedDevice] = useState(null);

  // Close Actions menu when clicking outside device action cells
  useEffect(() => {
    const handleOutsideClick = (event) => {
      const clickedInsideDeviceActions = event.target.closest(
        ".device-actions-cell"
      );

      if (!clickedInsideDeviceActions) {
        setOpenActionId(null);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, []);

  // Close Device Details modal using Escape key
  useEffect(() => {
    const handleEscapeKey = (event) => {
      if (event.key === "Escape") {
        setSelectedDevice(null);
      }
    };

    document.addEventListener("keydown", handleEscapeKey);

    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, []);

  const activeDevices = devices.filter(
    (device) => device.status === "active"
  ).length;

  const inactiveDevices = devices.filter(
    (device) => device.status === "inactive"
  ).length;

  const maintenanceDevices = devices.filter(
    (device) => device.status === "maintenance"
  ).length;

  const networkStats = [
    {
      title: "Registered Devices",
      value: loading ? "..." : devices.length,
      icon: Monitor,
      color: "blue"
    },
    {
      title: "Active Devices",
      value: loading ? "..." : activeDevices,
      icon: ShieldCheck,
      color: "green"
    },
    {
      title: "Inactive Devices",
      value: loading ? "..." : inactiveDevices,
      icon: ArrowDown,
      color: "purple"
    },
    {
      title: "Under Maintenance",
      value: loading ? "..." : maintenanceDevices,
      icon: Activity,
      color: "green"
    }
  ];

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Register a new device
  const handleRegisterDevice = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    if (
      !formData.device_name.trim() ||
      !formData.ip_address.trim() ||
      !formData.device_type
    ) {
      setFormError("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);

      await addDevice({
        device_name: formData.device_name.trim(),
        ip_address: formData.ip_address.trim(),
        mac_address: formData.mac_address.trim(),
        device_type: formData.device_type,
        operating_system: formData.operating_system.trim()
      });

      setFormData(initialForm);
      setShowForm(false);

      setSuccessMessage("Device registered successfully.");

      await refreshDevices();

    } catch (err) {
      setFormError(
        err.message || "Unable to register device. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Update device status
  const handleStatusChange = async (device, newStatus) => {
    setOpenActionId(null);
    setSuccessMessage("");

    if (device.status === newStatus) {
      return;
    }

    try {
      setUpdatingDevice(device.id);

      await updateDeviceStatus(device.id, newStatus);

      setSuccessMessage(
        `${device.device_name} status updated to ${newStatus}.`
      );

      await refreshDevices();

    } catch (err) {
      setSuccessMessage("");

      alert(
        err.message || "Unable to update device status."
      );
    } finally {
      setUpdatingDevice(null);
    }
  };

  return (
    <div className="network-monitoring-page">

      {/* Page Heading */}
      <div className="network-page-heading">
        <div>
          <h1>Network Monitoring</h1>

          <p>
            Monitor registered devices and network infrastructure.
          </p>
        </div>

        <span className="network-live-status">
          <span></span>
          Device Monitoring Active
        </span>
      </div>

      {/* Network Statistics */}
      <div className="network-stat-grid">

        {networkStats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="network-stat-card" key={stat.title}>

              <div className={`network-stat-icon ${stat.color}`}>
                <Icon size={22} />
              </div>

              <p>{stat.title}</p>

              <h2>{stat.value}</h2>

            </div>
          );
        })}

      </div>

      {/* Network Overview */}
      <div className="network-overview-panel">

        <div className="network-panel-heading">

          <div>
            <h3>Network Overview</h3>
            <p>Current registered device information</p>
          </div>

          <Network size={22} />

        </div>

        <div className="network-overview-content">

          <div className="network-overview-icon">
            <Wifi size={42} />
          </div>

          <h2>Network Infrastructure</h2>

          <p>
            CyberGuard retrieves registered device information
            directly from its PostgreSQL database.
          </p>

          <span className="network-protection">
            <ShieldCheck size={16} />
            Device Database Connected
          </span>

        </div>

      </div>

      {/* Monitored Devices */}
      <div className="monitored-devices-panel">

        <div className="devices-heading">

          <div>
            <h3>Monitored Devices</h3>

            <p>
              Registered devices retrieved from PostgreSQL.
            </p>
          </div>

          <div className="devices-action-buttons">

            <button
              type="button"
              onClick={() => {
                setShowForm(!showForm);
                setFormError("");
                setSuccessMessage("");
              }}
              className="device-add-button"
            >
              {showForm ? <X size={16} /> : <Plus size={16} />}
              {showForm ? "Close Form" : "Add Device"}
            </button>

            <button
              type="button"
              onClick={refreshDevices}
              disabled={loading}
              className="threat-filter-button"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

          </div>

        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="device-success-message">
            <ShieldCheck size={17} />
            {successMessage}
          </div>
        )}

        {/* Registration Form */}
        {showForm && (
          <form
            className="device-registration-form"
            onSubmit={handleRegisterDevice}
          >

            <h3>Register New Device</h3>

            <p>
              Enter the details of the device you want CyberGuard
              to monitor.
            </p>

            <div className="device-form-grid">

              <div className="device-form-group">
                <label>Device Name *</label>

                <input
                  type="text"
                  name="device_name"
                  value={formData.device_name}
                  onChange={handleInputChange}
                  placeholder="e.g. Office Workstation"
                  required
                />
              </div>

              <div className="device-form-group">
                <label>IP Address *</label>

                <input
                  type="text"
                  name="ip_address"
                  value={formData.ip_address}
                  onChange={handleInputChange}
                  placeholder="e.g. 192.168.1.105"
                  required
                />
              </div>

              <div className="device-form-group">
                <label>MAC Address</label>

                <input
                  type="text"
                  name="mac_address"
                  value={formData.mac_address}
                  onChange={handleInputChange}
                  placeholder="e.g. 00:1A:2B:3C:4D:5E"
                />
              </div>

              <div className="device-form-group">
                <label>Device Type *</label>

                <select
                  name="device_type"
                  value={formData.device_type}
                  onChange={handleInputChange}
                  required
                >
                  <option value="Workstation">Workstation</option>
                  <option value="Server">Server</option>
                  <option value="Router">Router</option>
                  <option value="Firewall">Firewall</option>
                  <option value="Laptop">Laptop</option>
                  <option value="Mobile Device">Mobile Device</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="device-form-group">
                <label>Operating System</label>

                <input
                  type="text"
                  name="operating_system"
                  value={formData.operating_system}
                  onChange={handleInputChange}
                  placeholder="e.g. Windows 11"
                />
              </div>

            </div>

            {formError && (
              <div className="device-form-error">
                <AlertTriangle size={17} />
                {formError}
              </div>
            )}

            <button
              type="submit"
              className="device-submit-button"
              disabled={saving}
            >
              <Save size={17} />
              {saving ? "Registering..." : "Register Device"}
            </button>

          </form>
        )}

        {/* Loading State */}
        {loading && (
          <div className="threat-empty-state">
            <RefreshCw size={30} />
            <h3>Loading Devices</h3>
            <p>Retrieving registered devices...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="threat-empty-state">
            <AlertTriangle size={35} />
            <h3>Unable to Load Devices</h3>
            <p>{error}</p>

            <button
              type="button"
              onClick={refreshDevices}
              className="threat-filter-button"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Device Table */}
        {!loading && !error && (
          <div className="devices-table-container">

            {devices.length === 0 ? (

              <div className="threat-empty-state">
                <Server size={38} />
                <h3>No Registered Devices</h3>

                <p>
                  No devices have been registered in CyberGuard yet.
                </p>
              </div>

            ) : (

              <table className="devices-table">

                <thead>
                  <tr>
                    <th>DEVICE NAME</th>
                    <th>IP ADDRESS</th>
                    <th>DEVICE TYPE</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>

                  {devices.map((device) => {

                    const deviceStatus =
                      device.status || "inactive";

                    return (
                      <tr key={device.id}>

                        <td>{device.device_name}</td>

                        <td>{device.ip_address}</td>

                        <td>
                          {device.device_type || "Unknown"}
                        </td>

                        <td>
                          <span
                            className={
                              deviceStatus === "active"
                                ? "device-online"
                                : "device-offline"
                            }
                          >
                            <span></span>
                            {deviceStatus}
                          </span>
                        </td>

                        {/* Actions Menu */}
                        <td className="device-actions-cell">

                          <button
                            type="button"
                            className="device-action-menu-button"
                            onClick={() =>
                              setOpenActionId(
                                openActionId === device.id
                                  ? null
                                  : device.id
                              )
                            }
                            disabled={updatingDevice === device.id}
                          >
                            <MoreVertical size={19} />
                          </button>

                          {openActionId === device.id && (
                            <div className="device-action-dropdown">

                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedDevice(device);
                                  setOpenActionId(null);
                                }}
                              >
                                <Eye size={15} />
                                View Details
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(device, "active")
                                }
                              >
                                <CheckCircle size={15} />
                                Set Active
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(device, "inactive")
                                }
                              >
                                <Ban size={15} />
                                Set Inactive
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(device, "maintenance")
                                }
                              >
                                <Clock size={15} />
                                Set Maintenance
                              </button>

                            </div>
                          )}

                          {updatingDevice === device.id && (
                            <span className="device-updating-text">
                              Updating...
                            </span>
                          )}

                        </td>

                      </tr>
                    );
                  })}

                </tbody>

              </table>
            )}

          </div>
        )}

        {/* Device Details Modal */}
        {selectedDevice && (
          <div
            className="device-details-overlay"
            onClick={() => setSelectedDevice(null)}
          >

            <div
              className="device-details-modal"
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="device-details-heading"
            >

              <button
                type="button"
                className="device-details-close"
                onClick={() => setSelectedDevice(null)}
                aria-label="Close device details"
              >
                <X size={20} />
              </button>

              <h3 id="device-details-heading">Device Details</h3>

              <div className="device-details-list">

                <p>
                  <strong>Device Name:</strong>
                  {selectedDevice.device_name}
                </p>

                <p>
                  <strong>IP Address:</strong>
                  {selectedDevice.ip_address}
                </p>

                <p>
                  <strong>MAC Address:</strong>
                  {selectedDevice.mac_address || "Not provided"}
                </p>

                <p>
                  <strong>Device Type:</strong>
                  {selectedDevice.device_type || "Unknown"}
                </p>

                <p>
                  <strong>Operating System:</strong>
                  {selectedDevice.operating_system || "Not provided"}
                </p>

                <p>
                  <strong>Status:</strong>
                  {selectedDevice.status}
                </p>

              </div>

            </div>

          </div>
        )}

        <div className="devices-footer">
          <Activity size={15} />

          <span>
            Device information is retrieved from the CyberGuard database.
            Live traffic collection is not yet configured.
          </span>
        </div>

      </div>

    </div>
  );
};

export default NetworkMonitoring;