import { useEffect, useState } from "react";
import { Download, Upload } from "lucide-react";
import { toast } from "react-toastify";
import http from "../../auth/services/http";
import { LoadingSpinner } from "../../../shared/components/FeedbackStates";

interface ConsumptionRow {
  zoneId: string;
  billingMonth: string;
  totalBills: number;
  totalUnitsKwh: number;
  totalAmountInr: number;
}

// Zone Reports & CSV Import/Export page
export default function ZoneReports() {
  const [rows, setRows] = useState<ConsumptionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [importType, setImportType] = useState<"customers" | "meters">("customers");
  const [file, setFile] = useState<File | null>(null);
  const [previewResult, setPreviewResult] = useState<{
    validCount: number;
    errorCount: number;
    errors: Array<{ row: number; error: string }>;
  } | null>(null);

  useEffect(() => {
    http
      .get<ConsumptionRow[]>("/reports/consumption")
      .then((res) => setRows(res.data))
      .catch(() => toast.error("Failed to load consumption report"))
      .finally(() => setLoading(false));
  }, []);

  const handleExportMetersCsv = async () => {
    try {
      const res = await http.get("/exports/meters", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = "meters_export.csv";
      a.click();
      toast.success("Meters CSV exported");
    } catch {
      toast.error("Failed to export meters CSV");
    }
  };

  const handleCsvUpload = async (preview: boolean) => {
    if (!file) {
      toast.warning("Please select a CSV file first");
      return;
    }
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await http.post(`/imports/${importType}?preview=${preview}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setPreviewResult(res.data);
      if (!preview) {
        toast.success(`Imported ${res.data.validCount} ${importType} successfully`);
        setFile(null);
      } else {
        toast.info(`Preview ready: ${res.data.validCount} valid, ${res.data.errorCount} errors`);
      }
    } catch {
      toast.error("CSV import failed");
    }
  };

  if (loading) return <LoadingSpinner label="Loading reports..." />;

  return (
    <div className="space-y-6">
      {/* CSV Import & Export */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">CSV Import & Export</h2>
            <p className="text-xs text-slate-500">
              Preview CSV rows before committing, or export zone meters.
            </p>
          </div>
          <button
            onClick={handleExportMetersCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export Meters CSV
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <select
            value={importType}
            onChange={(e) => setImportType(e.target.value as "customers" | "meters")}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="customers">Import Customers CSV</option>
            <option value="meters">Import Meters CSV</option>
          </select>
          <input
            type="file"
            accept=".csv"
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              setPreviewResult(null);
            }}
            className="text-sm text-slate-600"
          />
          <button
            onClick={() => handleCsvUpload(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium hover:bg-slate-50 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Preview
          </button>
          {previewResult && previewResult.validCount > 0 && (
            <button
              onClick={() => handleCsvUpload(false)}
              className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 cursor-pointer"
            >
              Confirm Import ({previewResult.validCount})
            </button>
          )}
        </div>

        {previewResult && previewResult.errors.length > 0 && (
          <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-800 space-y-1">
            {previewResult.errors.slice(0, 5).map((e, i) => (
              <p key={i}>
                Row {e.row}: {e.error}
              </p>
            ))}
          </div>
        )}
      </div>

      {/* Consumption Report Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Consumption Summary Report</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Zone</th>
                <th className="px-4 py-3">Billing Month</th>
                <th className="px-4 py-3">Bills</th>
                <th className="px-4 py-3">Total Units</th>
                <th className="px-4 py-3">Total Billed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.slice(0, 20).map((r, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 font-medium">{r.zoneId}</td>
                  <td className="px-4 py-2.5">{r.billingMonth}</td>
                  <td className="px-4 py-2.5">{r.totalBills}</td>
                  <td className="px-4 py-2.5">{r.totalUnitsKwh} kWh</td>
                  <td className="px-4 py-2.5 font-medium">₹{r.totalAmountInr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
