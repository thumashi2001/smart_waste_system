import { NavLink, useNavigate } from "react-router-dom";
import "../styles/Sidebar.css";


export default function Sidebar() {
  const navigate = useNavigate();

  const navItems = [
    { to: "/", label: "Dashboard", icon: "📊" },
    { to: "/bins", label: "My Bins", icon: "🗑️" },
    { to: "/collections", label: "Collections", icon: "📦" },
    { to: "/payment", label: "Payment", icon: "💳" },
    { to: "/analytics", label: "Analytics", icon: "📈", disabled: true },
    { to: "/settings", label: "Settings", icon: "⚙️", disabled: true },
    { to: "/account", label: "Account", icon: "👤" },
  ];

  const handleLogout = () => {
    if (confirm("Are you sure you want to logout?")) {
      navigate("/login");
    }
  };

  return (
    <aside className="sidebar">
      <div className="user-card">
        <img
          src="/assets/john-doe.jpg" // 📸 replace with your actual image path
          alt="John Doe"
          className="user-avatar"
        />
        <div className="user-meta">
          <div className="name">John Doe</div>
          <div className="email">john@example.com</div>
        </div>
      </div>

      <nav className="nav">
        {navItems.map((item) =>
          item.disabled ? (
            <div key={item.label} className="nav-item disabled">
              <span className="icon">{item.icon}</span>
              {item.label}
            </div>
          ) : (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <span className="icon">{item.icon}</span>
              {item.label}
            </NavLink>
          )
        )}
      </nav>

      <div className="logout" onClick={handleLogout}>
        ⎋ Logout
      </div>
    </aside>
  );
}
