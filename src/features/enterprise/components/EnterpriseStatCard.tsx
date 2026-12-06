interface EnterpriseStatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: string;
  iconColor: string;
}

const EnterpriseStatCard = ({
  title,
  value,
  description,
  icon,
  iconColor,
}: EnterpriseStatCardProps) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      {/* Card heading */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl ${iconColor}`}
        >
          {icon}
        </div>
      </div>

      {/* Main value */}
      <h2 className="text-2xl font-bold text-slate-800 mt-4">
        {value}
      </h2>

      {/* Description */}
      <p className="text-xs text-slate-500 mt-2">
        {description}
      </p>
    </div>
  );
};

export default EnterpriseStatCard;