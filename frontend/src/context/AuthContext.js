import React, { createContext, useContext, useState, useEffect } from "react";
import { loginUser, signupUser, getProfile } from "../api";
import socket from "../socket";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("oip_token");
    if (token) {
      getProfile(token)
        .then(res => setUser(res.data.user))
        .catch(() => localStorage.removeItem("oip_token"))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await loginUser(email, password);
    localStorage.setItem("oip_token", res.data.token);
    setUser(res.data.user);
    socket.emit("user-connected", res.data.user.email);
    return res.data;
  };

  const signup = async (name, email, password) => {
    const res = await signupUser(name, email, password);
    localStorage.setItem("oip_token", res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const logout = () => {
    if (user) socket.emit("user-logout", user.email);
    localStorage.removeItem("oip_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);