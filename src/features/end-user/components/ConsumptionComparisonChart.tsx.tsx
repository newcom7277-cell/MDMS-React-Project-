import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";

interface ConsumptionComparisonChartProps {
  currentTotal: number;
  previousDailyValues: number[];
  currentMonth: string;
  previousMonth: string;
}

const ConsumptionComparisonChart = ({
  currentTotal,
  previousDailyValues,
  currentMonth,
  previousMonth,
}: ConsumptionComparisonChartProps) => {
  // Previous month's total is calculated from API daily values
  const previousTotal = previousDailyValues.reduce(
    (sum, value) => sum + value,
    0
  );

  const chartData = [
    {
      month: previousMonth,
      consumption: Number(previousTotal.toFixed(1)),
    },
    {
      month: currentMonth,
      consumption: currentTotal,
    },
  ];

  return (
    <div className="h-full">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-gray-800">
          Consumption Comparison
        </h2>

        <p className="text-sm text-gray-500">
          Current month vs previous month
        </p>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
            barSize={55}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E5E7EB"
            />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6B7280", fontSize: 12 }}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6B7280", fontSize: 12 }}
            />

            <Tooltip
              formatter={(value) => [
                `${Number(value).toFixed(1)} kWh`,
                "Consumption",
              ]}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #E5E7EB",
              }}
            />

            <Bar dataKey="consumption" radius={[8, 8, 0, 0]}>
              {chartData.map((item, index) => (
                <Cell
                  key={item.month}
                  fill={index === 0 ? "#A5B4FC" : "#3B82F6"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-2 text-center text-xs text-gray-400">
        Electricity consumption in kWh
      </p>
    </div>
  );
};

export default ConsumptionComparisonChart;