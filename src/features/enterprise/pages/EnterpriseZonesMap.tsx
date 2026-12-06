import { useEffect, useState } from "react";
import { ExternalLink, MapPin } from "lucide-react";
import { toast } from "react-toastify";
import http from "../../auth/services/http";
import { StatusBadge } from "../../../shared/components/StatusBadge";
import { LoadingSpinner } from "../../../shared/components/FeedbackStates";

interface ZoneMapItem {
  id: string;
  name: string;
  location: string;
  status: string;
  latitude?: number;
  longitude?: number;
  googleMapsUrl?: string;
  totalMeters: number;
  customersCount: number;
  monthlyConsumptionKwh: number;
  criticalAlertsCount: number;
}

// Enterprise Zones & Map page: displays all zones, live stats, Google Maps links, and status toggles
export default function EnterpriseZonesMap() {
  const [zones, setZones] = useState<ZoneMapItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadZones = async () => {
    setLoading(true);
    try {
      const res = await http.get<ZoneMapItem[]>("/Dashboard/enterprise-map");
      setZones(res.data);
    } catch {
      toast.error("Failed to load zones map data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadZones();
  }, []);

  const toggleStatus = async (z: ZoneMapItem) => {
    const nextStatus = z.status === "Active" ? "Deactivated" : "Active";
    if (
      !window.confirm(
        `${nextStatus === "Deactivated" ? "Deactivate" : "Activate"} zone ${z.name}? This affects ${z.totalMeters} meters.`
      )
    ) {
      return;
    }
    try {
      await http.patch(`/Zones/${z.id}/status`, { status: nextStatus });
      toast.success(`Zone ${z.name} is now ${nextStatus}`);
      loadZones();
    } catch {
      toast.error("Failed to update zone status");
    }
  };

  if (loading) return <LoadingSpinner label="Loading zones & map..." />;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {zones.map((z) => (
        <div
          key={z.id}
          className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs hover:shadow-md transition-shadow space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {z.name} ({z.id})
                </h3>
                <p className="text-xs text-slate-500">{z.location}</p>
              </div>
            </div>
            <StatusBadge status={z.status} />
          </div>

          <div className="grid grid-cols-3 gap-3 text-center bg-slate-50 rounded-lg p-3">
            <div>
              <p className="text-[11px] text-slate-500">Customers</p>
              <p className="text-sm font-semibold text-slate-900">{z.customersCount}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Consumption</p>
              <p className="text-sm font-semibold text-slate-900">{z.monthlyConsumptionKwh} kWh</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Critical Alerts</p>
              <p className="text-sm font-semibold text-rose-600">{z.criticalAlertsCount}</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            {z.googleMapsUrl ? (
              <a
                href={z.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Open in Google Maps ({z.latitude},{" "}
                {z.longitude})
              </a>
            ) : (
              <span className="text-xs text-slate-400">No coordinates</span>
            )}

            <button
              onClick={() => toggleStatus(z)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium hover:bg-slate-50 cursor-pointer"
            >
              {z.status === "Active" ? "Deactivate" : "Activate"}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
