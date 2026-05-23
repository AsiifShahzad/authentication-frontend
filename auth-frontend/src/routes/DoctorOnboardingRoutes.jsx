import { Route } from "react-router-dom";

import DoctorOnboardingLayout from "../components/layout/DoctorOnboarding/DoctorOnboardingLayout";
import DoctorOnboardingProfile from "../pages/dashboard/doctor/onboarding/Profile";
import DoctorOnboardingEducation from "../pages/dashboard/doctor/onboarding/Education";
import DoctorOnboardingCertifications from "../pages/dashboard/doctor/onboarding/Certifications";
import DoctorAvailability from "../pages/dashboard/doctor/onboarding/DoctorAvailability";
import DoctorOnboardingReview from "../pages/dashboard/doctor/onboarding/Review";
import DoctorPendingApproval from "../pages/dashboard/doctor/onboarding/PendingApproval";

/*
  These are RELATIVE paths — they resolve under /dashboard/doctor
  because this array is nested inside that parent Route in DoctorRoutes.jsx.

  DoctorOnboardingLayout renders <Outlet /> so each child renders inside
  the centered card + progress bar UI, with NO sidebar.
*/
const DoctorOnboardingRoutes = (
  <Route element={<DoctorOnboardingLayout />}>
    <Route path="onboarding/profile"       element={<DoctorOnboardingProfile />} />
    <Route path="onboarding/education"     element={<DoctorOnboardingEducation />} />
    <Route path="onboarding/certifications" element={<DoctorOnboardingCertifications />} />
    <Route path="onboarding/availability"  element={<DoctorAvailability />} />
    <Route path="onboarding/review"        element={<DoctorOnboardingReview />} />
    <Route path="pending-approval"         element={<DoctorPendingApproval />} />
  </Route>
);

export default DoctorOnboardingRoutes;