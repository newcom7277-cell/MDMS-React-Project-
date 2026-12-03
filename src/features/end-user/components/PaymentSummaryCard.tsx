// src/features/end-user/components/PaymentSummaryCard.tsx

interface PaymentSummaryCardProps {
  title: string;
  value: string;
  description: string;
  icon: string;
}

const PaymentSummaryCard = ({
  title,
  value,
  description,
  icon,
}: PaymentSummaryCardProps) => {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md sm:p-5">
      {/* Card heading and icon */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-gray-500 sm:text-sm">
          {title}
        </p>

        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-lg">
          {icon}
        </div>
      </div>

      {/* Main value */}
      <h2 className="mt-3 text-xl font-semibold text-gray-900 sm:text-2xl">
        {value}
      </h2>

      {/* Supporting text */}
      <p className="mt-1 text-xs text-gray-500">
        {description}
      </p>
    </div>
  );
};

export default PaymentSummaryCard;