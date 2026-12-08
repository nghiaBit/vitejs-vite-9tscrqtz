import axios from "axios";

export function getStoredUser() {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
}

export function setAuthSession(user, token) {
  localStorage.setItem("user", JSON.stringify(user));
  localStorage.setItem("token", token);
}

export function clearAuthSession() {
  localStorage.removeItem("user");
  localStorage.removeItem("token");
}

export function getImageUrl(fileName) {
  return "/images/" + fileName;
}

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  if (token) {
    return { Authorization: "Bearer " + token };
  }
  return {};
}

function fetchModel(url) {
  return axios.get(url, { headers: getAuthHeaders() });
}

export function postModel(url, body) {
  return axios.post(url, body, { headers: getAuthHeaders() });
}

export function uploadPhoto(file) {
  const formData = new FormData();
  formData.append("uploadedphoto", file);
  return axios.post("/photos/new", formData, { headers: getAuthHeaders() });
}

export default fetchModel;
