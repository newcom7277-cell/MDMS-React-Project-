import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Download } from "lucide-react";
import { toast } from "react-toastify";
import http from "../../auth/services/http";
import { useUser } from "../../../shared/context/UserContext";
import { StatusBadge } from "../../../shared/components/StatusBadge";
import { LoadingSpinner } from "../../../shared/components/FeedbackStates";

interface BillItem {
  id: string;
  meterId: string;
  billingMonth: string;
  totalUnits: number;
  amount: number;
  dueDate: string;
  status: string;
}

// End-User Bills page: server-side paginated bills with status filter and PDF download
export const MyBills = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [bills, setBills] = useState<BillItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    http
      .get<{ items: BillItem[]; totalPages: number }>("/Bills", {
        params: { userId: user.id, status: statusFilter || undefined, page, pageSize: 10 },
      })
      .then((res) => {
        setBills(res.data.items ?? []);
        setTotalPages(res.data.totalPages || 1);
      })
      .catch(() => toast.error("Failed to load bills"))
      .finally(() => setLoading(false));
  }, [user?.id, page, statusFilter]);

  const downloadPdf = async (billId: string) => {
    try {
      const res = await http.get(`/Bills/${billId}/pdf`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${billId}.pdf`;
      a.click();
    } catch {
      toast.error("Failed to download PDF");
    }
  };

  if (loading) return <LoadingSpinner label="Loading bills..." />;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-900">Billing History</h2>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white"
        >
          <option value="">All Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Overdue">Overdue</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Bill ID</th>
              <th className="px-4 py-3">Month</th>
              <th className="px-4 py-3">Meter</th>
              <th className="px-4 py-3">Units</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">PDF</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bills.map((b) => (
              <tr key={b.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-medium text-slate-900">{b.id}</td>
                <td className="px-4 py-3">{b.billingMonth}</td>
                <td className="px-4 py-3">{b.meterId}</td>
                <td className="px-4 py-3">{b.totalUnits} kWh</td>
                <td className="px-4 py-3 font-medium">₹{b.amount}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={b.status} />
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  {b.status !== "Paid" && (
                    <button
                      onClick={() => navigate(`/user/pay/${b.id}`)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 cursor-pointer"
                    >
                      Pay Now
                    </button>
                  )}
                  <button
                    onClick={() => downloadPdf(b.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-medium hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
        <span>
          Page {page} of {totalPages}
        </span>
        <div className="flex gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1 border border-slate-200 rounded-lg disabled:opacity-50 cursor-pointer"
          >
            Previous
          </button>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1 border border-slate-200 rounded-lg disabled:opacity-50 cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};
