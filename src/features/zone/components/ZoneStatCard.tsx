interface ZoneStatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: string;
}

// Compact KPI card for the top row of the Zone Dashboard
export const ZoneStatCard = ({
  title,
  value,
  subtitle,
  icon,
}: ZoneStatCardProps) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
          {title}
        </p>
        <span className="text-lg leading-none">{icon}</span>
      </div>

      <h2 className="text-[22px] leading-tight font-bold text-slate-900 dark:text-slate-100 mt-1.5">
        {value}
      </h2>

      {subtitle && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
          {subtitle}
        </p>
      )}
    </div>
  );
};
