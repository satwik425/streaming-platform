// src/hooks/useAuth.js
import { useState } from "react";
import { authApi } from "../api/authApi";
import { useAuthContext } from "../context/AuthContext";

const useAuth = () => {
  const { user, refresh, isAdmin } = useAuthContext();
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const register = async (name, email, password) => {
    setLoading(true); setError(null);
    try {
      const { data } = await authApi.register({ name, email, password });
      refresh(); // re-read cookie after server sets it
      return data;
    } catch (err) {
      setError(err.response?.data?.message || "registration failed");
    } finally { setLoading(false); }
  };

  const login = async (email, password) => {
    setLoading(true); setError(null);
    try {
      const { data } = await authApi.login({ email, password });
      refresh();
      return data;
    } catch (err) {
      setError(err.response?.data?.message || "login failed");
    } finally { setLoading(false); }
  };

  const logout = async () => {
    try { await authApi.logout(); } catch { /* ignore */ }
    // clear cookie manually
    document.cookie = "token=; Max-Age=0; path=/";
    refresh();
  };

  return { user, loading, error, register, login, logout, isAdmin, isLoggedIn: !!user };
};

export default useAuth;