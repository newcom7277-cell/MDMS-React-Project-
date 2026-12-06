import { useEffect, useState } from "react";
import { getEnterpriseDashboard } from "../services/enterpriseDashboardService";
import type { EnterpriseDashboard as EnterpriseDashboardType } from "../types/enterpriseDashboardTypes";
import ZonePerformanceChart from "../services/ZonePerformanceChart";
import ZoneRevenueChart from "../components/ZoneRevenueChart";
import EnterpriseAlertsTable from "../components/EnterpriseAlertsTable";

const EnterpriseDashboard = () => {
  const [dashboard, setDashboard] = useState<EnterpriseDashboardType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  if (loading) {
    return (
      <div className="p-4 text-center text-sm text-slate-500 dark:text-slate-400">
        Loading enterprise dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center text-sm text-red-600 dark:text-red-400">
        {error}
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="p-4 text-center text-sm text-slate-500 dark:text-slate-400">
        No dashboard data available.
      </div>
    );
  }

  const formatCurrency = (amount: number) =>
    `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

  const formatNumber = (value: number) => value.toLocaleString("en-IN");

  const kpiCards = [
    { title: "Total Zones", value: dashboard.totalZones, icon: "🌐", accent: "text-blue-600 dark:text-blue-400" },
    { title: "Total Meters", value: dashboard.totalMeters, icon: "⚡", accent: "text-amber-600 dark:text-amber-400" },
    { title: "Total Customers", value: dashboard.totalCustomers, icon: "👥", accent: "text-purple-600 dark:text-purple-400" },
    { title: "Total Consumption", value: `${formatNumber(dashboard.totalElectricityConsumptionKwh)} kWh`, icon: "🔌", accent: "text-green-600 dark:text-green-400" },
    { title: "Total Revenue", value: formatCurrency(dashboard.totalRevenueInr), icon: "💰", accent: "text-emerald-600 dark:text-emerald-400" },
    { title: "Pending Payments", value: formatCurrency(dashboard.totalPendingPaymentsInr), icon: "🧾", accent: "text-orange-600 dark:text-orange-400" },
    { title: "Critical Alerts", value: dashboard.criticalAlertsCount, icon: "🚨", accent: "text-red-600 dark:text-red-400" },
  ];

  return (
    <div className="flex flex-col gap-3">
      {/* Compact Heading */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 shrink-0">
        <h1 className="text-[22px] leading-tight font-bold text-slate-900 dark:text-slate-100">
          Enterprise Dashboard
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Overview of all zones, meters, consumption, and revenue
        </p>
      </div>

      {/* 7 Compact KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2.5 shrink-0">
        {kpiCards.map((card) => (
          <div
            key={card.title}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                {card.title}
              </span>
              <span className="text-sm">{card.icon}</span>
            </div>
            <p className={`text-lg font-bold mt-1 truncate ${card.accent}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Side-by-side Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div>
          <ZonePerformanceChart data={dashboard.zoneWisePerformance} />
        </div>
        <div>
          <ZoneRevenueChart data={dashboard.zoneWisePerformance} />
        </div>
      </div>

      {/* Bottom Row: Zone-wise Performance + Recent Critical Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 shrink-0">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2">
            Zone-wise Performance
          </h2>
          <div className="overflow-x-auto max-h-40 overflow-y-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2">Zone</th>
                  <th className="px-3 py-2">Meters</th>
                  <th className="px-3 py-2">Customers</th>
                  <th className="px-3 py-2">Consumption</th>
                  <th className="px-3 py-2">Revenue</th>
                  <th className="px-3 py-2">Pending</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {dashboard.zoneWisePerformance.map((zone) => (
                  <tr key={zone.zoneId} className="hover:bg-slate-50 dark:hover:bg-slate-800/60">
                    <td className="px-3 py-1.5 font-medium text-slate-800 dark:text-slate-200">
                      {zone.zoneName} <span className="text-slate-400">({zone.zoneId})</span>
                    </td>
                    <td className="px-3 py-1.5 text-slate-600 dark:text-slate-300">{zone.metersCount}</td>
                    <td className="px-3 py-1.5 text-slate-600 dark:text-slate-300">{zone.customersCount}</td>
                    <td className="px-3 py-1.5 text-slate-600 dark:text-slate-300">{formatNumber(zone.consumptionKwh)} kWh</td>
                    <td className="px-3 py-1.5 text-slate-600 dark:text-slate-300">{formatCurrency(zone.revenueInr)}</td>
                    <td className="px-3 py-1.5 text-orange-600 dark:text-orange-400 font-medium">{formatCurrency(zone.pendingAmountInr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 max-h-52 overflow-y-auto">
          <EnterpriseAlertsTable alerts={dashboard.recentCriticalAlerts} />
        </div>
      </div>
    </div>
  );
};

export default EnterpriseDashboard;
