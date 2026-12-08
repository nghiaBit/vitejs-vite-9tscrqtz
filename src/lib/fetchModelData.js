import axios from "axios";

const TOKEN_KEY = "photo_sharing_token";
const USER_KEY = "photo_sharing_user";

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch (e) {
    return "";
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function setAuthSession(user, token) {
  try {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    }
  } catch (e) {}
}

export function clearAuthSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch (e) {}
}

export function getImageUrl(fileName) {
  return `/images/${fileName}`;
}

function normalizeUrl(url) {
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  return url.startsWith("/") ? url : `/${url}`;
}

export const api = axios.create();

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      clearAuthSession();
      window.dispatchEvent(new Event("auth-unauthorized"));
    }

    const resData = error.response?.data;
    let message = error.message || "Request failed";
    if (typeof resData === "string" && resData.trim()) {
      message = resData;
    } else if (resData && (resData.message || resData.error)) {
      message = resData.message || resData.error;
    }

    const err = new Error(message);
    err.status = status;
    return Promise.reject(err);
  }
);

function fetchModel(url) {
  return api.get(normalizeUrl(url));
}

export function postModel(url, body = {}) {
  return api.post(normalizeUrl(url), body);
}

export function patchModel(url, body = {}) {
  return api.patch(normalizeUrl(url), body);
}

export function deleteModel(url) {
  return api.delete(normalizeUrl(url));
}

export function uploadPhoto(file) {
  const formData = new FormData();
  formData.append("uploadedphoto", file);
  return api.post("/photos/new", formData);
}

export default fetchModel;
