// src/routes/OnboardingOutlet.jsx
import { Outlet } from "react-router-dom";

/**
 * Bare outlet for the onboarding route tree.
 * No sidebar, no header — DoctorOnboardingLayout
 * provides its own centered UI via its own <Outlet />.
 */
export default function OnboardingOutlet() {
  return <Outlet />;
}