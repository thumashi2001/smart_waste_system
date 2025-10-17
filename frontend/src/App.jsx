// src/App.jsx
import { Routes, Route, NavLink, Outlet } from "react-router-dom";

import Sidebar from "./components/Sidebar.jsx";
import Header from "./components/Header.jsx";
import PrivateRoute from "./components/PrivateRoute.jsx";
import { AuthProvider } from './context/AuthContext.jsx';

import DashboardPage from "./pages/DashboardPage.jsx";
import AccountPage from "./pages/AccountPage.jsx";
import PaymentPage from "./pages/PaymentPage.jsx";
import PaymentSuccessPage from "./pages/PaymentSuccessPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";

/* ---------- App shell for main area (Sidebar + Header + Outlet) ---------- */
function AppLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <Header />
        <div className="app-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

/* ---------- Lightweight layout for auth pages ---------- */
function AuthLayout() {
  return (
    <div className="auth-shell" style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <Outlet />
    </div>
  );
}

/* ---------- Simple 404 ---------- */
function NotFound() {
  return (
    <div style={{ padding: 24 }}>
      <h2>Not Found</h2>
      <p>
        Try <NavLink to="/">Dashboard</NavLink>,{" "}
        <NavLink to="/account">Account</NavLink>, or{" "}
        <NavLink to="/payment">Payment</NavLink>.
      </p>
    </div>
  );
}

/* ---------- App with routes ---------- */
export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Main app shell */}
        <Route element={<AppLayout />}>
          {/* Public route */}
          <Route path="/" element={<DashboardPage />} />

          {/* Protected routes */}
          <Route element={<PrivateRoute />}>
            <Route path="/account" element={<AccountPage />} />
            <Route path="/payment" element={<PaymentPage />} />
            <Route path="/payment-success" element={<PaymentSuccessPage />} />
          </Route>
        </Route>

        {/* Auth pages (no sidebar/header) */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}
