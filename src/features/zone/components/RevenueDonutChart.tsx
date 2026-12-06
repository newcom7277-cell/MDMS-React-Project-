import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

interface RevenueDonutChartProps {
  collectedRevenue: number;
  pendingRevenue: number;
  totalRevenue: number;
}

// Compact Recharts donut chart showing collected vs pending revenue
export const RevenueDonutChart = ({
  collectedRevenue,
  pendingRevenue,
  totalRevenue,
}: RevenueDonutChartProps) => {
  const collectedPercentage =
    totalRevenue > 0 ? (collectedRevenue / totalRevenue) * 100 : 0;

  const formatCurrency = (amount: number) =>
    amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    });

  const data = [
    { name: "Collected", value: collectedRevenue, color: "#16a34a" },
    { name: "Pending", value: pendingRevenue, color: "#f59e0b" },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between h-full">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-semibold text-slate-800 dark:text-slate-100">
          Revenue Collection
        </h3>
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {formatCurrency(totalRevenue)}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3 my-1">
        {/* Donut chart */}
        <div className="relative w-28 h-28 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={34}
                outerRadius={48}
                paddingAngle={2}
                strokeWidth={0}
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatCurrency(Number(value))}
                contentStyle={{
                  fontSize: "12px",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-base font-bold text-slate-900 dark:text-slate-100">
              {collectedPercentage.toFixed(0)}%
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              Collected
            </span>
          </div>
        </div>

        {/* Revenue breakdown */}
        <div className="flex-1 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-green-600" />
              Collected
            </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {formatCurrency(collectedRevenue)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              Pending
            </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {formatCurrency(pendingRevenue)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
