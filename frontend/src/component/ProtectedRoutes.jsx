// src/components/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useAuthContext } from "../context/AuthContext";

// usage:
//   <ProtectedRoute>          → any logged in user
//   <ProtectedRoute adminOnly> → admin only
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, authLoading, isAdmin } = useAuthContext();

  if (authLoading)           return null;
  if (!user)                 return <Navigate to="/login"    replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/"     replace />;

  return children;
};

export default ProtectedRoute;