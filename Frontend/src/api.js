import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
  withCredentials: true,
  timeout: 15000,
});

export function errorMessage(error) {
  return error.response?.data?.message || "Could not reach the server. Please try again.";
}

export function showRating(value) {
  return value == null ? "No ratings" : `${Number(value).toFixed(1)} / 5`;
}

export default api;
