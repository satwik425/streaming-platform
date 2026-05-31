// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext(null);

const getUser = () => {
  const token = document.cookie
    .split(";")
    .find(r => r.trim().startsWith("token="))
    ?.split("=").slice(1).join("=");
  if (!token) return null;
  try {
    const d = jwtDecode(token);
    return { userId: d.userId?.toString(), name: d.name, email: d.email, role: d.role };
  } catch { return null; }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getUser());

  // re-read cookie whenever tab gains focus (after login redirect)
  useEffect(() => {
    const sync = () => setUser(getUser());
    window.addEventListener("focus", sync);
    return () => window.removeEventListener("focus", sync);
  }, []);

  const refresh = () => setUser(getUser());

  return (
    <AuthContext.Provider value={{ user, refresh, isAdmin: user?.role === "admin" }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);