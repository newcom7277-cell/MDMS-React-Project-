import { useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { toast } from "react-toastify";

import { useUser } from "../../../shared/context/UserContext";
import http from "../../auth/services/http";

import { getZoneCustomers } from "../services/zoneCustomerService";

import type { ZoneCustomer } from "../types/zoneCustomerTypes";

import { ZoneCustomerCard } from "../components/ZoneCustomerCard";

const Customer = () => {
  // Get logged-in user's information from UserContext
  const { user } = useUser();

  // Store customers received from backend
  const [customers, setCustomers] = useState<ZoneCustomer[]>([]);

  // Loading state
  const [loading, setLoading] = useState(true);

  // Error message
  const [error, setError] = useState("");

  // Add Customer modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });

  // Get zoneId from logged-in user
  const zoneId = user?.zoneId;

  useEffect(() => {
    // If zoneId is not available, stop loading
    if (!zoneId) {
      setError("Zone ID not found for this user.");
      setLoading(false);
      return;
    }

    const fetchCustomers = async () => {
      try {
        setLoading(true);
        setError("");

        // Call backend API with zoneId
        const data = await getZoneCustomers(zoneId);

        // Store API response in state
        setCustomers(data);
      } catch (err) {
        console.error("Error fetching zone customers:", err);
        setError("Failed to load customers. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, [zoneId]);

  // Deletes a customer after showing a confirmation popup
  const handleDeleteCustomer = async (customer: ZoneCustomer) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${customer.name}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    try {
      // Call backend DELETE /api/Users/{id} (Zone Admin is allowed for customers in their own zone)
      await http.delete(`/Users/${customer.id}`);
      // Remove the deleted customer from the screen immediately
      setCustomers((prev) => prev.filter((c) => c.id !== customer.id));
      toast.success(`Customer "${customer.name}" deleted successfully!`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Failed to delete customer.";
      toast.error(msg);
    }
  };

  const handleAddCustomer = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Name and Email are required.");
      return;
    }
    try {
      setSubmitting(true);
      await http.post("/Customers", {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        address: form.address.trim() || undefined,
        zoneId,
      });
      toast.success("Customer created and onboarding email sent!");
      setForm({ name: "", email: "", phone: "", address: "" });
      setShowAddModal(false);
      if (zoneId) {
        const data = await getZoneCustomers(zoneId);
        setCustomers(data);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to create customer.");
    } finally {
      setSubmitting(false);
    }
  };

  // Loading UI
  if (loading) {
    return (
      <div className="p-6 text-center text-slate-500">
        Loading customers...
      </div>
    );
  }

  // Error UI
  if (error) {
    return (
      <div className="p-6 text-center text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Page heading */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Zone Customers
          </h1>

          <p className="text-slate-500 mt-1">
            Customers registered in your zone: {zoneId}
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      {/* Customer count */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6">
        <p className="text-sm text-slate-500">
          Total Customers
        </p>

        <p className="text-2xl font-bold text-slate-800">
          {customers.length}
        </p>
      </div>

      {/* Customer cards */}
      {customers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <p className="text-slate-500">
            No customers found in this zone.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {customers.map((customer) => (
            <div key={customer.id} className="relative group">
              <ZoneCustomerCard customer={customer} />
              {/* Delete button in top-right corner of each customer card */}
              <button
                onClick={() => handleDeleteCustomer(customer)}
                title="Delete customer"
                className="mt-2 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-xs font-medium hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Customer
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Add New Customer</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddCustomer} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="rahul@example.com"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 9876543210"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Street, City"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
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
                  {submitting ? "Creating..." : "Create Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customer;