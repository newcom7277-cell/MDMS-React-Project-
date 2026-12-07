import { useEffect, useState, type FormEvent } from "react";
import { Save, Sliders } from "lucide-react";
import { toast } from "react-toastify";
import http from "../../auth/services/http";
import { useUser } from "../../../shared/context/UserContext";

interface ZoneSettingsData {
  zoneId?: string;
  highConsumptionThreshold: number;
  lowConsumptionThreshold: number;
  abnormalReadingFrequency: number;
  inactiveMeterHours: number;
  notifyEmail: boolean;
  notifySms: boolean;
  notifyInApp: boolean;
}

export const ZoneSettingsPage = () => {
  const { user } = useUser();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<ZoneSettingsData>({
    zoneId: user?.zoneId ?? "",
    highConsumptionThreshold: 500,
    lowConsumptionThreshold: 10,
    abnormalReadingFrequency: 5,
    inactiveMeterHours: 24,
    notifyEmail: true,
    notifySms: false,
    notifyInApp: true,
  });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        const res = await http.get<ZoneSettingsData>("/settings/zone", {
          params: user?.zoneId ? { zoneId: user.zoneId } : undefined,
        });
        if (res.data) {
          setSettings(res.data);
        }
      } catch {
        toast.error("Failed to load zone settings.");
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, [user?.zoneId]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await http.put("/settings/zone", {
        ...settings,
        zoneId: settings.zoneId || user?.zoneId,
      });
      toast.success("Zone settings saved successfully!");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to save zone settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-center text-sm text-slate-500">Loading zone settings...</div>;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Zone Alert & Threshold Settings</h2>
            <p className="text-xs text-slate-500">
              Configure operational thresholds and notification channels for zone {settings.zoneId || user?.zoneId}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                High Consumption Threshold (kWh)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={settings.highConsumptionThreshold}
                onChange={(e) =>
                  setSettings({ ...settings, highConsumptionThreshold: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Low Consumption Threshold (kWh)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={settings.lowConsumptionThreshold}
                onChange={(e) =>
                  setSettings({ ...settings, lowConsumptionThreshold: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Abnormal Reading Frequency
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={settings.abnormalReadingFrequency}
                onChange={(e) =>
                  setSettings({ ...settings, abnormalReadingFrequency: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Inactive Meter Timeout (Hours)
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={settings.inactiveMeterHours}
                onChange={(e) =>
                  setSettings({ ...settings, inactiveMeterHours: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Zone Notification Channels
            </p>
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifyEmail}
                  onChange={(e) => setSettings({ ...settings, notifyEmail: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Email Alerts
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifySms}
                  onChange={(e) => setSettings({ ...settings, notifySms: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                SMS Alerts
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifyInApp}
                  onChange={(e) => setSettings({ ...settings, notifyInApp: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                In-App Notifications
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save Zone Settings"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ZoneSettingsPage;
