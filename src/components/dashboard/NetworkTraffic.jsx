import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

import { Activity } from 'lucide-react';

const NetworkTraffic = () => {

  const trafficData = [
    { time: '08:00', incoming: 120, outgoing: 80 },
    { time: '09:00', incoming: 180, outgoing: 110 },
    { time: '10:00', incoming: 150, outgoing: 130 },
    { time: '11:00', incoming: 240, outgoing: 160 },
    { time: '12:00', incoming: 200, outgoing: 140 },
    { time: '13:00', incoming: 280, outgoing: 190 },
    { time: '14:00', incoming: 230, outgoing: 170 },
    { time: '15:00', incoming: 320, outgoing: 210 }
  ];

  return (

    <div className="network-traffic">

      <div className="traffic-heading">

        <div>
          <h3>Network Traffic Monitoring</h3>

          <p>
            Incoming and outgoing network traffic
          </p>
        </div>

        <div className="traffic-icon">
          <Activity size={21} />
        </div>

      </div>

      <div className="traffic-chart">

        <ResponsiveContainer width="100%" height="100%">

          <LineChart data={trafficData}>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#243149"
            />

            <XAxis
              dataKey="time"
              stroke="#94a3b8"
              fontSize={11}
            />

            <YAxis
              stroke="#94a3b8"
              fontSize={11}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: '#111c30',
                border: '1px solid #243149',
                borderRadius: '10px',
                color: '#ffffff'
              }}
              formatter={(value) => [`${value} Mbps`]}
            />

            <Legend />

            <Line
              type="monotone"
              dataKey="incoming"
              name="Incoming Traffic"
              stroke="#00d4ff"
              strokeWidth={3}
              dot={false}
            />

            <Line
              type="monotone"
              dataKey="outgoing"
              name="Outgoing Traffic"
              stroke="#8b5cf6"
              strokeWidth={3}
              dot={false}
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

    </div>

  );

};

export default NetworkTraffic;