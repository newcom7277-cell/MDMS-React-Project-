import { NavLink } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Building2,
  CreditCard,
  FileSpreadsheet,
  Gauge,
  LayoutDashboard,
  MapPin,
  Receipt,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useUser } from "../context/UserContext";
import { useLanguage } from "../context/LanguageContext";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

// Fixed left sidebar on desktop (h-screen, never scrolls with content)
// and collapsible drawer on mobile.
export const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { user } = useUser();
  const { t } = useLanguage();
  const role = user?.role?.toLowerCase() ?? "end_user";

  const endUserNav: NavItem[] = [
    { label: t("nav.dashboard"), to: "/end-user", icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: t("nav.myMeters"), to: "/end-user/meters", icon: <Gauge className="w-4 h-4" /> },
    { label: t("nav.consumption"), to: "/end-user/consumption", icon: <Activity className="w-4 h-4" /> },
    { label: t("nav.myBills"), to: "/end-user/bills", icon: <Receipt className="w-4 h-4" /> },
    { label: t("nav.myPayments"), to: "/end-user/payments", icon: <CreditCard className="w-4 h-4" /> },
    { label: t("nav.notifications"), to: "/end-user/notifications", icon: <Bell className="w-4 h-4" /> },
    { label: t("nav.alerts"), to: "/alerts", icon: <AlertTriangle className="w-4 h-4" /> },
    { label: t("nav.profileSecurity"), to: "/end-user/profile", icon: <UserCircle className="w-4 h-4" /> },
  ];

  const zoneAdminNav: NavItem[] = [
    { label: t("nav.zoneDashboard"), to: "/zone-dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: t("nav.meters"), to: "/zone-admin/meters", icon: <Gauge className="w-4 h-4" /> },
    { label: t("nav.customers"), to: "/zone/customer", icon: <Users className="w-4 h-4" /> },
    { label: t("nav.alerts"), to: "/alerts", icon: <AlertTriangle className="w-4 h-4" /> },
    { label: t("nav.reportsCsv"), to: "/zone/reports", icon: <FileSpreadsheet className="w-4 h-4" /> },
    { label: t("nav.zoneSettings"), to: "/zone/settings", icon: <Settings className="w-4 h-4" /> },
    { label: t("nav.profileSecurity"), to: "/end-user/profile", icon: <UserCircle className="w-4 h-4" /> },
  ];

  const enterpriseNav: NavItem[] = [
    { label: t("nav.enterpriseOverview"), to: "/enterprise", icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: "Generate Bills", to: "/enterprise/billing", icon: <Receipt className="w-4 h-4" /> },
    { label: t("nav.zonesMap"), to: "/enterprise/zones", icon: <MapPin className="w-4 h-4" /> },
    { label: t("nav.usersRoles"), to: "/enterprise/users", icon: <Users className="w-4 h-4" /> },
    { label: t("nav.alerts"), to: "/alerts", icon: <AlertTriangle className="w-4 h-4" /> },
    { label: t("nav.auditLogs"), to: "/enterprise/audit-logs", icon: <ShieldCheck className="w-4 h-4" /> },
    { label: t("nav.enterpriseSettings"), to: "/enterprise/settings", icon: <Settings className="w-4 h-4" /> },
    { label: t("nav.reports"), to: "/zone/reports", icon: <BarChart3 className="w-4 h-4" /> },
    { label: t("nav.profileSecurity"), to: "/end-user/profile", icon: <UserCircle className="w-4 h-4" /> },
  ];

  const navItems =
    role === "enterprise"
      ? enterpriseNav
      : role === "zone_admin"
      ? zoneAdminNav
      : endUserNav;

  const roleLabel =
    role === "enterprise"
      ? "Enterprise Admin"
      : role === "zone_admin"
      ? `Zone Admin • ${user?.zoneName ?? user?.zoneId ?? ""}`
      : "Customer Portal";

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white text-slate-800 border-r border-slate-200 dark:bg-zinc-950 dark:text-zinc-100 dark:border-zinc-800 select-none">
      {/* Brand header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-sm tracking-wide text-slate-900 dark:text-white block leading-none">
              MDMS
            </span>
            <span className="text-[11px] text-slate-500 dark:text-zinc-400">Smart Grid Portal</span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role indicator */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-zinc-800">
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-900 text-xs text-slate-700 dark:text-zinc-300">
          <Building2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span className="truncate font-medium">{roleLabel}</span>
        </div>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/end-user" || item.to === "/zone-dashboard" || item.to === "/enterprise"}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            {item.icon}
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer user card */}
      <div className="p-4 border-t border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center text-xs font-semibold shrink-0">
            {user?.name?.charAt(0).toUpperCase() ?? "U"}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-white truncate">{user?.name}</p>
            <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile drawer overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onClose}
          />
          <aside className="relative w-64 max-w-full h-full z-50">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
