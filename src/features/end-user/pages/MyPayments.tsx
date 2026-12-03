// src/features/end-user/pages/MyPayments.tsx

import { useEffect, useMemo, useState } from "react";

import { useUser } from "../../../shared/context/UserContext";

import { getUserPayments } from "../services/paymentService";

import type { Payment } from "../types/paymentTypes";

import PaymentSummaryCard from "../components/PaymentSummaryCard";
import PaymentCard from "../components/PaymentCard";

const MyPayments = () => {
  // Get logged-in user details from context
  const { user } = useUser();

  // Store payments received from API
  const [payments, setPayments] = useState<Payment[]>([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filter states
  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Fetch payments whenever the logged-in user's ID changes
  useEffect(() => {
    const fetchPayments = async () => {
      if (!user?.id) {
        setPayments([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getUserPayments(user.id);

        setPayments(data);
      } catch (err) {
        console.error("Failed to fetch payments:", err);
        setError("Unable to load payments. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, [user?.id]);

  // Calculate payment summary
  const totalPayments = payments.length;

  const successfulPayments = payments.filter(
    (payment) => payment.status.toLowerCase() === "success"
  );

  const totalAmountPaid = successfulPayments.reduce(
    (total, payment) => total + payment.amountPaid,
    0
  );

  // Format amount in Indian Rupees
  const formatCurrency = (amount: number) =>
    amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  // Get unique payment methods from API data
  const paymentMethods = useMemo(
    () => [...new Set(payments.map((payment) => payment.method))],
    [payments]
  );

  // Get unique payment statuses from API data
  const paymentStatuses = useMemo(
    () => [...new Set(payments.map((payment) => payment.status))],
    [payments]
  );

  // Apply search and filters
  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        payment.transactionRef.toLowerCase().includes(searchText) ||
        payment.id.toLowerCase().includes(searchText) ||
        payment.bill?.meterId.toLowerCase().includes(searchText);

      const matchesMethod =
        methodFilter === "all" || payment.method === methodFilter;

      const matchesStatus =
        statusFilter === "all" || payment.status === statusFilter;

      // Compare payment date with selected date range
      const paymentDate = payment.paidOn.slice(0, 10);

      const matchesFromDate =
        !fromDate || paymentDate >= fromDate;

      const matchesToDate =
        !toDate || paymentDate <= toDate;

      return (
        matchesSearch &&
        matchesMethod &&
        matchesStatus &&
        matchesFromDate &&
        matchesToDate
      );
    });
  }, [
    payments,
    search,
    methodFilter,
    statusFilter,
    fromDate,
    toDate,
  ]);

  // Reset all filters
  const resetFilters = () => {
    setSearch("");
    setMethodFilter("all");
    setStatusFilter("all");
    setFromDate("");
    setToDate("");
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-xl font-semibold text-gray-900">
          My Payments
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          View and track your electricity bill payment history.
        </p>
      </div>

      {/* Payment summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <PaymentSummaryCard
          title="Total Payments"
          value={totalPayments.toString()}
          description="All payment transactions"
          icon="💳"
        />

        <PaymentSummaryCard
          title="Successful Payments"
          value={successfulPayments.length.toString()}
          description="Payments completed successfully"
          icon="✓"
        />

        <PaymentSummaryCard
          title="Total Amount Paid"
          value={formatCurrency(totalAmountPaid)}
          description="Total successful payment amount"
          icon="₹"
        />
      </div>

      {/* Search and filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-gray-800">
            Payment History
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Search and filter your transactions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {/* Search */}
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search transaction or meter ID"
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          {/* Payment method filter */}
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All Payment Methods</option>

            {paymentMethods.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>

          {/* Payment status filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All Statuses</option>

            {paymentStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          {/* From date */}
          <div>
            <label className="mb-1 block text-xs text-gray-500">
              From Date
            </label>

            <input
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {/* To date */}
          <div>
            <label className="mb-1 block text-xs text-gray-500">
              To Date
            </label>

            <input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {/* Reset filters */}
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Loading payment history...
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Payment list */}
      {!loading && !error && (
        <>
          <p className="text-xs text-gray-500">
            Showing {filteredPayments.length} of {payments.length} payments
          </p>

          {filteredPayments.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {filteredPayments.map((payment) => (
                <PaymentCard
                  key={payment.id}
                  payment={payment}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
              <p className="text-sm font-medium text-gray-700">
                No payments found
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Try changing your search or filters.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MyPayments;