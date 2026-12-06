import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface ConsumptionTrendChartProps {
  labels: string[];
  current: number[];
  previous: number[];
}

// Compact Recharts bar chart comparing current vs previous daily consumption
export const ConsumptionTrendChart = ({
  labels,
  current,
  previous,
}: ConsumptionTrendChartProps) => {
  // Combine arrays into Recharts-friendly data objects
  const chartData = labels.map((label, index) => ({
    date: label,
    Current: current[index] ?? 0,
    Previous: previous[index] ?? 0,
  }));

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col h-full min-h-[220px]">
      {/* Header + Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div>
          <h3 className="text-[15px] font-semibold text-slate-800 dark:text-slate-100">
            Consumption Trend
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Daily electricity consumption comparison (kWh)
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />
            Current
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 dark:bg-slate-600" />
            Previous
          </span>
        </div>
      </div>

      {/* Responsive Chart Area */}
      <div className="flex-1 min-h-[160px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(value) => [`${Number(value).toLocaleString()} kWh`, ""]}
              contentStyle={{
                fontSize: "12px",
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
              }}
            />
            <Bar dataKey="Current" fill="#2563eb" radius={[3, 3, 0, 0]} maxBarSize={14} />
            <Bar dataKey="Previous" fill="#cbd5e1" radius={[3, 3, 0, 0]} maxBarSize={14} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
