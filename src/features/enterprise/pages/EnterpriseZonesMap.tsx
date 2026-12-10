import { useEffect, useRef, useState, type FormEvent } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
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
  const [selectedZone, setSelectedZone] = useState<ZoneMapItem | null>(null);
  const [zoneCustomers, setZoneCustomers] = useState<
    Array<{ id: string; name: string; email: string; phone?: string; status: string }>
  >([]);
  const [loadingCustomers, setLoadingCustomers] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const handleSelectZone = async (z: ZoneMapItem) => {
    setSelectedZone(z);
    setLoadingCustomers(true);
    try {
      const res = await http.get<{ items?: any[] } | any[]>("/Users", {
        params: { zoneId: z.id, role: "end_user" },
      });
      const list = Array.isArray(res.data) ? res.data : res.data?.items ?? [];
      setZoneCustomers(list);
    } catch {
      toast.error("Failed to load customers for this zone.");
      setZoneCustomers([]);
    } finally {
      setLoadingCustomers(false);
    }
  };
  const [zoneForm, setZoneForm] = useState({
    name: "",
    location: "",
    pincode: "",
    description: "",
    latitude: "",
    longitude: "",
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

  // Initialize and update Leaflet map whenever zones change
  useEffect(() => {
    if (loading || !mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapContainerRef.current).setView([12.9141, 74.856], 10);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(mapInstanceRef.current);
    }

    const map = mapInstanceRef.current;

    // Clear existing circle markers before re-rendering
    map.eachLayer((layer) => {
      if (layer instanceof L.CircleMarker) {
        map.removeLayer(layer);
      }
    });

    const validZones = zones.filter(
      (z) => typeof z.latitude === "number" && typeof z.longitude === "number"
    );

    const bounds: [number, number][] = [];
    validZones.forEach((z) => {
      const lat = z.latitude as number;
      const lng = z.longitude as number;
      bounds.push([lat, lng]);

      const isActive = z.status === "Active";
      const color = z.criticalAlertsCount > 0 ? "#ef4444" : isActive ? "#16a34a" : "#f59e0b";

      L.circleMarker([lat, lng], {
        radius: 10,
        color,
        fillColor: color,
        fillOpacity: 0.85,
        weight: 2,
      })
        .addTo(map)
        .on("click", () => handleSelectZone(z))
        .bindPopup(
          `<div style="min-width:170px;font-size:12px;">
            <strong>${z.name}</strong> (${z.id})<br/>
            <span>${z.location || ""}</span><br/>
            <hr style="margin:4px 0;"/>
            Meters: <b>${z.totalMeters}</b> | Customers: <b>${z.customersCount}</b><br/>
            Consumption: <b>${z.monthlyConsumptionKwh.toLocaleString()} kWh</b><br/>
            Critical Alerts: <b style="color:${z.criticalAlertsCount > 0 ? "#dc2626" : "#16a34a"}">${z.criticalAlertsCount}</b><br/>
            Status: <b>${z.status}</b>
          </div>`
        );
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
    }
  }, [zones, loading]);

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
    if (!zoneForm.name.trim() || !zoneForm.location.trim() || !zoneForm.pincode.trim()) {
      toast.error("Zone Name, Location, and Pincode are required.");
      return;
    }

    const lat = Number(zoneForm.latitude);
    const lng = Number(zoneForm.longitude);
    if (zoneForm.latitude.trim() === "" || Number.isNaN(lat) || lat < -90 || lat > 90) {
      toast.error("Latitude is required and must be between -90 and 90.");
      return;
    }
    if (zoneForm.longitude.trim() === "" || Number.isNaN(lng) || lng < -180 || lng > 180) {
      toast.error("Longitude is required and must be between -180 and 180.");
      return;
    }

    try {
      setSubmitting(true);
      await http.post("/Zones", {
        name: zoneForm.name.trim(),
        location: zoneForm.location.trim(),
        pincode: zoneForm.pincode.trim(),
        description: zoneForm.description.trim() || undefined,
        latitude: lat,
        longitude: lng,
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
        latitude: "",
        longitude: "",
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
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Zones &amp; Live Map</h1>
          <p className="text-xs text-slate-500">Click any zone marker on the map to inspect its live metrics.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create New Zone
        </button>
      </div>

      {/* Interactive Leaflet Map */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm bg-white dark:bg-slate-900">
        <div ref={mapContainerRef} className="w-full h-[520px] z-0" />
      </div>

      {/* Selected Zone Details & Customers Panel */}
      {selectedZone && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {selectedZone.name} ({selectedZone.id})
              </h2>
              <p className="text-xs text-slate-500">
                Address / Location: <strong>{selectedZone.location || "—"}</strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-xs">
              <span className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                Total Meters: <strong>{selectedZone.totalMeters}</strong>
              </span>
              <span className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                Total Customers: <strong>{selectedZone.customersCount}</strong>
              </span>
              <span className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                Consumption: <strong>{selectedZone.monthlyConsumptionKwh.toLocaleString()} kWh</strong>
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
              Customers in {selectedZone.name}
            </h3>
            {loadingCustomers ? (
              <p className="text-xs text-slate-500">Loading customers...</p>
            ) : zoneCustomers.length === 0 ? (
              <p className="text-xs text-slate-500">No customers found in this zone.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase">
                    <tr>
                      <th className="px-3 py-2">Customer ID</th>
                      <th className="px-3 py-2">Name</th>
                      <th className="px-3 py-2">Email</th>
                      <th className="px-3 py-2">Phone</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {zoneCustomers.map((c) => (
                      <tr key={c.id}>
                        <td className="px-3 py-2 font-mono">{c.id}</td>
                        <td className="px-3 py-2 font-medium">{c.name}</td>
                        <td className="px-3 py-2">{c.email}</td>
                        <td className="px-3 py-2">{c.phone || "—"}</td>
                        <td className="px-3 py-2">{c.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tabular Zones List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Zone</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Customers</th>
                <th className="px-4 py-3">Consumption</th>
                <th className="px-4 py-3">Critical Alerts</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Map</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {zones.map((z) => (
                <tr
                  key={z.id}
                  onClick={() => handleSelectZone(z)}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 cursor-pointer transition"
                >
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                    <span className="inline-flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                      {z.name} ({z.id})
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{z.location || "—"}</td>
                  <td className="px-4 py-3 font-medium">{z.customersCount}</td>
                  <td className="px-4 py-3 font-medium">{z.monthlyConsumptionKwh} kWh</td>
                  <td className="px-4 py-3 font-semibold text-rose-600">{z.criticalAlertsCount}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={z.status} />
                  </td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    {z.googleMapsUrl ? (
                      <a
                        href={z.googleMapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Google Maps
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400">No coordinates</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => toggleStatus(z)}
                      className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      {z.status === "Active" ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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

              {/* GEOGRAPHIC COORDINATES */}
              <div className="pt-2 border-t border-slate-200">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Geographic Coordinates
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Latitude *
                    </label>
                    <input
                      type="number"
                      step="any"
                      min={-90}
                      max={90}
                      required
                      value={zoneForm.latitude}
                      onChange={(e) => setZoneForm({ ...zoneForm, latitude: e.target.value })}
                      placeholder="e.g. 12.9141"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Longitude *
                    </label>
                    <input
                      type="number"
                      step="any"
                      min={-180}
                      max={180}
                      required
                      value={zoneForm.longitude}
                      onChange={(e) => setZoneForm({ ...zoneForm, longitude: e.target.value })}
                      placeholder="e.g. 74.8560"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                </div>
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
