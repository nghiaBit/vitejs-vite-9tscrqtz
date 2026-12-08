import axios from "axios";

const TOKEN_KEY = "photo_sharing_token";
const USER_KEY = "photo_sharing_user";

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY) || "";

export const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch {
    return null;
  }
};

export const setAuthSession = (user, token) => {
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  if (token) localStorage.setItem(TOKEN_KEY, token);
};

export const clearAuthSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const getImageUrl = (fileName) => `/images/${fileName}`;

export const api = axios.create();

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      clearAuthSession();
      window.dispatchEvent(new Event("auth-unauthorized"));
    }
    const data = error.response?.data;
    const message = typeof data === "string" ? data : data?.message || error.message;
    return Promise.reject(new Error(message || "Request failed"));
  }
);

const fetchModel = (url) => api.get(url);
export const postModel = (url, body = {}) => api.post(url, body);
export const uploadPhoto = (file) => {
  const formData = new FormData();
  formData.append("uploadedphoto", file);
  return api.post("/photos/new", formData);
};

export default fetchModel;
