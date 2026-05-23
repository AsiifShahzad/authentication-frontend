import { Routes, Route, Navigate } from "react-router-dom";

import HomePage from "../pages/HomePage";
import AuthRoutes from "./AuthRoutes";
import DoctorRoutes from "./DoctorRoutes";
import PatientRoutes from "./PatientRoutes";
import AdminRoutes from "./AdminRoutes";

import { useAuthStore } from "../store/authStore";
import { getDashboardBasePath } from "../utils/routeHelpers";

function AppRoutes() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  return (
    <Routes>
      {/* Home: redirect to dashboard if logged in */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Navigate to={getDashboardBasePath(user?.role)} replace />
          ) : (
            <HomePage />
          )
        }
      />

      {/* Auth routes: /auth/login, /auth/signup, /auth/forgot-password */}
      {AuthRoutes}

      {/* Bare /dashboard — redirect to role dashboard or login */}
      <Route
        path="/dashboard"
        element={
          isAuthenticated ? (
            <Navigate to={getDashboardBasePath(user?.role)} replace />
          ) : (
            <Navigate to="/auth/login" replace />
          )
        }
      />

      {/* Role-specific protected routes */}
      {DoctorRoutes}
      {PatientRoutes}
      {AdminRoutes}

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;