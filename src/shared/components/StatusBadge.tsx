interface StatusBadgeProps {
  status: string;
}

// Reusable status pill with semantic colors for Active, Paid, Pending, Overdue, Critical, etc.
export const StatusBadge = ({ status }: StatusBadgeProps) => {
  const s = status.toLowerCase();

  let classes = "bg-slate-100 text-slate-700 border-slate-200";
  if (s === "active" || s === "paid" || s === "success" || s === "resolved") {
    classes = "bg-emerald-50 text-emerald-700 border-emerald-200";
  } else if (s === "pending" || s === "warning" || s === "acknowledged") {
    classes = "bg-amber-50 text-amber-700 border-amber-200";
  } else if (s === "deactivated" || s === "overdue" || s === "critical" || s === "failed") {
    classes = "bg-rose-50 text-rose-700 border-rose-200";
  } else if (s === "info") {
    classes = "bg-sky-50 text-sky-700 border-sky-200";
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${classes}`}
    >
      {status}
    </span>
  );
};
