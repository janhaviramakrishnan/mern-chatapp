import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";

export function axiosWithAuth(token) {
  const instance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE,
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
  return instance;
}
