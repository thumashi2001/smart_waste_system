// src/components/PrivateRoute.jsx
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function PrivateRoute() {
  const { user } = useAuth();

  // Show a quick loading screen while checking session
  if (user === undefined || user === null) {
    const maybeStored = localStorage.getItem("sw_profile_anon");
    if (maybeStored) return <Outlet />; // allow anon local view
    return <div style={{ padding: 24 }}>Loading account...</div>;
  }

  // If you want to require login strictly, uncomment below:
  // if (!user) return <Navigate to="/login" replace />;

  return <Outlet />;
}