import type { EnterpriseAlert } from "../types/enterpriseDashboardTypes";

interface EnterpriseAlertsTableProps {
  alerts: EnterpriseAlert[];
}

const EnterpriseAlertsTable = ({
  alerts,
}: EnterpriseAlertsTableProps) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      {/* Heading */}
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-800">
          Recent Critical Alerts
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Critical issues reported across enterprise zones
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">Alert ID</th>
              <th className="px-4 py-3">Zone</th>
              <th className="px-4 py-3">Meter ID</th>
              <th className="px-4 py-3">Alert Type</th>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {alerts.map((alert) => (
              <tr key={alert.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-700">
                  {alert.id}
                </td>

                <td className="px-4 py-3 text-slate-600">
                  {alert.zoneName}
                </td>

                <td className="px-4 py-3 text-slate-600">
                  {alert.meterId}
                </td>

                <td className="px-4 py-3 text-slate-600">
                  {alert.type}
                </td>

                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                    {alert.severity}
                  </span>
                </td>

                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                    {alert.status}
                  </span>
                </td>

                <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                  {new Date(alert.createdAt).toLocaleString("en-IN")}
                </td>
              </tr>
            ))}

            {alerts.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  No critical alerts found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EnterpriseAlertsTable;