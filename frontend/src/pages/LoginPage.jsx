// SRP: form + minimal validation. DIP: calls AuthContext (which calls API)
import { useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import Card from "../components/Card.jsx";
import Button from "../components/Button.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || "");

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (k) => (v) => setForm((p) => ({ ...p, [k]: v }));

  function validate() {
    const e = {};
    if (!isEmail(form.email)) e.email = "Enter a valid email";
    if (!(form.password || "").trim()) e.password = "Password is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(e) {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    try {
      setSubmitting(true);
      await login(form); // <-- calls /api/auth/login via AuthContext
      // redirect to the page the user wanted, or /account
      const to = location.state?.from ?? "/account";
      navigate(to, { replace: true, state: { flash: "Logged in successfully" } });
    } catch (err) {
      setServerError(err.message || "Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page">
      <h2 className="page-title">Log in</h2>
      <p className="page-sub">Welcome back! Enter your details to continue.</p>

      <Card>
        <form onSubmit={submit} className="vstack-12">
          {serverError && (
            <div className="ff-msg" role="alert" style={{ marginBottom: 8 }}>
              {serverError}
            </div>
          )}

          <label className="field">
            <span className="field-label">Email</span>
            <input
              className={`field-input ${errors.email ? "ff-input-error" : ""}`}
              type="email"
              value={form.email}
              onChange={(e) => set("email")(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
            {errors.email && <div className="ff-msg">{errors.email}</div>}
          </label>

          <label className="field">
            <span className="field-label">Password</span>
            <input
              className={`field-input ${errors.password ? "ff-input-error" : ""}`}
              type="password"
              value={form.password}
              onChange={(e) => set("password")(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
            {errors.password && <div className="ff-msg">{errors.password}</div>}
          </label>

          <Button variant="primary" type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Log in"}
          </Button>
        </form>

        <div style={{ marginTop: 12 }}>
          New here?{" "}
          <NavLink to="/signup" className="link">
            Create an account
          </NavLink>
        </div>
      </Card>
    </div>
  );
}
