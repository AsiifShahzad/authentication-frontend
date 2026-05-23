import axios from "axios";
import { API_BASE_URL } from "../config/apiConfig";

const doctorApi = axios.create({
  baseURL: `${API_BASE_URL}/doctor`,
  headers: {
    "Content-Type": "application/json",
  },
});

doctorApi.interceptors.request.use(
  (config) => {
    try {
      // 🔐 Attach token
      const stored = localStorage.getItem("auth-store");
      if (stored) {
        const token = JSON.parse(stored)?.state?.token;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }

      // 🔍 DEBUG LOGS (VERY IMPORTANT FOR YOUR ISSUE)
      console.log("➡️ API REQUEST URL:", config.url);
      console.log("➡️ METHOD:", config.method);
      console.log("➡️ FULL DATA:", config.data);
      console.log("➡️ HEADERS:", config.headers);

    } catch (err) {
      console.error("Token parse error:", err);
    }

    return config;
  },
  (error) => {
    console.error("❌ Request interceptor error:", error);
    return Promise.reject(error);
  }
);

doctorApi.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export const getDoctorOnboarding = async () => {
  const res = await doctorApi.get("/onboarding");
  return res.data;
};

export const updateDoctorProfileStep = async (payload) => {
  const res = await doctorApi.patch("/onboarding/profile", payload);
  return res.data;
};

// education payload: { educations: [{ degree, university, graduationYear }] }
export const updateDoctorEducationStep = async (payload) => {
  const res = await doctorApi.patch("/onboarding/education", payload);
  return res.data;
};

export const updateDoctorCertificationsStep = async (payload) => {
  const res = await doctorApi.patch("/onboarding/certifications", payload);
  return res.data;
};

export const updateDoctorAvailabilityStep = async (payload) => {
  const res = await doctorApi.patch("/onboarding/availability", payload);
  return res.data;
};

export const submitDoctorOnboarding = async () => {
  const res = await doctorApi.post("/onboarding/submit");
  return res.data;
};

export default doctorApi;