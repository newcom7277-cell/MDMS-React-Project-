import { useEffect, useState } from "react";
import { useUser } from "../../../shared/context/UserContext";
import { getZoneDashboard } from "../services/zoneDashboardService";
import type { ZoneDashboardData } from "../types/zoneDashboardTypes";
import { ZoneStatCard } from "../components/ZoneStatCard";
import { MeterHealthGauge } from "../components/MeterHealthGauge";
import { RevenueDonutChart } from "../components/RevenueDonutChart";
import { ConsumptionTrendChart } from "../components/ConsumptionTrendChart";
import { AlertSeverityChart } from "../components/AlertSeverityChart";

export const ZoneDashboard = () => {
  const { user } = useUser();
  const [dashboard, setDashboard] = useState<ZoneDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastSynced, setLastSynced] = useState("");

  // Fetch dashboard data when zoneId is available + poll every 10s for live updates
  useEffect(() => {
    const fetchDashboard = async (silent = false) => {
      if (!user?.zoneId) {
        setError("Zone ID is not available for this user.");
        setLoading(false);
        return;
      }

      try {
        if (!silent) setLoading(true);
        setError("");
        const data = await getZoneDashboard(user.zoneId);
        setDashboard(data);
        setLastSynced(new Date().toLocaleTimeString());
      } catch (err) {
        console.error("Failed to load zone dashboard:", err);
        if (!silent) setError("Unable to load dashboard data.");
      } finally {
        if (!silent) setLoading(false);
      }
    };

    fetchDashboard();
    const timer = setInterval(() => fetchDashboard(true), 10000);
    return () => clearInterval(timer);
  }, [user?.zoneId]);

  if (loading) {
    return (
      <div className="p-4 text-sm text-slate-500 dark:text-slate-400">
        Loading Zone Dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <p className="text-red-600 dark:text-red-400 font-medium">{error}</p>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="p-4 text-sm text-slate-500 dark:text-slate-400">
        No dashboard data available.
      </div>
    );
  }

  const formatCurrency = (amount: number) =>
    amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    });

  return (
    // Fit within one laptop/desktop viewport on lg+ screens, scroll naturally on mobile/tablet
    <div className="flex flex-col gap-3 lg:h-[calc(100vh-5.5rem)]">
      {/* Compact Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-baseline gap-2.5">
          <h1 className="text-[22px] leading-tight font-bold text-slate-900 dark:text-slate-100">
            Zone Dashboard
          </h1>
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
            {dashboard.zoneName} Zone
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Welcome, <span className="font-semibold text-slate-700 dark:text-slate-200">{dashboard.adminName}</span>
          {lastSynced && <span className="ml-2 text-emerald-600 dark:text-emerald-400">• Synced {lastSynced}</span>}
        </p>
      </div>

      {/* 4 Compact KPI Cards in one horizontal row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        <ZoneStatCard
          title="Total Customers"
          value={dashboard.totalCustomers}
          subtitle="Customers in your zone"
          icon="👥"
        />
        <ZoneStatCard
          title="Total Consumption"
          value={`${dashboard.totalPowerConsumptionKwh.toLocaleString()} kWh`}
          subtitle={`Avg ${dashboard.averageConsumptionPerCustomerKwh.toFixed(1)} kWh / customer`}
          icon="⚡"
        />
        <ZoneStatCard
          title="Total Revenue"
          value={formatCurrency(dashboard.financials.totalBilledRevenue)}
          subtitle={`Collected: ${formatCurrency(dashboard.financials.totalCollectedRevenue)}`}
          icon="💰"
        />
        <ZoneStatCard
          title="Pending Bills"
          value={dashboard.financials.pendingBillsCount}
          subtitle={formatCurrency(dashboard.financials.pendingBillsAmount)}
          icon="🧾"
        />
      </div>

      {/* Middle Visualizations: 3 compact cards on top + full-width Consumption Trend below */}
      <div className="flex flex-col gap-3 lg:flex-1 lg:min-h-0">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 shrink-0">
          <MeterHealthGauge
            percentage={dashboard.meterHealth.healthPercentage}
            activeMeters={dashboard.meterHealth.activeMeters}
            totalMeters={dashboard.meterHealth.totalMeters}
          />
          <RevenueDonutChart
            collectedRevenue={dashboard.financials.totalCollectedRevenue}
            pendingRevenue={dashboard.financials.pendingBillsAmount}
            totalRevenue={dashboard.financials.totalBilledRevenue}
          />
          <AlertSeverityChart
            critical={dashboard.alertsSummary.criticalAlertsCount}
            warning={dashboard.alertsSummary.warningAlertsCount}
            info={dashboard.alertsSummary.infoAlertsCount}
          />
        </div>

        <div className="lg:flex-1 lg:min-h-0">
          <ConsumptionTrendChart
            labels={dashboard.consumptionTrend.labels}
            current={dashboard.consumptionTrend.current}
            previous={dashboard.consumptionTrend.previous}
          />
        </div>
      </div>
    </div>
  );
};
