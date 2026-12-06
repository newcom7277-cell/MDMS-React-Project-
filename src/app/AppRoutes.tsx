import { Navigate, Route, Routes } from "react-router-dom";
import { Login } from "../features/auth/pages/Login";
import { ProtectedRoute } from "../features/auth/components/ProtectedRoute";
import { DashboardLayout } from "../shared/components/DashboardLayout";

// End-User pages
import EndUserDashboard from "../features/end-user/pages/EndUserDashboard";
import { Meters } from "../features/end-user/pages/Meters";
import Consumption from "../features/end-user/pages/Consumption";
import { MyBills } from "../features/end-user/pages/MyBills";
import MyPayments from "../features/end-user/pages/MyPayments";
import Notifications from "../features/end-user/pages/Notifications";
import { MyProfile } from "../features/end-user/pages/MyProfile";

// Zone Admin pages
import { ZoneDashboard } from "../features/zone/pages/ZoneDashboard";
import { MyMeters } from "../features/zone/pages/MyMeters";
import Customer from "../features/zone/pages/Customer";
import ZoneReports from "../features/zone/pages/ZoneReports";

// Enterprise pages
import EnterpriseDashboard from "../features/enterprise/pages/EnterpriseDashboard";
import EnterpriseZonesMap from "../features/enterprise/pages/EnterpriseZonesMap";
import EnterpriseUsers from "../features/enterprise/pages/EnterpriseUsers";
import AuditLogsPage from "../features/enterprise/pages/AuditLogsPage";
import EnterpriseSettingsPage from "../features/enterprise/pages/EnterpriseSettingsPage";

// Application routes with role-based ProtectedRoute guards
export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Login routes */}
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />

      {/* End-User routes */}
      <Route
        path="/end-user"
        element={
          <ProtectedRoute allowedRoles={["end_user", "zone_admin", "enterprise"]}>
            <DashboardLayout title="Dashboard">
              <EndUserDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/end-user/meters"
        element={
          <ProtectedRoute allowedRoles={["end_user", "zone_admin", "enterprise"]}>
            <DashboardLayout title="My Meters">
              <Meters />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/end-user/consumption"
        element={
          <ProtectedRoute allowedRoles={["end_user", "zone_admin", "enterprise"]}>
            <DashboardLayout title="My Consumption">
              <Consumption />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/end-user/bills"
        element={
          <ProtectedRoute allowedRoles={["end_user", "zone_admin", "enterprise"]}>
            <DashboardLayout title="My Bills">
              <MyBills />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/end-user/payments"
        element={
          <ProtectedRoute allowedRoles={["end_user", "zone_admin", "enterprise"]}>
            <DashboardLayout title="My Payments">
              <MyPayments />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/end-user/notifications"
        element={
          <ProtectedRoute allowedRoles={["end_user", "zone_admin", "enterprise"]}>
            <DashboardLayout title="Notifications">
              <Notifications />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/end-user/profile"
        element={
          <ProtectedRoute>
            <DashboardLayout title="Profile & Security">
              <MyProfile />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Zone Admin routes */}
      <Route
        path="/zone-dashboard"
        element={
          <ProtectedRoute allowedRoles={["zone_admin", "enterprise"]}>
            <DashboardLayout title="Zone Dashboard">
              <ZoneDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/zone-admin/meters"
        element={
          <ProtectedRoute allowedRoles={["zone_admin", "enterprise"]}>
            <DashboardLayout title="Zone Meters">
              <MyMeters />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/zone/customer"
        element={
          <ProtectedRoute allowedRoles={["zone_admin", "enterprise"]}>
            <DashboardLayout title="Zone Customers">
              <Customer />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/zone/reports"
        element={
          <ProtectedRoute allowedRoles={["zone_admin", "enterprise"]}>
            <DashboardLayout title="Reports & CSV">
              <ZoneReports />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Enterprise Admin routes */}
      <Route
        path="/enterprise"
        element={
          <ProtectedRoute allowedRoles={["enterprise"]}>
            <DashboardLayout title="Enterprise Dashboard">
              <EnterpriseDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/enterprise/zones"
        element={
          <ProtectedRoute allowedRoles={["enterprise"]}>
            <DashboardLayout title="Zones & Map">
              <EnterpriseZonesMap />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/enterprise/users"
        element={
          <ProtectedRoute allowedRoles={["enterprise"]}>
            <DashboardLayout title="Users & Roles">
              <EnterpriseUsers />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/enterprise/audit-logs"
        element={
          <ProtectedRoute allowedRoles={["enterprise"]}>
            <DashboardLayout title="Audit Logs">
              <AuditLogsPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/enterprise/settings"
        element={
          <ProtectedRoute allowedRoles={["enterprise"]}>
            <DashboardLayout title="Enterprise Settings">
              <EnterpriseSettingsPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Unknown URL redirects to Login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};
