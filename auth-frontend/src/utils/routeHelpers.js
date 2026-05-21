export const normalizeRole = (role) => (role === "doctor" ? "doctor" : "patient");

export const getDashboardBasePath = (role) => `/dashboard/${normalizeRole(role)}`;

export const getDashboardSectionPath = (role, section = "about") =>
  `${getDashboardBasePath(role)}/${section}`;