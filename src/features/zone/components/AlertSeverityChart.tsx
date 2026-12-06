interface AlertSeverityChartProps {
  critical: number;
  warning: number;
  info: number;
}

// Compact horizontal severity indicators for zone alerts
export const AlertSeverityChart = ({
  critical,
  warning,
  info,
}: AlertSeverityChartProps) => {
  const totalAlerts = critical + warning + info;
  const maxValue = Math.max(critical, warning, info, 1);

  const alertTypes = [
    {
      title: "Critical",
      value: critical,
      color: "bg-red-500",
      textColor: "text-red-600 dark:text-red-400",
    },
    {
      title: "Warning",
      value: warning,
      color: "bg-amber-500",
      textColor: "text-amber-600 dark:text-amber-400",
    },
    {
      title: "Info",
      value: info,
      color: "bg-blue-500",
      textColor: "text-blue-600 dark:text-blue-400",
    },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between h-full">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-semibold text-slate-800 dark:text-slate-100">
          Alert Severity
        </h3>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Total: {totalAlerts}
        </span>
      </div>

      <div className="space-y-2.5 my-1">
        {alertTypes.map((alert) => {
          const barWidth = (alert.value / maxValue) * 100;
          return (
            <div key={alert.title}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {alert.title}
                </span>
                <span className={`text-xs font-bold ${alert.textColor}`}>
                  {alert.value}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${alert.color} transition-all`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
