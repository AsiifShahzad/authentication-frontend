import axios from "axios";
import { API_BASE_URL } from "../config/apiConfig";

// Create axios instance
const authApi = axios.create({
  baseURL: API_BASE_URL,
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
      // Clear auth store
      localStorage.removeItem("auth-store");
      // Redirect to login
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

// SIGNUP
export const signupUser = async (userData) => {
  const response = await authApi.post("/signup", userData);
  return response.data;
};

// LOGIN
export const loginUser = async (userData) => {
  const response = await authApi.post("/login", userData);
  return response.data;
};

// VERIFY EMAIL OTP
export const verifyEmailOtp = async (otpData) => {
  const response = await authApi.post("/verify-email", otpData);
  return response.data;
};

// RESEND OTP
export const resendOtp = async (email) => {
  const response = await authApi.post("/resend-otp", { email });
  return response.data;
};

// FORGOT PASSWORD
export const forgotPassword = async (email) => {
  const response = await authApi.post("/forgot-password", { email });
  return response.data;
};

// VERIFY RESET OTP
export const verifyResetOtp = async (otpData) => {
  const response = await authApi.post("/verify-reset-otp", otpData);
  return response.data;
};

// RESET PASSWORD
export const resetPassword = async (data) => {
  const response = await authApi.post("/reset-password", data);
  return response.data;
};

// UPDATE USER PROFILE (no need to pass token anymore)
export const updateUserProfile = async (profileData) => {
  const response = await authApi.put("/profile", profileData);
  return response.data;
};

export default authApi;