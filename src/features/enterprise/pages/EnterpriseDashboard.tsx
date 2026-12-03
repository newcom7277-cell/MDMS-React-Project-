import { useEffect, useState } from "react";

import {
  getEnterpriseDashboard,
} from "../services/enterpriseDashboardService";

import type {
  EnterpriseDashboard as EnterpriseDashboardType,
} from "../types/enterpriseDashboardTypes";

import EnterpriseStatCard from "../components/EnterpriseStatCard";

import ZonePerformanceChart from "../services/ZonePerformanceChart";

import ZoneRevenueChart from "../components/ZoneRevenueChart";

import EnterpriseAlertsTable from "../components/EnterpriseAlertsTable";

const EnterpriseDashboard = () => {
  // Store dashboard data from backend
  const [dashboard, setDashboard] =
    useState<EnterpriseDashboardType | null>(null);

  // Loading state
  const [loading, setLoading] = useState(true);

  // Error state
  const [error, setError] = useState("");

  // Fetch enterprise dashboard data
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getEnterpriseDashboard();

        setDashboard(data);
      } catch (err) {
        console.error("Enterprise dashboard error:", err);

        setError("Failed to load enterprise dashboard.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  // Loading UI
  if (loading) {
    return (
      <div className="p-6 text-center text-slate-500">
        Loading enterprise dashboard...
      </div>
    );
  }

  // Error UI
  if (error) {
    return (
      <div className="p-6 text-center text-red-600">
        {error}
      </div>
    );
  }

  // If API returned no data
  if (!dashboard) {
    return (
      <div className="p-6 text-center text-slate-500">
        No dashboard data available.
      </div>
    );
  }

  // Format Indian currency
  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  };

  // Format large numbers
  const formatNumber = (value: number) => {
    return value.toLocaleString("en-IN");
  };

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Enterprise Dashboard
        </h1>

        <p className="text-slate-500 mt-1">
          Overview of all zones, meters, consumption and revenue
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <EnterpriseStatCard
          title="Total Zones"
          value={dashboard.totalZones}
          description="Zones managed by enterprise"
          icon="🌐"
          iconColor="bg-blue-100 text-blue-600"
        />

        <EnterpriseStatCard
          title="Total Meters"
          value={dashboard.totalMeters}
          description="Meters across all zones"
          icon="⚡"
          iconColor="bg-amber-100 text-amber-600"
        />

        <EnterpriseStatCard
          title="Total Customers"
          value={dashboard.totalCustomers}
          description="Customers across all zones"
          icon="👥"
          iconColor="bg-purple-100 text-purple-600"
        />

        <EnterpriseStatCard
          title="Total Consumption"
          value={`${formatNumber(
            dashboard.totalElectricityConsumptionKwh
          )} kWh`}
          description="Total electricity consumed"
          icon="🔌"
          iconColor="bg-green-100 text-green-600"
        />

        <EnterpriseStatCard
          title="Total Revenue"
          value={formatCurrency(dashboard.totalRevenueInr)}
          description="Revenue collected or recorded"
          icon="💰"
          iconColor="bg-emerald-100 text-emerald-600"
        />

        <EnterpriseStatCard
          title="Pending Payments"
          value={formatCurrency(dashboard.totalPendingPaymentsInr)}
          description="Payments yet to be received"
          icon="🧾"
          iconColor="bg-orange-100 text-orange-600"
        />

        <EnterpriseStatCard
          title="Critical Alerts"
          value={dashboard.criticalAlertsCount}
          description="Critical alerts across all zones"
          icon="🚨"
          iconColor="bg-red-100 text-red-600"
        />
      </div>

      {/* Zone performance and revenue charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ZonePerformanceChart
          data={dashboard.zoneWisePerformance}
        />

        <ZoneRevenueChart
          data={dashboard.zoneWisePerformance}
        />
      </div>

      {/* Zone-wise performance table */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">
          Zone-wise Performance
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3">Zone</th>
                <th className="px-4 py-3">Meters</th>
                <th className="px-4 py-3">Customers</th>
                <th className="px-4 py-3">Consumption</th>
                <th className="px-4 py-3">Revenue</th>
                <th className="px-4 py-3">Pending</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {dashboard.zoneWisePerformance.map((zone) => (
                <tr
                  key={zone.zoneId}
                  className="hover:bg-slate-50"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">
                      {zone.zoneName}
                    </p>

                    <p className="text-xs text-slate-500">
                      {zone.zoneId}
                    </p>
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {zone.metersCount}
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {zone.customersCount}
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {formatNumber(zone.consumptionKwh)} kWh
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {formatCurrency(zone.revenueInr)}
                  </td>

                  <td className="px-4 py-3 text-orange-600 font-medium">
                    {formatCurrency(zone.pendingAmountInr)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent critical alerts */}
      <EnterpriseAlertsTable
        alerts={dashboard.recentCriticalAlerts}
      />
    </div>
  );
};

export default EnterpriseDashboard;