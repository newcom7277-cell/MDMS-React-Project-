import { useEffect, useState, type FormEvent } from "react";
import { ExternalLink, MapPin, Plus, X } from "lucide-react";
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
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [zoneForm, setZoneForm] = useState({
    name: "",
    location: "",
    pincode: "",
    description: "",
    adminName: "",
    adminEmail: "",
    adminPhone: "",
  });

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

  const handleAddZone = async (e: FormEvent) => {
    e.preventDefault();
    if (!zoneForm.name.trim()) {
      toast.error("Zone name is required.");
      return;
    }
    try {
      setSubmitting(true);
      await http.post("/Zones", {
        name: zoneForm.name.trim(),
        location: zoneForm.location.trim() || undefined,
        pincode: zoneForm.pincode.trim() || undefined,
        description: zoneForm.description.trim() || undefined,
        adminName: zoneForm.adminName.trim() || undefined,
        adminEmail: zoneForm.adminEmail.trim() || undefined,
        adminPhone: zoneForm.adminPhone.trim() || undefined,
      });
      toast.success("Zone created successfully!");
      setZoneForm({
        name: "",
        location: "",
        pincode: "",
        description: "",
        adminName: "",
        adminEmail: "",
        adminPhone: "",
      });
      setShowAddModal(false);
      await loadZones();
    } catch (err: any) {
      const data = err?.response?.data;
      toast.error(
        data?.detail || data?.message || data?.title || "Failed to create zone."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading zones & map..." />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Manage operational zones, coordinates, and status across the enterprise.
        </p>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Zone
        </button>
      </div>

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

      {/* Add Zone Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Create New Zone</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddZone} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Zone Name *</label>
                  <input
                    type="text"
                    required
                    value={zoneForm.name}
                    onChange={(e) => setZoneForm({ ...zoneForm, name: e.target.value })}
                    placeholder="e.g. North Zone"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Pincode</label>
                  <input
                    type="text"
                    value={zoneForm.pincode}
                    onChange={(e) => setZoneForm({ ...zoneForm, pincode: e.target.value })}
                    placeholder="e.g. 560001"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={zoneForm.location}
                  onChange={(e) => setZoneForm({ ...zoneForm, location: e.target.value })}
                  placeholder="e.g. Bengaluru North"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  value={zoneForm.description}
                  onChange={(e) => setZoneForm({ ...zoneForm, description: e.target.value })}
                  placeholder="Optional zone description"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div className="border-t border-slate-200 pt-3">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Optional: Assign New Zone Admin
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={zoneForm.adminName}
                    onChange={(e) => setZoneForm({ ...zoneForm, adminName: e.target.value })}
                    placeholder="Admin Name"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                  />
                  <input
                    type="email"
                    value={zoneForm.adminEmail}
                    onChange={(e) => setZoneForm({ ...zoneForm, adminEmail: e.target.value })}
                    placeholder="Admin Email"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={zoneForm.adminPhone}
                  onChange={(e) => setZoneForm({ ...zoneForm, adminPhone: e.target.value })}
                  placeholder="Admin Phone (optional)"
                  className="mt-3 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? "Creating..." : "Create Zone"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
