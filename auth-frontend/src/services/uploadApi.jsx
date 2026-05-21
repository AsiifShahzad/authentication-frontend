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

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

uploadApi.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export const uploadAvatar = async (formData) => {
  const response = await uploadApi.post("/uploads/avatar", formData, {
    transformRequest: [
      (data, headers) => {
        delete headers["Content-Type"];
        return data;
      },
    ],
  });

  return response.data;
};

export default uploadApi;