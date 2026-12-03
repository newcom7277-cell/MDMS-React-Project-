import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import type { ZonePerformance } from "../types/enterpriseDashboardTypes";

interface ZoneRevenueChartProps {
  data: ZonePerformance[];
}

const COLORS = ["#2563eb", "#14b8a6", "#f59e0b", "#8b5cf6"];

const ZoneRevenueChart = ({
  data,
}: ZoneRevenueChartProps) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      {/* Chart heading */}
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-800">
          Revenue by Zone
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Revenue contribution from each zone
        </p>
      </div>

      {/* Donut chart */}
      <div className="w-full h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="revenueInr"
              nameKey="zoneName"
              cx="50%"
              cy="45%"
              innerRadius={65}
              outerRadius={100}
              paddingAngle={3}
            >
              {data.map((zone, index) => (
                <Cell
                  key={zone.zoneId}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <Tooltip
              formatter={(value) => [
                `₹${Number(value).toLocaleString("en-IN", {
                  maximumFractionDigits: 2,
                })}`,
                "Revenue",
              ]}
            />

            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ZoneRevenueChart;