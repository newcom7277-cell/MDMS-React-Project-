import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Bell,
  CreditCard,
  Download,
  Gauge,
  Receipt,
  X,
  Zap,
} from "lucide-react";
import { toast } from "react-toastify";
import http from "../../auth/services/http";
import { useUser } from "../../../shared/context/UserContext";
import { getEndUserDashboard } from "../services/dashboardService";
import type { DashboardResponse } from "../types/dashboardTypes";
import { ErrorState } from "../../../shared/components/FeedbackStates";

// End-User Dashboard: displays welcome header, 4 KPIs, primary meter overview,
// consumption analytics chart, recent bills, and recent alerts with detail modals.
export default function EndUserDashboard() {
  const { user } = useUser();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastSynced, setLastSynced] = useState<string>("");

  // Modal states for interactive inspection
  const [showMeterModal, setShowMeterModal] = useState(false);
  const [selectedBill, setSelectedBill] =
    useState<DashboardResponse["recentBills"][number] | null>(null);
  const [selectedAlert, setSelectedAlert] =
    useState<DashboardResponse["recentAlerts"][number] | null>(null);

  const loadDashboard = async (silent = false) => {
    if (!user?.id) return;
    if (!silent) setLoading(true);
    setError("");
    try {
      const res = await getEndUserDashboard(user.id);
      setData(res);
      setLastSynced(new Date().toLocaleTimeString());
    } catch {
      if (!silent) setError("Failed to load your dashboard data.");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    // Auto-poll every 10 seconds for live readings and alerts
    const timer = setInterval(() => loadDashboard(true), 10000);
    return () => clearInterval(timer);
  }, [user?.id]);

  // Download bill PDF from backend
  const handleDownloadPdf = async (billId: string) => {
    try {
      const res = await http.get(`/Bills/${billId}/pdf`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${billId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      toast.error("Failed to download bill PDF.");
    }
  };

  const formatCurrency = (amount: number) =>
    amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    });

  const formatDate = (value?: string) => {
    if (!value) return "—";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime())
      ? value
      : parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
  };

  // Loading skeleton
  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  if (error || !data) {
    return <ErrorState message={error || "No data available."} onRetry={loadDashboard} />;
  }

  // Prepare Recharts data from consumptionGraph
  const chartData =
    data.consumptionGraph?.labels.map((label, idx) => ({
      date: label,
      Current: data.consumptionGraph?.current[idx] ?? 0,
      Previous: data.consumptionGraph?.previous[idx] ?? 0,
    })) ?? [];

  // Calculate Paid vs Unpaid amounts from recentBills for the Pie Chart
  const paidBillsAmount = (data.recentBills ?? [])
    .filter((b) => b.status.toLowerCase() === "paid")
    .reduce((sum, b) => sum + b.amount, 0);

  const unpaidBillsAmount = (data.recentBills ?? [])
    .filter((b) => b.status.toLowerCase() !== "paid")
    .reduce((sum, b) => sum + b.amount, 0);

  const billPieData = [
    { name: "Paid", value: paidBillsAmount, color: "#16a34a" },
    { name: "Pending / Overdue", value: unpaidBillsAmount, color: "#f59e0b" },
  ].filter((item) => item.value > 0);

  const getBillBadgeClass = (status: string) => {
    const s = status.toLowerCase();
    if (s === "paid")
      return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400";
    if (s === "overdue")
      return "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400";
    return "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400";
  };

  const getSeverityBadgeClass = (severity: string) => {
    const s = severity.toLowerCase();
    if (s === "critical")
      return "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400";
    if (s === "warning")
      return "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400";
    return "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400";
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              Welcome back, {data.userName}
            </h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
              {data.zoneName} Zone
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Monitor your smart meters, electricity usage, bills, and recent alerts.
            {lastSynced && <span className="ml-2 text-xs text-emerald-600 dark:text-emerald-400">• Live synced {lastSynced}</span>}
          </p>
        </div>

        <Link
          to="/alerts"
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
        >
          <Bell className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          Alerts ({data.recentAlerts?.length ?? 0})
        </Link>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Total Meters */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Meters
            </span>
            <Gauge className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2">
            {data.totalMeters}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
            Primary: {data.primaryMeter?.id ?? "N/A"}
          </p>
        </div>

        {/* Card 2: Current Month Bill */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Current Month Bill
            </span>
            <Receipt className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2">
            {data.currentMonthBill ? formatCurrency(data.currentMonthBill.amount) : "₹0"}
          </p>
          <div className="flex items-center justify-between gap-2 mt-1">
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {data.currentMonthBill?.billingMonth ?? "—"} •{" "}
              {data.currentMonthBill?.consumptionUnits ?? 0} kWh
            </span>
            {data.currentMonthBill?.status && (
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${getBillBadgeClass(
                  data.currentMonthBill.status
                )}`}
              >
                {data.currentMonthBill.status}
              </span>
            )}
          </div>
        </div>

        {/* Card 3: Outstanding Balance */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Outstanding Balance
            </span>
            <AlertTriangle
              className={`w-5 h-5 ${data.outstandingBalance > 0
                ? "text-amber-500"
                : "text-emerald-500"
                }`}
            />
          </div>
          <p
            className={`text-2xl font-bold mt-2 ${data.outstandingBalance > 0
              ? "text-amber-600 dark:text-amber-400"
              : "text-emerald-600 dark:text-emerald-400"
              }`}
          >
            {formatCurrency(data.outstandingBalance)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {data.outstandingBalance > 0 ? "Payment due" : "All dues cleared"}
          </p>
        </div>

        {/* Card 4: Last Payment */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Last Payment
            </span>
            <CreditCard className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2">
            {data.lastPayment ? formatCurrency(data.lastPayment.amount) : "—"}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
            {data.lastPayment
              ? `${data.lastPayment.method} • ${formatDate(data.lastPayment.paidOn)}`
              : "No recent payment"}
          </p>
        </div>
      </div>

      {/* Meter Overview + Consumption Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Bill Payment Breakdown Pie Chart */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Bill Payment Breakdown
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Paid vs pending from recent bills
            </p>
          </div>

          <div className="h-48 w-full my-2">
            {billPieData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                No bill data available.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={billPieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={40}
                    outerRadius={66}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {billPieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={{ fontSize: "12px", borderRadius: "8px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-green-600" />
                Paid
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {formatCurrency(paidBillsAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Pending / Overdue
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {formatCurrency(unpaidBillsAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Consumption Analytics */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Electricity Consumption Analytics
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Current vs previous period (kWh)
              </p>
            </div>

            {data.consumptionGraph && (
              <div className="flex flex-wrap gap-3 text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  Total: <strong>{data.consumptionGraph.total} kWh</strong>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  Avg: <strong>{data.consumptionGraph.average.toFixed(1)} kWh</strong>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  Max: <strong>{data.consumptionGraph.max} kWh</strong>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  Min: <strong>{data.consumptionGraph.min} kWh</strong>
                </span>
              </div>
            )}
          </div>

          <div className="h-60 w-full">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                No consumption data available.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value) => [`${Number(value).toLocaleString()} kWh`, ""]}
                    contentStyle={{ fontSize: "12px", borderRadius: "8px" }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Line type="monotone" dataKey="Current" stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Previous" stroke="#94a3b8" strokeWidth={2} strokeDasharray="4 4" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Primary Meter Overview Card (Clickable) */}
        <div
          onClick={() => data.primaryMeter && setShowMeterModal(true)}
          className="lg:col-span-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Zap className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Primary Meter
              </h2>
              {data.primaryMeter?.status && (
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${data.primaryMeter.status.toLowerCase() === "active"
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                    : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400"
                    }`}
                >
                  {data.primaryMeter.status}
                </span>
              )}
            </div>

            {data.primaryMeter ? (
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Meter ID</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {data.primaryMeter.id}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Latest Reading</span>
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                    {data.primaryMeter.lastReading.toLocaleString()} kWh
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Tariff</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {data.primaryMeter.tariffCategory}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Last Reading Date</span>
                  <span className="text-slate-700 dark:text-slate-300">
                    {formatDate(data.primaryMeter.lastReadingAt)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-4">
                No primary meter assigned.
              </p>
            )}
          </div>

          <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-4">
            Click card to view meter details →
          </p>
        </div>
      </div>

      {/* Recent Bills & Recent Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Bills */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Bills
            </h2>
            <Link
              to="/user/bills"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View All Bills →
            </Link>
          </div>

          {!data.recentBills || data.recentBills.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No recent bills found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="pb-2.5 pr-3">Month</th>
                    <th className="pb-2.5 pr-3">Units</th>
                    <th className="pb-2.5 pr-3">Amount</th>
                    <th className="pb-2.5 pr-3">Status</th>
                    <th className="pb-2.5 text-right">PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.recentBills.map((bill) => (
                    <tr
                      key={bill.id}
                      onClick={() => setSelectedBill(bill)}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer transition"
                    >
                      <td className="py-3 pr-3 font-medium text-slate-900 dark:text-slate-100">
                        {bill.billingMonth}
                      </td>
                      <td className="py-3 pr-3 text-slate-600 dark:text-slate-300">
                        {bill.totalUnits} kWh
                      </td>
                      <td className="py-3 pr-3 font-semibold text-slate-900 dark:text-slate-100">
                        {formatCurrency(bill.amount)}
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getBillBadgeClass(
                            bill.status
                          )}`}
                        >
                          {bill.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadPdf(bill.id);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          <Download className="w-3.5 h-3.5" />
                          PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Alerts */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Alerts
            </h2>
            <Link
              to="/alerts"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View All Alerts →
            </Link>
          </div>

          {!data.recentAlerts || data.recentAlerts.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No recent alerts.
            </p>
          ) : (
            <div className="space-y-3">
              {data.recentAlerts.map((alert) => (
                <div
                  key={alert.id}
                  onClick={() => setSelectedAlert(alert)}
                  className="rounded-xl border border-slate-100 dark:border-slate-800 p-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {alert.type}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${getSeverityBadgeClass(
                        alert.severity
                      )}`}
                    >
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                    {alert.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Meter Details Modal */}
      {showMeterModal && data.primaryMeter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Primary Meter Details
              </h3>
              <button
                type="button"
                onClick={() => setShowMeterModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Meter ID</span>
                <span className="font-semibold">{data.primaryMeter.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status</span>
                <span className="font-semibold">{data.primaryMeter.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Tariff Category</span>
                <span className="font-semibold">{data.primaryMeter.tariffCategory}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Latest Reading</span>
                <span className="font-semibold">{data.primaryMeter.lastReading} kWh</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Last Reading Date</span>
                <span>{formatDate(data.primaryMeter.lastReadingAt)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bill Details Modal */}
      {selectedBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Bill Details ({selectedBill.billingMonth})
              </h3>
              <button
                type="button"
                onClick={() => setSelectedBill(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Bill ID</span>
                <span className="font-semibold">{selectedBill.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Units Consumed</span>
                <span className="font-semibold">{selectedBill.totalUnits} kWh</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount</span>
                <span className="font-semibold">{formatCurrency(selectedBill.amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status</span>
                <span className="font-semibold">{selectedBill.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Due Date</span>
                <span>{formatDate(selectedBill.dueDate)}</span>
              </div>
              {selectedBill.paidDate && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Paid Date</span>
                  <span>{formatDate(selectedBill.paidDate)}</span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => handleDownloadPdf(selectedBill.id)}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              <Download className="w-4 h-4" />
              Download Bill PDF
            </button>
          </div>
        </div>
      )}

      {/* Alert Details Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {selectedAlert.type}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedAlert(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Severity</span>
                <span className="font-semibold">{selectedAlert.severity}</span>
              </div>
              {selectedAlert.status && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Status</span>
                  <span className="font-semibold">{selectedAlert.status}</span>
                </div>
              )}
              {selectedAlert.createdAt && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Created</span>
                  <span>{formatDate(selectedAlert.createdAt)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <p className="text-slate-700 dark:text-slate-300">{selectedAlert.message}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
