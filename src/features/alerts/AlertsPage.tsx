import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, Search, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import http from "../auth/services/http";
import { useUser } from "../../shared/context/UserContext";

interface AlertItem {
  id: string;
  zoneId: string;
  zoneName?: string;
  meterId?: string;
  type: string;
  severity: "Critical" | "Warning" | "Info" | string;
  status: "Pending" | "Acknowledged" | "Resolved" | string;
  message: string;
  createdAt: string;
}

export const AlertsPage = () => {
  const { user } = useUser();
  const role = user?.role?.toLowerCase() ?? "end_user";
  const canManage = role === "zone_admin" || role === "enterprise";
  const canDelete = role === "enterprise";

  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const res = await http.get<AlertItem[] | { items: AlertItem[] }>("/Alerts", {
        params: {
          search: search.trim() || undefined,
          severity: severityFilter || undefined,
          status: statusFilter || undefined,
        },
      });
      const data = Array.isArray(res.data) ? res.data : res.data?.items ?? [];
      setAlerts(data);
    } catch {
      toast.error("Failed to load alerts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [severityFilter, statusFilter]);

  const handleStatusChange = async (id: string, nextStatus: string) => {
    try {
      await http.patch(`/Alerts/${id}/status`, { status: nextStatus });
      toast.success(`Alert marked as ${nextStatus}`);
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: nextStatus } : a))
      );
    } catch {
      toast.error("Failed to update alert status.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await http.delete(`/Alerts/${id}`);
      toast.success("Alert deleted");
      setAlerts((prev) => prev.filter((a) => a.id !== id));
    } catch {
      toast.error("Failed to delete alert.");
    }
  };

  const severityBadge = (severity: string) => {
    const s = severity.toLowerCase();
    if (s === "critical") return "bg-red-50 text-red-700 border-red-200";
    if (s === "warning") return "bg-amber-50 text-amber-700 border-amber-200";
    return "bg-blue-50 text-blue-700 border-blue-200";
  };

  const statusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === "resolved") return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (s === "acknowledged") return "bg-indigo-50 text-indigo-700 border-indigo-200";
    return "bg-slate-100 text-slate-700 border-slate-200";
  };

  return (
    <div className="space-y-6">
      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchAlerts()}
            placeholder="Search alerts by message, meter, or type..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 py-2 text-sm focus:border-indigo-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-600 focus:outline-none"
          >
            <option value="">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="Warning">Warning</option>
            <option value="Info">Info</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-600 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="Resolved">Resolved</option>
          </select>

          <button
            onClick={fetchAlerts}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition cursor-pointer"
          >
            Search
          </button>
        </div>
      </div>

      {/* Alerts List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading alerts...</div>
        ) : alerts.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
            <p className="text-sm font-semibold text-slate-800">No alerts found</p>
            <p className="text-xs text-slate-500">All meters and zones are operating normally.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${severityBadge(
                        alert.severity
                      )}`}
                    >
                      <AlertTriangle className="h-3 w-3" />
                      {alert.severity}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge(
                        alert.status
                      )}`}
                    >
                      <Clock className="h-3 w-3" />
                      {alert.status}
                    </span>
                    <span className="text-xs font-semibold text-slate-800">{alert.type}</span>
                    {alert.meterId && (
                      <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                        Meter: {alert.meterId}
                      </span>
                    )}
                    {alert.zoneName && (
                      <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                        Zone: {alert.zoneName}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-700">{alert.message}</p>
                  <p className="text-[11px] text-slate-400">
                    {new Date(alert.createdAt).toLocaleString()}
                  </p>
                </div>

                {canManage && (
                  <div className="flex items-center gap-2 shrink-0">
                    {alert.status !== "Acknowledged" && alert.status !== "Resolved" && (
                      <button
                        onClick={() => handleStatusChange(alert.id, "Acknowledged")}
                        className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition cursor-pointer"
                      >
                        Acknowledge
                      </button>
                    )}
                    {alert.status !== "Resolved" && (
                      <button
                        onClick={() => handleStatusChange(alert.id, "Resolved")}
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
                      >
                        Resolve
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(alert.id)}
                        className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-600 hover:bg-red-100 transition cursor-pointer"
                        title="Delete alert"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertsPage;
