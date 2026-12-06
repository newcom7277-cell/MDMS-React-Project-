import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ConsumptionSeries } from "../types/consumptionTypes";

interface ConsumptionChartProps {
  data: ConsumptionSeries;
}

// Smooth dual-line/area chart comparing Current Period (blue + gradient) vs Previous Period (grey dashed)
const ConsumptionChart = ({ data }: ConsumptionChartProps) => {
  const chartData = data.labels.map((label, index) => ({
    date: label,
    "Current Period": data.current[index] ?? 0,
    "Previous Period": data.previous[index] ?? 0,
  }));

  return (
    <div className="w-full h-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm flex flex-col min-h-[280px]">
      <div className="mb-2 shrink-0">
        <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
          Consumption Trend
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Current period compared with previous period
        </p>
      </div>

      <div className="flex-1 min-h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
          >
            <defs>
              <linearGradient id="currentConsumptionGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0.01} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />

            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />

            <YAxis
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              unit=" kWh"
              width={62}
            />

            <Tooltip
              formatter={(value) => [`${Number(value).toLocaleString()} kWh`, ""]}
              contentStyle={{
                fontSize: "12px",
                borderRadius: "10px",
                border: "1px solid #e2e8f0",
              }}
            />

            <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "6px" }} />

            <Area
              type="monotone"
              dataKey="Current Period"
              stroke="#2563eb"
              strokeWidth={2.5}
              fill="url(#currentConsumptionGradient)"
              activeDot={{ r: 5 }}
            />

            <Line
              type="monotone"
              dataKey="Previous Period"
              stroke="#94a3b8"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              activeDot={{ r: 4 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ConsumptionChart;
