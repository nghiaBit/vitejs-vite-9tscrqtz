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

async function parseErrorMessage(res) {
  const text = await res.text();
  if (!text) {
    return `Request failed with status ${res.status}`;
  }
  try {
    const parsed = JSON.parse(text);
    return parsed.message || parsed.error || text;
  } catch (e) {
    return text;
  }
}

function buildAuthHeaders(extraHeaders = {}) {
  const headers = { ...extraHeaders };
  const token = getStoredToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function request(url, options = {}) {
  const targetUrl = normalizeUrl(url);
  const res = await fetch(targetUrl, {
    ...options,
    headers: buildAuthHeaders(options.headers || {}),
  });

  if (res.status === 401) {
    clearAuthSession();
    window.dispatchEvent(new Event("auth-unauthorized"));
    const message = await parseErrorMessage(res);
    const error = new Error(message);
    error.status = 401;
    throw error;
  }

  if (!res.ok) {
    const message = await parseErrorMessage(res);
    const error = new Error(message);
    error.status = res.status;
    throw error;
  }

  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await res.json()
    : await res.text();

  return { data };
}

function fetchModel(url) {
  return request(url, { method: "GET" });
}

export function postModel(url, body = {}) {
  return request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function uploadPhoto(file) {
  const formData = new FormData();
  formData.append("uploadedphoto", file);
  return request("/photos/new", {
    method: "POST",
    body: formData,
  });
}

export default fetchModel;
