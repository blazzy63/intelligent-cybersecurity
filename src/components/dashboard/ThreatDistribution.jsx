import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import { ShieldAlert, RefreshCw } from "lucide-react";

import useSecurityEvents from "../../hooks/useSecurityEvents";

const COLORS = {
  Critical: "#ef4444",
  High: "#f97316",
  Medium: "#f59e0b",
  Low: "#22c55e"
};

const ThreatDistribution = () => {
  const { events, loading, error, refreshEvents } =
    useSecurityEvents({ limit: 500 });

  const threatData = ["Critical", "High", "Medium", "Low"].map(
    (severity) => ({
      name: severity,
      value: events.filter(
        (event) =>
          event.severity?.toLowerCase() === severity.toLowerCase()
      ).length,
      color: COLORS[severity]
    })
  );

  const totalThreats = threatData.reduce(
    (total, item) => total + item.value,
    0
  );

  return (
    <div className="threat-distribution">

      <div className="chart-heading">
        <div>
          <h3>Threat Distribution</h3>
          <p>Security events by severity level</p>
        </div>

        <div className="chart-heading-icon">
          <ShieldAlert size={21} />
        </div>
      </div>

      {loading ? (
        <div className="threat-empty-state">
          <RefreshCw size={25} />
          <p>Loading threat distribution...</p>
        </div>
      ) : error ? (
        <div className="threat-empty-state">
          <p>{error}</p>
          <button type="button" onClick={refreshEvents}>
            Retry
          </button>
        </div>
      ) : (
        <>
          <div className="threat-chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={threatData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {threatData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <div className="chart-center">
              <h2>{totalThreats}</h2>
              <span>Total Events</span>
            </div>
          </div>

          <div className="threat-legend">
            {threatData.map((threat) => {
              const percentage = totalThreats
                ? Math.round((threat.value / totalThreats) * 100)
                : 0;

              return (
                <div className="legend-item" key={threat.name}>
                  <div className="legend-label">
                    <span
                      className="legend-dot"
                      style={{ backgroundColor: threat.color }}
                    />
                    <span>{threat.name}</span>
                  </div>

                  <strong>
                    {threat.value} ({percentage}%)
                  </strong>
                </div>
              );
            })}
          </div>
        </>
      )}

    </div>
  );
};

export default ThreatDistribution;