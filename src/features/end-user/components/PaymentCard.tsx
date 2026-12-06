// src/features/end-user/components/PaymentCard.tsx

import type { Payment } from "../types/paymentTypes";

interface PaymentCardProps {
  payment: Payment;
}

const PaymentCard = ({ payment }: PaymentCardProps) => {
  // Format payment date for display
  const formattedDate = new Date(payment.paidOn).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );

  // Format payment amount in Indian currency
  const formattedAmount = payment.amountPaid.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

  // Show payment status with different colors
  const statusColor =
    payment.status.toLowerCase() === "success"
      ? "bg-green-100 text-green-700"
      : payment.status.toLowerCase() === "pending"
      ? "bg-yellow-100 text-yellow-700"
      : "bg-red-100 text-red-700";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5">
      {/* Payment amount and status */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-gray-500">Amount Paid</p>

          <h3 className="mt-1 text-xl font-semibold text-gray-900">
            {formattedAmount}
          </h3>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor}`}
        >
          {payment.status}
        </span>
      </div>

      {/* Payment information */}
      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-gray-100 pt-4 sm:grid-cols-2">
        <div>
          <p className="text-xs text-gray-500">Payment Method</p>
          <p className="mt-1 text-sm font-medium text-gray-700">
            {payment.method}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Payment Date</p>
          <p className="mt-1 text-sm font-medium text-gray-700">
            {formattedDate}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Meter ID</p>
          <p className="mt-1 text-sm font-medium text-gray-700">
            {payment.bill?.meterId ?? "N/A"}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Billing Month</p>
          <p className="mt-1 text-sm font-medium text-gray-700">
            {payment.bill?.billingMonth ?? "N/A"}
          </p>
        </div>
      </div>

      {/* Transaction reference */}
      <div className="mt-4 rounded-lg bg-gray-50 p-3">
        <p className="text-xs text-gray-500">Transaction ID</p>
        <p className="mt-1 break-all text-xs font-medium text-gray-700">
          {payment.transactionRef}
        </p>
      </div>
    </div>
  );
};

export default PaymentCard;