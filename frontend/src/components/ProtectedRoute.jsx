import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { admin, loading } = useAuth();
  if (loading) return <div className="screen-loading">Checking your session…</div>;
  return admin ? <Outlet /> : <Navigate to="/admin/login" replace />;
}
