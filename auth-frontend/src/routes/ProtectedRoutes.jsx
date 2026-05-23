import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

function normalizeRole(role) {
  if (role === "doctor") return "doctor";
  if (role === "admin") return "admin";
  return "patient";
}

const ONBOARDING_STATUS_TO_PATH = {
  not_started: "/dashboard/doctor/onboarding/profile",
  profile_completed: "/dashboard/doctor/onboarding/education",
  education_completed: "/dashboard/doctor/onboarding/certifications",
  certifications_completed: "/dashboard/doctor/onboarding/availability",
  availability_completed: "/dashboard/doctor/onboarding/review",
};

export function ProtectedRoute({ children, allowedRoles }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  // 1. Not logged in → send to login
  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  // 2. Auth confirmed but user object not hydrated yet → wait
  //    (avoids premature redirects during Zustand rehydration)
  if (!user) return null;

  const userRole = normalizeRole(user?.role);

  // 3. Wrong role for this route → send to own dashboard
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <Navigate to={`/dashboard/${userRole}`} replace />;
  }

  // 4. Doctor-specific onboarding gate
  if (userRole === "doctor") {
    const status = user?.doctorProfile?.onboardingStatus;

    const isOnboardingRoute = location.pathname.startsWith(
      "/dashboard/doctor/onboarding"
    );
    const isPendingRoute = location.pathname.startsWith(
      "/dashboard/doctor/pending-approval"
    );
    const isDashboardRoute = !isOnboardingRoute && !isPendingRoute;

    const targetOnboardingPath = ONBOARDING_STATUS_TO_PATH[status];

    // 4a. Status maps to an onboarding step
    if (targetOnboardingPath) {
      if (location.pathname === targetOnboardingPath) return children;
      return <Navigate to={targetOnboardingPath} replace />;
    }

    // 4b. Submitted, waiting for admin approval
    if (status === "pending_approval") {
      if (isPendingRoute) return children;
      return <Navigate to="/dashboard/doctor/pending-approval" replace />;
    }

    // 4c. Fully approved — allow normal dashboard access
    if (status === "approved") {
      if (isDashboardRoute) return children;
      return <Navigate to="/dashboard/doctor/home" replace />;
    }

    if (!status) {
      const fallback = ONBOARDING_STATUS_TO_PATH["not_started"];
      if (location.pathname === fallback) return children;
      return <Navigate to={fallback} replace />;
    }

    // 4e. Truly unknown status string — fail safe to not_started,
    //     not to login (avoids kicking a valid logged-in doctor out)
    const fallback = ONBOARDING_STATUS_TO_PATH["not_started"];
    if (location.pathname === fallback) return children;
    return <Navigate to={fallback} replace />;
  }

  // 5. Non-doctor roles: allow through
  return children;
}

export function AuthRoute({ children }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  // Only redirect if BOTH are confirmed — prevents redirect
  // during Zustand rehydration where isAuthenticated flips before user loads
  if (isAuthenticated && user) {
    const role = normalizeRole(user?.role);
    return <Navigate to={`/dashboard/${role}`} replace />;
  }

  return children;
}