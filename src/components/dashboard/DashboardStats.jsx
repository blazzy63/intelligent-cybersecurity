import { useCallback, useEffect, useState } from "react";

import {
  Activity,
  ShieldAlert,
  ShieldCheck,
  Monitor,
  Wifi,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { getDashboardStats } from "../../services/dashboardService";

const DashboardStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = useCallback(async () => {
    try {
      setError("");

      const response = await getDashboardStats();

      if (!response.success) {
        throw new Error(
          response.message || "Unable to load dashboard statistics."
        );
      }

      setStats(response.stats);

    } catch (err) {
      setError(
        err.message || "Failed to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();

    const interval = setInterval(fetchStats, 30000);

    return () => clearInterval(interval);
  }, [fetchStats]);

  const statCards = [
    {
      title: "Total Monitored Devices",
      value: stats?.totalDevices ?? 0,
      description: "Registered devices",
      icon: Monitor,
      color: "purple",
    },
    {
      title: "Active Devices",
      value: stats?.activeDevices ?? 0,
      description: "Currently marked active",
      icon: Wifi,
      color: "blue",
    },
    {
      title: "Total Security Events",
      value: stats?.totalEvents ?? 0,
      description: "Recorded security events",
      icon: Activity,
      color: "blue",
    },
    {
      title: "Active Threats",
      value: stats?.activeThreats ?? 0,
      description: "High and critical events",
      icon: ShieldAlert,
      color: "red",
    },
    {
      title: "Open Incidents",
      value: stats?.openIncidents ?? 0,
      description: "Awaiting resolution",
      icon: AlertCircle,
      color: "red",
    },
    {
      title: "Resolved Incidents",
      value: stats?.resolvedIncidents ?? 0,
      description: "Resolved or closed",
      icon: ShieldCheck,
      color: "green",
    },
  ];

  if (loading && !stats) {
    return (
      <div className="dashboard-stats">
        <div className="stat-card">
          <p className="stat-title">Loading dashboard statistics...</p>
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="dashboard-stats">
        <div className="stat-card">
          <p className="stat-title">{error}</p>

          <button onClick={fetchStats} type="button">
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-stats">
      {statCards.map((stat) => {
        const Icon = stat.icon;

        return (
          <div className="stat-card" key={stat.title}>
            <div className="stat-card-top">
              <div>
                <p className="stat-title">{stat.title}</p>

                <h2 className="stat-value">
                  {stat.value.toLocaleString()}
                </h2>
              </div>

              <div className={`stat-icon ${stat.color}`}>
                <Icon size={23} />
              </div>
            </div>

            <div className="stat-card-bottom">
              <span className={`stat-change ${stat.color}`}>
                Live
              </span>

              <span className="stat-description">
                {stat.description}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default DashboardStats;