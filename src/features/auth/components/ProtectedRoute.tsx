import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useUser } from "../../../shared/context/UserContext";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
}

// Protects routes by checking if the user is logged in and has the required role.
// - Not logged in -> redirects to /login
// - Wrong role -> shows a clean Access Denied screen
export const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { user } = useUser();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role.toLowerCase())) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900 mb-2">Access Denied</h1>
          <p className="text-sm text-slate-600 mb-6">
            Your role (<span className="font-medium text-slate-800">{user.role}</span>) does not have
            permission to view this page.
          </p>
          <a
            href={
              user.role === "enterprise"
                ? "/enterprise"
                : user.role === "zone_admin"
                ? "/zone-dashboard"
                : "/end-user"
            }
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
          >
            Go to My Dashboard
          </a>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
