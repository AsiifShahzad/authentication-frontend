import { Route } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoutes";

import DashboardLayout from "../components/layout/DashboardLayout/DashboardLayout";
import DashboardHome from "../pages/dashboard/doctor/DashboardHome";
import Appointments from "../pages/dashboard/doctor/Appointments";
import Patients from "../pages/dashboard/doctor/Patients";
import Settings from "../pages/dashboard/doctor/Settings";
import OnboardingOutlet from "./OnboardingOutlet";
import DoctorOnboardingRoutes from "./DoctorOnboardingRoutes";

const DoctorRoutes = (
  <>
    {/* ── ONBOARDING: no DashboardLayout, guard still applied ── */}
    <Route
      path="/dashboard/doctor"
      element={
        <ProtectedRoute allowedRoles={["doctor"]}>
          {/*
            Pass a real Outlet wrapper — NOT null.
            ProtectedRoute returns children when auth passes,
            and children here must be something React Router
            can use to render nested routes into.
          */}
          <OnboardingOutlet />
        </ProtectedRoute>
      }
    >
      {DoctorOnboardingRoutes}
    </Route>

    {/* ── APPROVED DASHBOARD: has DashboardLayout ── */}
    <Route
      path="/dashboard/doctor"
      element={
        <ProtectedRoute allowedRoles={["doctor"]}>
          <DashboardLayout />
        </ProtectedRoute>
      }
    >
      <Route path="home"         element={<DashboardHome />} />
      <Route path="appointments" element={<Appointments />} />
      <Route path="patients"     element={<Patients />} />
      <Route path="settings"     element={<Settings />} />
    </Route>
  </>
);

export default DoctorRoutes;