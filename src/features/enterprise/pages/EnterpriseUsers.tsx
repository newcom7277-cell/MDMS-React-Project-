import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import http from "../../auth/services/http";
import { StatusBadge } from "../../../shared/components/StatusBadge";
import { LoadingSpinner } from "../../../shared/components/FeedbackStates";

interface ZoneItem {
  id: string;
  name: string;
  customersCount?: number;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  zoneId?: string;
  zone?: { id: string; name: string };
  status: string;
}

// Enterprise Users & Roles page: dynamic zone-wise filtering, server-side search/role/status filters, and status toggle
export default function EnterpriseUsers() {
  const [zones, setZones] = useState<ZoneItem[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string>("");
  const [users, setUsers] = useState<UserRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch zones dynamically from backend
  useEffect(() => {
    const fetchZones = async () => {
      try {
        const res = await http.get<ZoneItem[]>("/Zones");
        setZones(res.data ?? []);
      } catch {
        toast.error("Failed to load zones");
      }
    };
    fetchZones();
  }, []);

  // Fetch users from backend using server-side zoneId, role, status, search, and pagination
  const loadUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await http.get<{
        items: UserRow[];
        totalCount?: number;
        totalPages?: number;
        pageSize?: number;
      }>("/Users", {
        params: {
          zoneId: selectedZoneId || undefined,
          role: roleFilter || undefined,
          status: statusFilter || undefined,
          search: search || undefined,
          page,
          pageSize: 10,
        },
      });
      const items = res.data.items ?? [];
      const count = res.data.totalCount ?? items.length;
      setUsers(items);
      setTotalCount(count);
      setTotalPages(res.data.totalPages ?? Math.max(1, Math.ceil(count / 10)));
    } catch {
      setError("Failed to load users.");
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [selectedZoneId, roleFilter, statusFilter, page, search]);

  const toggleStatus = async (u: UserRow) => {
    const nextStatus = u.status === "Active" ? "Deactivated" : "Active";
    if (!window.confirm(`${nextStatus} user ${u.name}?`)) return;
    try {
      await http.patch(`/Users/${u.id}/status`, { status: nextStatus });
      toast.success(`User ${u.name} is now ${nextStatus}`);
      loadUsers();
    } catch {
      toast.error("Failed to update user status");
    }
  };

  const handleZoneSelect = (zoneId: string) => {
    setSelectedZoneId(zoneId);
    setPage(1);
  };

  return (
    <div className="space-y-4">
      {/* Zone Filter Pills */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Zone-Wise Users & Roles
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select a zone to view and manage its customers ({totalCount} matching)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleZoneSelect("")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              selectedZoneId === ""
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            All Zones
          </button>

          {zones.map((zone) => (
            <button
              key={zone.id}
              type="button"
              onClick={() => handleZoneSelect(zone.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                selectedZoneId === zone.id
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              {zone.name} ({zone.id})
            </button>
          ))}
        </div>
      </div>

      {/* Search & Role/Status Filters + Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name or email..."
            className="px-3 py-1.5 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg w-64"
          />

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg"
          >
            <option value="">All Roles</option>
            <option value="end_user">End User</option>
            <option value="zone_admin">Zone Admin</option>
            <option value="enterprise">Enterprise</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Deactivated">Deactivated</option>
          </select>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading users..." />
        ) : error ? (
          <div className="p-4 text-sm text-red-600 dark:text-red-400">{error}</div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No users found for the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">Customer ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Zone</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {u.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                      {u.name}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{u.email}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {u.phone || "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {u.zone?.name ? `${u.zone.name} (${u.zoneId})` : u.zoneId ?? "ALL"}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-200">{u.role}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={u.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleStatus(u)}
                        className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        {u.status === "Active" ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 text-xs text-slate-600 dark:text-slate-400">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 border border-slate-200 dark:border-slate-700 rounded-lg disabled:opacity-50 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 border border-slate-200 dark:border-slate-700 rounded-lg disabled:opacity-50 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
