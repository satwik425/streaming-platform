// src/hooks/useAuth.js
import { useState } from "react";
import { authApi } from "../api/authApi";
import { setAuthToken } from "../api/axiosInstance";
import { useAuthContext } from "../context/AuthContext";

const useAuth = () => {
  const { user, authLoading, refresh, isAdmin } = useAuthContext();
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const register = async (name, email, password) => {
    setLoading(true); setError(null);
    try {
      const { data } = await authApi.register({ name, email, password });
      if (data?.token) setAuthToken(data.token);
      await refresh(data?.user);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || "registration failed");
    } finally { setLoading(false); }
  };

  const login = async (email, password) => {
    setLoading(true); setError(null);
    try {
      const { data } = await authApi.login({ email, password });
      if (data?.token) setAuthToken(data.token);
      await refresh(data?.user);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || "login failed");
    } finally { setLoading(false); }
  };

  const logout = async () => {
    try { await authApi.logout(); } catch { /* ignore */ }
    setAuthToken(null);
    await refresh(null);
  };

  return { user, authLoading, loading, error, register, login, logout, isAdmin, isLoggedIn: !!user };
};

export default useAuth;
