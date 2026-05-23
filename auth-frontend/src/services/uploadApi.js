import axios from "axios";
import { UPLOAD_API_BASE_URL } from "../config/apiConfig";

const uploadApi = axios.create({
  baseURL: UPLOAD_API_BASE_URL,
  headers: {
    "Content-Type": "multipart/form-data",
  },
});

uploadApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth-store")
      ? JSON.parse(localStorage.getItem("auth-store")).state.token
      : null;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

uploadApi.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

// ─── avatar ───────────────────────────────────────────────────────────────────

export const uploadAvatar = async (formData) => {
  const response = await uploadApi.post("/uploads/avatar", formData, {
    transformRequest: [(data, headers) => {
      delete headers["Content-Type"];
      return data;
    }],
  });
  return response.data;
};

// ─── certification document ───────────────────────────────────────────────────

export const uploadCertificate = async (file) => {
  const formData = new FormData();
  formData.append("certificate", file);

  const response = await uploadApi.post("/uploads/certificate", formData, {
    transformRequest: [(data, headers) => {
      delete headers["Content-Type"];
      return data;
    }],
  });
  return response.data;
};

export default uploadApi;