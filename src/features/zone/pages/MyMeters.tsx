import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import { useUser } from "../../../shared/context/UserContext";
import http from "../../auth/services/http";
import { getZoneMeters } from "../services/zoneMeterService";
import type { ZoneMeter } from "../types/zoneMeterTypes";

export const MyMeters = () => {
  // Get logged-in Zone Admin details
  const { user } = useUser();

  // Store meters received from the API
  const [meters, setMeters] = useState<ZoneMeter[]>([]);

  // Manage loading, error, search, and status filter states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "deactivated">("all");
  const [busyMeterId, setBusyMeterId] = useState<string | null>(null);

  // Fetch meters when the page loads
  useEffect(() => {
    const fetchMeters = async () => {
      if (!user?.zoneId) {
        setError("Zone ID is not available for this user.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        const data = await getZoneMeters(user.zoneId);
        setMeters(data);
      } catch (err) {
        console.error("Error fetching meters:", err);
        setError("Unable to load meters. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchMeters();
  }, [user?.zoneId]);

  // Toggle meter status between Active and Deactivated
  const handleToggleStatus = async (meter: ZoneMeter) => {
    const isCurrentlyActive = meter.status.toLowerCase() === "active";
    const nextStatus = isCurrentlyActive ? "Deactivated" : "Active";

    try {
      setBusyMeterId(meter.id);

      // Call backend PATCH /api/Meters/{id}/status
      await http.patch(`/Meters/${meter.id}/status`, { status: nextStatus });

      // Update local state immediately so the UI reflects the change
      setMeters((prev) =>
        prev.map((m) => (m.id === meter.id ? { ...m, status: nextStatus } : m))
      );

      toast.success(`Meter ${meter.id} is now ${nextStatus}.`);
    } catch (err) {
      console.error("Error updating meter status:", err);
      toast.error("Failed to update meter status.");
    } finally {
      setBusyMeterId(null);
    }
  };

  // Delete a meter permanently after user confirmation
  const handleDeleteMeter = async (meter: ZoneMeter) => {
    // Ask for confirmation before deleting
    const confirmed = window.confirm(
      `Are you sure you want to delete meter "${meter.id}"? This will also remove its readings and bills.`
    );
    if (!confirmed) return;

    try {
      setBusyMeterId(meter.id);

      // Call backend DELETE /api/Meters/{id}
      await http.delete(`/Meters/${meter.id}`);

      // Remove the deleted meter from the list
      setMeters((prev) => prev.filter((m) => m.id !== meter.id));

      toast.success(`Meter ${meter.id} deleted successfully.`);
    } catch (err) {
      console.error("Error deleting meter:", err);
      toast.error("Failed to delete meter.");
    } finally {
      setBusyMeterId(null);
    }
  };

  // Calculate summary counts
  const totalMeters = meters.length;
  const activeMeters = meters.filter(
    (m) => m.status.toLowerCase() === "active"
  ).length;
  const deactivatedMeters = meters.filter(
    (m) => m.status.toLowerCase() !== "active"
  ).length;

  // Filter meters by search query and status tab
  const filteredMeters = useMemo(() => {
    return meters.filter((meter) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && meter.status.toLowerCase() === "active") ||
        (statusFilter === "deactivated" && meter.status.toLowerCase() !== "active");

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        meter.id.toLowerCase().includes(q) ||
        (meter.ownerName || "").toLowerCase().includes(q) ||
        (meter.address || "").toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [meters, searchQuery, statusFilter]);

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 rounded-lg bg-slate-200" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="h-24 rounded-xl bg-slate-200" />
            <div className="h-24 rounded-xl bg-slate-200" />
            <div className="h-24 rounded-xl bg-slate-200" />
          </div>
          <div className="h-64 rounded-xl bg-slate-200" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Zone Meters
          </h1>
          <p className="text-sm text-slate-500">
            Manage meter status, inspect assignments, or remove meters in your zone.
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
          Zone: {user?.zoneId}
        </span>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Meters
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{totalMeters}</p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Active
          </p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">{activeMeters}</p>
        </div>

        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">
            Deactivated
          </p>
          <p className="mt-2 text-3xl font-bold text-amber-600">
            {deactivatedMeters}
          </p>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by serial number, customer, or address..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none sm:max-w-sm"
        />

        <div className="flex items-center gap-2">
          {(["all", "active", "deactivated"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === tab
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Meters Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {filteredMeters.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No meters match your current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Serial Number</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Address</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredMeters.map((meter) => {
                  const isActive = meter.status.toLowerCase() === "active";
                  const isBusy = busyMeterId === meter.id;

                  return (
                    <tr
                      key={meter.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900">
                        {meter.id}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {meter.ownerName || "Unassigned"}
                      </td>
                      <td className="px-5 py-4 text-slate-500">
                        {meter.address || "—"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                              : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isActive ? "bg-emerald-500" : "bg-amber-500"
                            }`}
                          />
                          {meter.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleStatus(meter)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                              isActive
                                ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            {isActive ? "Deactivate" : "Activate"}
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDeleteMeter(meter)}
                            className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
