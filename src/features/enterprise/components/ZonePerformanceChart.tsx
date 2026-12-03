import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type { ZonePerformance } from "../types/enterpriseDashboardTypes";

interface ZonePerformanceChartProps {
  data: ZonePerformance[];
}

const ZonePerformanceChart = ({
  data,
}: ZonePerformanceChartProps) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      {/* Chart heading */}
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-800">
          Zone-wise Electricity Consumption
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Consumption comparison across all zones
        </p>
      </div>

      {/* Bar chart */}
      <div className="w-full h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{
              top: 10,
              right: 20,
              left: 10,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              dataKey="zoneName"
              tick={{ fontSize: 12 }}
            />

            <YAxis
              tick={{ fontSize: 12 }}
              label={{
                value: "Consumption (kWh)",
                angle: -90,
                position: "insideLeft",
              }}
            />

            <Tooltip
              formatter={(value) => [
                `${Number(value).toLocaleString()} kWh`,
                "Consumption",
              ]}
            />

            <Bar
              dataKey="consumptionKwh"
              fill="#2563eb"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ZonePerformanceChart;