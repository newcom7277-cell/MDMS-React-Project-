import { useEffect, useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import http from "../../auth/services/http";
import { LoadingSpinner } from "../../../shared/components/FeedbackStates";

interface EnterpriseSettingsData {
  id: string;
  dataRetentionDays: number;
  autoLogoutMinutes: number;
  auditLogRetentionDays: number;
  timeZone: string;
  defaultLanguage: string;
  currency: string;
}

// Enterprise Settings page: manage organization-wide retention, auto-logout, and localization
export default function EnterpriseSettingsPage() {
  const [settings, setSettings] = useState<EnterpriseSettingsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    http
      .get<EnterpriseSettingsData>("/EnterpriseSettings")
      .then((res) => setSettings(res.data))
      .catch(() => toast.error("Failed to load enterprise settings"))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    try {
      await http.put(`/EnterpriseSettings/${settings.id}`, settings);
      toast.success("Enterprise settings saved");
    } catch {
      toast.error("Failed to save enterprise settings");
    }
  };

  if (loading || !settings) return <LoadingSpinner label="Loading settings..." />;

  return (
    <form
      onSubmit={handleSave}
      className="max-w-xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-xs"
    >
      <h2 className="text-base font-semibold text-slate-900">Enterprise Policies & Defaults</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Data Retention (Days)
          </label>
          <input
            type="number"
            value={settings.dataRetentionDays}
            onChange={(e) =>
              setSettings({ ...settings, dataRetentionDays: Number(e.target.value) })
            }
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Auto Logout (Minutes)
          </label>
          <input
            type="number"
            value={settings.autoLogoutMinutes}
            onChange={(e) =>
              setSettings({ ...settings, autoLogoutMinutes: Number(e.target.value) })
            }
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Time Zone</label>
          <input
            value={settings.timeZone}
            onChange={(e) => setSettings({ ...settings, timeZone: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Currency</label>
          <input
            value={settings.currency}
            onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
      </div>
      <button
        type="submit"
        className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 cursor-pointer"
      >
        Save Enterprise Settings
      </button>
    </form>
  );
}
