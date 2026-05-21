import { Routes, Route, Navigate } from "react-router-dom";

import HomePage from "../pages/HomePage";
import Dashboard from "../pages/dashboard/Dashboard";
import About from "../pages/dashboard/About";
import Settings from "../pages/dashboard/Settings";

import AuthRoutes from "./AuthRoutes";

import { ProtectedRoute } from "./ProtectedRoutes";

import { useAuthStore } from "../store/authStore";
import { getDashboardBasePath } from "../utils/routeHelpers";

function AppRoutes() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  return (
    <Routes>
      <Route
        path="/"
        element={
          isAuthenticated
            ? <Navigate to={getDashboardBasePath(user?.role)} replace />
            : <HomePage />
        }
      />

      {AuthRoutes}

      <Route
        path="/dashboard"
        element={
          isAuthenticated
            ? <Navigate to={getDashboardBasePath(user?.role)} replace />
            : <Navigate to="/auth/login" replace />
        }
      />

      <Route
        path="/dashboard/:role"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="about" replace />} />
        <Route path="about" element={<About />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default AppRoutes;