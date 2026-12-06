interface MeterHealthGaugeProps {
  percentage: number;
  activeMeters: number;
  totalMeters: number;
}

// Compact circular donut gauge showing meter health percentage
export const MeterHealthGauge = ({
  percentage,
  activeMeters,
  totalMeters,
}: MeterHealthGaugeProps) => {
  const safePercentage = Math.min(100, Math.max(0, percentage));
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (safePercentage / 100) * circumference;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between h-full">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-semibold text-slate-800 dark:text-slate-100">
          Meter Health
        </h3>
        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
          Live
        </span>
      </div>

      <div className="flex items-center justify-center gap-5 my-2">
        <div className="relative w-28 h-28 shrink-0">
          <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90">
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              className="stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="10"
            />
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="#16a34a"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {safePercentage}%
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Healthy
            </span>
          </div>
        </div>

        <div className="space-y-1.5 text-xs">
          <div>
            <p className="text-slate-500 dark:text-slate-400">Active</p>
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              {activeMeters} meters
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Total</p>
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              {totalMeters} meters
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
