import {
  Cpu,
  HardDrive,
  Wifi,
  Server,
  Activity,
  CheckCircle
} from 'lucide-react';

const SystemHealth = () => {

  const systemMetrics = [
    {
      title: 'CPU Usage',
      value: 42,
      unit: '%',
      icon: Cpu,
      color: 'blue'
    },
    {
      title: 'Memory Usage',
      value: 68,
      unit: '%',
      icon: HardDrive,
      color: 'purple'
    },
    {
      title: 'Network Usage',
      value: 35,
      unit: '%',
      icon: Wifi,
      color: 'green'
    },
    {
      title: 'Server Load',
      value: 28,
      unit: '%',
      icon: Server,
      color: 'orange'
    }
  ];

  return (
    <div className="system-health">

      <div className="health-heading">
        <div>
          <h3>System Health Monitoring</h3>
          <p>Current performance of monitored systems</p>
        </div>

        <span className="health-status">
          <CheckCircle size={16} />
          All Systems Operational
        </span>
      </div>

      <div className="health-metrics">

        {systemMetrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div className="health-metric" key={metric.title}>

              <div className="health-metric-top">
                <div className={`health-icon ${metric.color}`}>
                  <Icon size={21} />
                </div>

                <span>{metric.title}</span>
              </div>

              <div className="health-value">
                <h2>{metric.value}%</h2>
                <Activity size={17} />
              </div>

              <div className="health-progress">
                <div
                  className={`health-progress-fill ${metric.color}`}
                  style={{ width: `${metric.value}%` }}
                ></div>
              </div>

            </div>
          );
        })}

      </div>

      <div className="health-footer">
        <Activity size={16} />
        <span>System performance is within normal operating ranges.</span>
      </div>

    </div>
  );
};

export default SystemHealth;