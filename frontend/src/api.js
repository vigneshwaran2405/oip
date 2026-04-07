import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || "http://localhost:5001/api";

const API = axios.create({ baseURL: API_BASE_URL });

// Attach JWT to every request if present
API.interceptors.request.use(config => {
  const token = localStorage.getItem("oip_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Dashboard
export const getDashboard = () => API.get("/insights/dashboard");

// Auth
export const loginUser  = (email, password)       => API.post("/auth/login",  { email, password });
export const signupUser = (name, email, password)  => API.post("/auth/signup", { name, email, password });
export const getProfile = (token) =>
  API.get("/auth/profile", {
    headers: { Authorization: `Bearer ${token}` }
  });

export default API;
