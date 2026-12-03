import { useEffect, useState } from "react";

import { useUser } from "../../../shared/context/UserContext";

import { getEndUserDashboard } from "../services/dashboardService";

import type { DashboardResponse } from "../types/dashboardTypes";

import DashboardSummaryCard from "../components/DashboardSummaryCard";
import ConsumptionComparisonChart from "../components/ConsumptionComparisonChart.tsx";
import PrimaryMeterCard from "../components/PrimaryMeterCard";

const Dashboard = () => {
  const { user } = useUser();

  const [dashboard, setDashboard] =
    useState<DashboardResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard data for the logged-in user
  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getEndUserDashboard(user.id);

        if (isMounted) {
          setDashboard(data);
        }
      } catch {
        if (isMounted) {
          setError("Unable to load dashboard data.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />

          <p className="mt-3 text-sm text-gray-500">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !dashboard) {
    return (
      <div className="rounded-2xl bg-red-50 p-6 text-red-600">
        {error || "Dashboard data not available."}
      </div>
    );
  }

  const graph = dashboard.consumptionGraph;

  // Calculate previous month's total from API daily values
  const previousTotal = graph.previous.reduce(
    (sum, value) => sum + value,
    0
  );

  // Calculate month-to-month percentage change
  const changePercentage =
    previousTotal === 0
      ? 0
      : ((graph.total - previousTotal) / previousTotal) * 100;

  // Format currency in Indian Rupees
  const formatCurrency = (amount: number) =>
    amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  // Get month names from the API billing month
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  const [year, month] = dashboard.currentMonthBill.billingMonth
    .split("-")
    .map(Number);

  const currentMonth = monthNames[month - 1];

  const previousMonth =
    month === 1 ? "Dec" : monthNames[month - 2];

  return (
    <div className="min-h-screen space-y-5 bg-gray-50 p-4 lg:p-6">

      {/* Dashboard heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Welcome, {dashboard.userName}
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            {dashboard.zoneName} · {dashboard.totalMeters} connected meters
          </p>
        </div>

        <div className="rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-700">
          ● All meters active
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <DashboardSummaryCard
          title="Total Meters"
          value={String(dashboard.totalMeters)}
          subtitle="Connected to your account"
          icon="⚡"
          color="bg-blue-50 text-blue-600"
        />

        <DashboardSummaryCard
          title="Monthly Consumption"
          value={`${graph.total} kWh`}
          subtitle={`${currentMonth} ${year}`}
          icon="📊"
          color="bg-indigo-50 text-indigo-600"
        />

        <DashboardSummaryCard
          title="Outstanding Balance"
          value={formatCurrency(dashboard.outstandingBalance)}
          subtitle="Pending payment"
          icon="₹"
          color="bg-orange-50 text-orange-600"
        />

        <DashboardSummaryCard
          title="Current Bill"
          value={formatCurrency(dashboard.currentMonthBill.amount)}
          subtitle={dashboard.currentMonthBill.status}
          icon="🧾"
          color="bg-green-50 text-green-600"
        />
      </div>

      {/* Chart and meter section */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        {/* Monthly comparison chart */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Consumption Overview
              </h2>

              <p className="text-sm text-gray-500">
                Compare your monthly electricity usage
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                changePercentage > 0
                  ? "bg-orange-100 text-orange-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {changePercentage > 0 ? "+" : ""}
              {changePercentage.toFixed(1)}%
            </span>
          </div>

          <ConsumptionComparisonChart
            currentTotal={graph.total}
            previousDailyValues={graph.previous}
            currentMonth={currentMonth}
            previousMonth={previousMonth}
          />

          <div className="mt-4 rounded-xl bg-blue-50 p-3">
            <p className="text-sm text-blue-800">
              {changePercentage > 0
                ? `Your consumption increased by ${changePercentage.toFixed(1)}% compared with the previous month.`
                : `Your consumption decreased by ${Math.abs(changePercentage).toFixed(1)}% compared with the previous month.`}
            </p>
          </div>
        </div>

        {/* Primary meter card */}
        <PrimaryMeterCard meter={dashboard.primaryMeter} />
      </div>

      {/* Consumption statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Daily Average
          </p>

          <h3 className="mt-2 text-2xl font-bold text-gray-800">
            {graph.average}{" "}
            <span className="text-sm font-medium">kWh</span>
          </h3>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Daily Peak
          </p>

          <h3 className="mt-2 text-2xl font-bold text-orange-600">
            {graph.max}{" "}
            <span className="text-sm font-medium">kWh</span>
          </h3>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Lowest Consumption
          </p>

          <h3 className="mt-2 text-2xl font-bold text-green-600">
            {graph.min}{" "}
            <span className="text-sm font-medium">kWh</span>
          </h3>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;