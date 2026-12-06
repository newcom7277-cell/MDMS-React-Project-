interface DashboardSummaryCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: string;
  color: string;
}

const DashboardSummaryCard = ({
  title,
  value,
  subtitle,
  icon,
  color,
}: DashboardSummaryCardProps) => {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${color}`}
        >
          {icon}
        </div>
      </div>

      <h2 className="mt-3 text-2xl font-bold text-gray-800">
        {value}
      </h2>

      <p className="mt-1 text-xs text-gray-400">
        {subtitle}
      </p>
    </div>
  );
};

export default DashboardSummaryCard;