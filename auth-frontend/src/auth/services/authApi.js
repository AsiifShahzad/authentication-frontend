import axios from "axios";
import { API_BASE_URL } from "../../config/apiConfig";

//AXIOS INSTANCE

const authApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

//SIGNUP

export const signupUser = async (userData) => {
  const response = await authApi.post(
    "/signup",
    userData
  );

  return response.data;
};

//LOGIN

export const loginUser = async (userData) => {
  const response = await authApi.post(
    "/login",
    userData
  );

  return response.data;
};

//VERIFY EMAIL OTP

export const verifyEmailOtp = async (otpData) => {
  const response = await authApi.post(
    "/verify-email",
    otpData
  );

  return response.data;
};

//RESEND OTP

export const resendOtp = async (email) => {
  const response = await authApi.post(
    "/resend-otp",
    { email }
  );

  return response.data;
};

//FORGOT PASSWORD

export const forgotPassword = async (email) => {
  const response = await authApi.post(
    "/forgot-password",
    { email }
  );

  return response.data;
};

//VERIFY RESET OTP

export const verifyResetOtp = async (otpData) => {
  const response = await authApi.post(
    "/verify-reset-otp",
    otpData
  );

  return response.data;
};

//RESET PASSWORD

export const resetPassword = async (data) => {
  const response = await authApi.post(
    "/reset-password",
    data
  );

  return response.data;
};

export default authApi;