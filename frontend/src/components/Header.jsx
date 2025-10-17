import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useState } from "react";

export default function Header() {
  const { user, ready, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } finally {
      setOpen(false);
    }
  }

  const firstName =
    user?.name?.trim()?.split(/\s+/)[0] ||
    user?.email?.split("@")[0] ||
    "User";
  const initial = (user?.name || user?.email || "?").charAt(0).toUpperCase();

  return (
    <header className="topbar">
      <NavLink to="/" className="brand" aria-label="Go to dashboard">
        SmartWaste
      </NavLink>

      <div className="topbar-right">
        <button className="icon-btn" title="Notifications" aria-label="Notifications">🔔</button>
        <button className="icon-btn" title="Help" aria-label="Help">❓</button>

        {/* while auth state is bootstrapping */}
        {!ready ? (
          <div className="skeleton" style={{ width: 140, height: 36, borderRadius: 8 }} />
        ) : !user ? (
          // Logged OUT
          <div className="auth-actions" style={{ display: "flex", gap: 8 }}>
            <NavLink className="btn ghost" to="/login">Log in</NavLink>
            <NavLink className="btn primary" to="/signup">Sign up</NavLink>
          </div>
        ) : (
          // Logged IN
          <div className="topbar-user" style={{ position: "relative" }}>
            <button
              className="user-btn"
              onClick={() => setOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={open}
              title="Account menu"
            >
              <div className="avatar sm" aria-hidden="true">{initial}</div>
              <span>{firstName}</span>
              <span aria-hidden>▾</span>
            </button>

            {open && (
              <div
                className="menu"
                role="menu"
                onMouseLeave={() => setOpen(false)}
                style={{
                  position: "absolute",
                  right: 0,
                  top: "calc(100% + 8px)",
                  background: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: 10,
                  boxShadow: "0 10px 30px rgba(0,0,0,.08)",
                  minWidth: 180,
                  padding: 6,
                  zIndex: 10,
                }}
              >
                <NavLink role="menuitem" className="menu-item" to="/account" onClick={() => setOpen(false)}>
                  Account
                </NavLink>
                
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
