const AUTH_FLOW_ROLE_KEY = "auth-flow-role";
const AUTH_FLOW_EMAIL_KEY = "auth-flow-email";
const AUTH_FLOW_OTP_KEY = "auth-flow-otp";

const getSession = () => sessionStorage;

export const normalizeFlowRole = (role) => (role === "doctor" ? "doctor" : "patient");

export const getAuthFlowRole = (fallbackRole = "patient") => {
  try {
    const storedRole = getSession().getItem(AUTH_FLOW_ROLE_KEY);
    return storedRole ? normalizeFlowRole(storedRole) : normalizeFlowRole(fallbackRole);
  } catch {
    return normalizeFlowRole(fallbackRole);
  }
};

export const setAuthFlowRole = (role) => {
  try {
    getSession().setItem(AUTH_FLOW_ROLE_KEY, normalizeFlowRole(role));
  } catch {
    // ignore storage failures
  }
};

export const setAuthFlowEmail = (email) => {
  try {
    if (email) {
      getSession().setItem(AUTH_FLOW_EMAIL_KEY, email);
    }
  } catch {
    // ignore storage failures
  }
};

export const setAuthFlowOtp = (otp) => {
  try {
    if (otp) {
      getSession().setItem(AUTH_FLOW_OTP_KEY, otp);
    }
  } catch {
    // ignore storage failures
  }
};

export const getAuthFlowEmail = () => {
  try {
    return getSession().getItem(AUTH_FLOW_EMAIL_KEY) || "";
  } catch {
    return "";
  }
};

export const getAuthFlowOtp = () => {
  try {
    return getSession().getItem(AUTH_FLOW_OTP_KEY) || "";
  } catch {
    return "";
  }
};

export const setAuthFlowContext = ({ role, email, otp } = {}) => {
  setAuthFlowRole(role);
  if (email) setAuthFlowEmail(email);
  if (otp) setAuthFlowOtp(otp);
};

export const resetAuthFlowContext = (role) => {
  try {
    const session = getSession();
    session.removeItem(AUTH_FLOW_EMAIL_KEY);
    session.removeItem(AUTH_FLOW_OTP_KEY);
    if (role) {
      session.setItem(AUTH_FLOW_ROLE_KEY, normalizeFlowRole(role));
    }
  } catch {
    // ignore storage failures
  }
};

export const clearAuthFlowContext = () => {
  try {
    const session = getSession();
    session.removeItem(AUTH_FLOW_ROLE_KEY);
    session.removeItem(AUTH_FLOW_EMAIL_KEY);
    session.removeItem(AUTH_FLOW_OTP_KEY);
  } catch {
    // ignore storage failures
  }
};