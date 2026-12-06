import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  accentColor?: "indigo" | "emerald" | "amber" | "rose" | "slate";
}

const accentStyles: Record<NonNullable<StatCardProps["accentColor"]>, string> = {
  indigo: "bg-indigo-50 text-indigo-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
  slate: "bg-slate-100 text-slate-600",
};

// Reusable KPI card with subtle hover lift and clean enterprise typography
export const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  accentColor = "indigo",
}: StatCardProps) => {
  return (
    <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider truncate">
            {title}
          </p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 tracking-tight truncate">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500 truncate">{subtitle}</p>
          )}
        </div>
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${accentStyles[accentColor]}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
};
