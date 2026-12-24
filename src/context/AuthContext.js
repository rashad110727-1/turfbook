"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("tb_token") : null;
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
    } catch {
      localStorage.removeItem("tb_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const saveSession = (token, nextUser) => {
    localStorage.setItem("tb_token", token);
    setUser(nextUser);
  };

  const logout = () => {
    localStorage.removeItem("tb_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, saveSession, logout, reloadUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);