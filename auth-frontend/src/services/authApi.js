import axios from "axios";
import { API_BASE_URL } from "../config/apiConfig";
import { getAuthFlowRole, normalizeFlowRole } from "../utils/authFlowState";

// Create axios instance
const authApi = axios.create({
  baseURL: `${API_BASE_URL}/auth`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - attach token to all requests
authApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth-store")
      ? JSON.parse(localStorage.getItem("auth-store")).state.token
      : null;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401 errors globally
authApi.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 - token expired or unauthorized
    if (error.response?.status === 401) {
      // Only clear auth for specific endpoints where 401 truly means invalid session
      // For other endpoints (like profile update), let the component handle it
      const url = error.config?.url || "";
      
      // These endpoints indicate the session is truly invalid
      const criticalEndpoints = ["/verify-email", "/login", "/signup"];
      const shouldClearAuth = criticalEndpoints.some(endpoint => url.includes(endpoint));
      
      if (shouldClearAuth) {
        localStorage.removeItem("auth-store");
      }
      
      // Don't redirect - let the component handle showing auth modal or error message
      // This is an SPA, not a traditional app
    }
    return Promise.reject(error);
  }
);

// SIGNUP
export const signupUser = async (userData) => {
  const response = await authApi.post("/signup", userData);
  console.log("Signup API response:", response.data);
  return response.data;
};

// LOGIN
export const loginUser = async (userData) => {
  const response = await authApi.post("/login", userData);
  console.log("Login API response:", response.data);
  return response.data;
};

// VERIFY EMAIL OTP
export const verifyEmailOtp = async ({ email, role, otp }) => {
  const response = await authApi.post("/verify-email", {
    email,
    role: normalizeFlowRole(role || getAuthFlowRole()),
    otp,
  });
  return response.data;
};

// RESEND OTP
export const resendOtp = async ({ email, role }) => {
  const response = await authApi.post("/resend-otp", {
    email,
    role: normalizeFlowRole(role || getAuthFlowRole()),
  });
  return response.data;
};

// FORGOT PASSWORD
export const forgotPassword = async ({ email, role }) => {
  const response = await authApi.post("/forgot-password", {
    email,
    role: normalizeFlowRole(role || getAuthFlowRole()),
  });
  return response.data;
};

// VERIFY RESET OTP
export const verifyResetOtp = async ({ email, role, otp }) => {
  const response = await authApi.post("/verify-reset-otp", {
    email,
    role: normalizeFlowRole(role || getAuthFlowRole()),
    otp,
  });
  return response.data;
};

// RESET PASSWORD
export const resetPassword = async ({ email, role, otp, newPassword }) => {
  const response = await authApi.post("/reset-password", {
    email,
    role: normalizeFlowRole(role || getAuthFlowRole()),
    otp,
    newPassword,
  });
  return response.data;
};

// UPDATE USER PROFILE (no need to pass token anymore)
export const updateUserProfile = async (profileData) => {
  console.log("Sending profile update data:", profileData);
  const response = await authApi.put("/profile", profileData);
  console.log("Profile update response:", response.data);
  return response.data;
};
export const deleteAccount = async () => {
  const response = await authApi.delete("/account");
  return response.data;
};

export default authApi;