import { Route, Navigate } from "react-router-dom";

import DashboardLayout from "../components/layout/DashboardLayout/DashboardLayout";

import DashboardHome from "../pages/dashboard/patient/DashboardHome";
import Settings from "../pages/dashboard/patient/Settings";

import { ProtectedRoute } from "./ProtectedRoutes";

const PatientRoutes = (
  <Route
    path="/dashboard/patient"
    element={
      <ProtectedRoute allowedRoles={["patient"]}>
        <DashboardLayout />
      </ProtectedRoute>
    }
  >
    <Route
      index
      element={<Navigate to="home" replace />}
    />

    <Route
      path="home"
      element={<DashboardHome />}
    />

    <Route
      path="settings"
      element={<Settings />}
    />
  </Route>
);

export default PatientRoutes;