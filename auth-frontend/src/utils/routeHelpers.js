export const normalizeRole = (role) => {
  if (role === "doctor") return "doctor";

  if (role === "admin") return "admin";

  return "patient";
};

export const getDashboardBasePath = (role) =>
  `/dashboard/${normalizeRole(role)}`;

export const getDashboardSectionPath = (
  role,
  section = "home"
) =>
  `${getDashboardBasePath(role)}/${section}`;

export const getDoctorOnboardingPath = (
  step = "profile"
) =>
  `/dashboard/doctor/onboarding/${step}`;

export const getDoctorPendingApprovalPath =
  () =>
    "/dashboard/doctor/pending-approval";

export const getCurrentDashboardPage = (
  pathname
) => {
  const pathParts =
    pathname
      .split("/")
      .filter(Boolean);

  if (
    pathParts[2] ===
    "onboarding"
  ) {
    return `onboarding/${
      pathParts[3] ||
      "profile"
    }`;
  }

  return (
    pathParts[2] || "home"
  );
};