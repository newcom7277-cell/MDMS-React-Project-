import { useEffect, useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import http from "../../auth/services/http";
import { changePassword } from "../../auth/services/authService";
import { LoadingSpinner } from "../../../shared/components/FeedbackStates";

// Profile & Security page: lets any logged-in user update personal details, notification toggles, and password
export const MyProfile = () => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [emailNotif, setEmailNotif] = useState(true);
  const [smsNotif, setSmsNotif] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    http
      .get<{
        name: string;
        phone?: string;
        address?: string;
        notificationPrefs?: string;
      }>("/settings/profile")
      .then((res) => {
        setName(res.data.name ?? "");
        setPhone(res.data.phone ?? "");
        setAddress(res.data.address ?? "");
        if (res.data.notificationPrefs) {
          try {
            const prefs = JSON.parse(res.data.notificationPrefs);
            setEmailNotif(Boolean(prefs.email));
            setSmsNotif(Boolean(prefs.sms));
          } catch {
            // Keep defaults
          }
        }
      })
      .catch(() => toast.error("Failed to load profile"))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.trim();
    if (!/^\d{10}$/.test(cleanPhone)) {
      toast.error("Phone number must be exactly 10 digits.");
      return;
    }
    setSaving(true);
    try {
      await http.put("/settings/profile", {
        name,
        phone: cleanPhone,
        address,
        notificationPrefs: JSON.stringify({ email: emailNotif, sms: smsNotif, inApp: true }),
      });
      toast.success("Profile & notification preferences saved");
    } catch {
      toast.error("Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password do not match");
      return;
    }
    try {
      await changePassword({ currentPassword, newPassword });
      toast.success("Password changed successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Failed to change password";
      toast.error(msg);
    }
  };

  if (loading) return <LoadingSpinner label="Loading profile..." />;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form
        onSubmit={handleSaveProfile}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-xs"
      >
        <h2 className="text-base font-semibold text-slate-900">Personal Details & Preferences</h2>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
          <input
            value={name}
            disabled
            readOnly
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-slate-100 text-slate-500 cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
            maxLength={10}
            pattern="\d{10}"
            placeholder="10-digit mobile number"
            className={`w-full px-3 py-2 text-sm border rounded-lg ${
              phone.length > 0 && !/^\d{10}$/.test(phone)
                ? "border-rose-500 focus:outline-rose-500"
                : "border-slate-300"
            }`}
          />
          {phone.length > 0 && !/^\d{10}$/.test(phone) && (
            <p className="mt-1 text-xs text-rose-600">
              Phone number must be exactly 10 digits ({phone.length}/10).
            </p>
          )}
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Address</label>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div className="flex items-center gap-6 pt-2">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={emailNotif}
              onChange={(e) => setEmailNotif(e.target.checked)}
              className="rounded border-slate-300"
            />
            Email Notifications
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={smsNotif}
              onChange={(e) => setSmsNotif(e.target.checked)}
              className="rounded border-slate-300"
            />
            SMS Notifications
          </label>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>

      <form
        onSubmit={handleChangePassword}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-xs h-fit"
      >
        <h2 className="text-base font-semibold text-slate-900">Change Password</h2>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Current Password</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            required
            minLength={5}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Confirm New Password
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            required
            minLength={5}
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 cursor-pointer"
        >
          Update Password
        </button>
      </form>
    </div>
  );
};
