import { useEffect, useState } from "react";
import { Receipt, Play, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";
import http from "../../auth/services/http";

interface ZoneSummary {
  zoneId: string;
  zoneName: string;
  billsCreated: number;
  totalAmount: number;
}

interface GenerationSummary {
  billingMonth: string;
  totalEligibleMeters: number;
  createdCount: number;
  skippedCount: number;
  overdueUpdated: number;
  totalBilledAmount: number;
  zoneSummaries: ZoneSummary[];
}

interface BillRow {
  id: string;
  billingMonth: string;
  meterId: string;
  userId: string;
  zoneId: string;
  totalUnits: number;
  amount: number;
  status: string;
  dueDate: string;
  generatedOn: string;
}

export default function EnterpriseBilling() {
  const [billingMonth, setBillingMonth] = useState("2027-01");
  const [generating, setGenerating] = useState(false);
  const [summary, setSummary] = useState<GenerationSummary | null>(null);
  const [bills, setBills] = useState<BillRow[]>([]);
  const [availableMonths, setAvailableMonths] = useState<string[]>([]);
  const [loadingBills, setLoadingBills] = useState(true);
  const [filterMonth, setFilterMonth] = useState("");

  const fetchBills = async (monthFilter = filterMonth) => {
    setLoadingBills(true);
    try {
      const qs = new URLSearchParams({ page: "1", pageSize: "20", sortBy: "date_desc" });
      if (monthFilter) qs.set("billingMonth", monthFilter);
      const { data: res } = await http.get<{ items?: BillRow[]; data?: BillRow[] }>(`/Bills?${qs.toString()}`);
      const rows = res.items ?? res.data ?? [];
      setBills(rows);
      if (!monthFilter) {
        const months = Array.from(new Set(rows.map((r) => r.billingMonth).filter(Boolean))).sort().reverse();
        setAvailableMonths(months);
      }
    } catch {
      toast.error("Failed to load recent bills.");
    } finally {
      setLoadingBills(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

  const handleGenerate = async () => {
    if (!billingMonth) {
      toast.error("Please select a billing month.");
      return;
    }
    setGenerating(true);
    try {
      const { data: res } = await http.post<{ message: string; summary: GenerationSummary }>(
        `/Bills/generate?billingMonth=${encodeURIComponent(billingMonth)}`
      );
      setSummary(res.summary);
      toast.success(res.message || `Bills generated for ${billingMonth}`);
      setFilterMonth(billingMonth);
      fetchBills(billingMonth);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to generate bills.";
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Generator Card */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Receipt className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Monthly Bill Generation
              </h2>
              <p className="text-sm text-slate-500 dark:text-zinc-400">
                Generate bills for all Active meters across all zones and notify End Users & Zone Admins.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="month"
              value={billingMonth}
              onChange={(e) => setBillingMonth(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-slate-900 dark:text-white text-sm"
            />
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium transition-colors"
            >
              {generating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              {generating ? "Generating..." : "Generate Monthly Bills"}
            </button>
          </div>
        </div>
      </div>

      {/* Generation Result Summary */}
      {summary && (
        <div className="bg-white dark:bg-zinc-900 border border-emerald-200 dark:border-emerald-900/50 rounded-xl p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold">
            <CheckCircle2 className="w-5 h-5" />
            <span>Generation Summary for {summary.billingMonth}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
              <p className="text-xs text-slate-500 dark:text-zinc-400">Eligible Meters</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{summary.totalEligibleMeters}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40">
              <p className="text-xs text-emerald-700 dark:text-emerald-400">Bills Created</p>
              <p className="text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">{summary.createdCount}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40">
              <p className="text-xs text-amber-700 dark:text-amber-400">Skipped (Existing)</p>
              <p className="text-xl font-bold text-amber-700 dark:text-amber-300 mt-1">{summary.skippedCount}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40">
              <p className="text-xs text-rose-700 dark:text-rose-400">Marked Overdue</p>
              <p className="text-xl font-bold text-rose-700 dark:text-rose-300 mt-1">{summary.overdueUpdated}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/40">
              <p className="text-xs text-indigo-700 dark:text-indigo-400">Total Billed</p>
              <p className="text-xl font-bold text-indigo-700 dark:text-indigo-300 mt-1">
                ₹{summary.totalBilledAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          {summary.zoneSummaries && summary.zoneSummaries.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-2">
                Zone-Wise Breakdown
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase bg-slate-50 dark:bg-zinc-950 text-slate-500 dark:text-zinc-400">
                    <tr>
                      <th className="px-4 py-2.5">Zone</th>
                      <th className="px-4 py-2.5">Bills Created</th>
                      <th className="px-4 py-2.5">Total Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-zinc-800">
                    {summary.zoneSummaries.map((z) => (
                      <tr key={z.zoneId} className="text-slate-700 dark:text-zinc-300">
                        <td className="px-4 py-2.5 font-medium">{z.zoneName} ({z.zoneId})</td>
                        <td className="px-4 py-2.5">{z.billsCreated}</td>
                        <td className="px-4 py-2.5">₹{z.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recent Generated Bills Table */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Generated Bills {filterMonth ? `(${filterMonth})` : "(Latest)"}
          </h3>
          <div className="flex items-center gap-2">
            <select
              value={filterMonth}
              onChange={(e) => {
                setFilterMonth(e.target.value);
                fetchBills(e.target.value);
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-slate-900 dark:text-white text-sm"
            >
              <option value="">All Available Months</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            {filterMonth && (
              <button
                onClick={() => {
                  setFilterMonth("");
                  fetchBills("");
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 text-xs text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {loadingBills ? (
          <p className="text-sm text-slate-500 dark:text-zinc-400 py-6 text-center">Loading bills...</p>
        ) : bills.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-slate-500 dark:text-zinc-400">
            <AlertCircle className="w-6 h-6 mb-2 opacity-70" />
            <p className="text-sm">No bills found for the selected filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase bg-slate-50 dark:bg-zinc-950 text-slate-500 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-2.5">Bill ID</th>
                  <th className="px-4 py-2.5">Month</th>
                  <th className="px-4 py-2.5">Meter</th>
                  <th className="px-4 py-2.5">Zone</th>
                  <th className="px-4 py-2.5">Units</th>
                  <th className="px-4 py-2.5">Amount</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-zinc-800">
                {bills.map((b) => (
                  <tr key={b.id} className="text-slate-700 dark:text-zinc-300">
                    <td className="px-4 py-2.5 font-mono text-xs">{b.id}</td>
                    <td className="px-4 py-2.5">{b.billingMonth}</td>
                    <td className="px-4 py-2.5">{b.meterId}</td>
                    <td className="px-4 py-2.5">{b.zoneId}</td>
                    <td className="px-4 py-2.5">{b.totalUnits} kWh</td>
                    <td className="px-4 py-2.5 font-medium">₹{b.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          b.status === "Paid"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : b.status === "Overdue"
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
