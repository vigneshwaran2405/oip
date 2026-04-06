import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5001/api" });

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
  axios.get("http://localhost:5001/api/auth/profile", {
    headers: { Authorization: `Bearer ${token}` }
  });

export default API;