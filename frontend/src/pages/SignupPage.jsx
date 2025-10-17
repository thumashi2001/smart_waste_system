import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Card from "../components/Card.jsx";
import Button from "../components/Button.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || "");

export default function SignupPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (k) => (v) => setForm((p) => ({ ...p, [k]: v }));

  function validate() {
    const e = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required";
    if (!isEmail(form.email)) e.email = "Enter a valid email";
    if ((form.password || "").length < 6)
      e.password = "Password must be at least 6 characters";
    if (form.password !== form.confirm) e.confirm = "Passwords do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(e) {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    try {
      setSubmitting(true);
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
      }); // AuthContext -> POST /api/auth/register

      // success → go to account
      navigate("/account", {
        replace: true,
        state: { flash: "Account created successfully 🎉" },
      });
    } catch (err) {
      setServerError(err.message || "Failed to create account");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page">
      <h2 className="page-title">Create your account</h2>
      <p className="page-sub">It only takes a minute.</p>

      <Card>
        <form onSubmit={submit} className="vstack-12">
          {serverError && (
            <div className="ff-msg" role="alert" style={{ marginBottom: 8 }}>
              {serverError}
            </div>
          )}

          <label className="field">
            <span className="field-label">Full name</span>
            <input
              className={`field-input ${errors.fullName ? "ff-input-error" : ""}`}
              value={form.fullName}
              onChange={(e) => set("fullName")(e.target.value)}
              placeholder="John Doe"
              autoComplete="name"
            />
            {errors.fullName && <div className="ff-msg">{errors.fullName}</div>}
          </label>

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
              autoComplete="new-password"
            />
            {errors.password && <div className="ff-msg">{errors.password}</div>}
          </label>

          <label className="field">
            <span className="field-label">Confirm password</span>
            <input
              className={`field-input ${errors.confirm ? "ff-input-error" : ""}`}
              type="password"
              value={form.confirm}
              onChange={(e) => set("confirm")(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
            />
            {errors.confirm && <div className="ff-msg">{errors.confirm}</div>}
          </label>

          <Button variant="primary" type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create account"}
          </Button>
        </form>

        <div style={{ marginTop: 12 }}>
          Already have an account?{" "}
          <NavLink to="/login" className="link">
            Log in
          </NavLink>
        </div>
      </Card>
    </div>
  );
}
