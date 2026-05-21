import { Navigate, useParams } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { getDashboardBasePath, normalizeRole } from "../utils/routeHelpers";

export function ProtectedRoute({ children }) {
  const params = useParams();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  const currentRole = normalizeRole(user?.role);
  const routeRole = params.role ? normalizeRole(params.role) : currentRole;

  if (params.role && routeRole !== currentRole) {
    return <Navigate to={getDashboardBasePath(currentRole)} replace />;
  }

  return children;
}

export function AuthRoute({ children }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  if (isAuthenticated) {
    return <Navigate to={getDashboardBasePath(user?.role)} replace />;
  }

  return children;
}