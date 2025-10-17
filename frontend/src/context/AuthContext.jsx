// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { clearProfileForUser } from "../services/ProfileStorage.js";

const AuthCtx = createContext(null);
const API_BASE = import.meta.env.VITE_API_URL || "/api";

function isJson(res) {
  const ct = res.headers.get("content-type") || "";
  return ct.includes("application/json");
}
async function parseMaybeJson(res) {
  if (!isJson(res)) return null;
  try { return await res.json(); } catch { return null; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const authedUserKey = user?.id || user?.email || null;

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/me`, { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setUser(data?.user || null);
        } else {
          setUser(null);
        }
      } catch { setUser(null); }
    })();
  }, []);

  const register = async ({ fullName, email, password }) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      credentials: "include", body: JSON.stringify({ fullName, email, password }),
    });
    const data = await parseMaybeJson(res);
    if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
    setUser(data?.user || null);
    return data;
  };

  const login = async ({ email, password }) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      credentials: "include", body: JSON.stringify({ email, password }),
    });
    const data = await parseMaybeJson(res);
    if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
    setUser(data?.user || null);
    return data;
  };

  const changePassword = async ({ currentPassword, newPassword }) => {
    const res = await fetch(`${API_BASE}/auth/change-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await parseMaybeJson(res);
    if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
    return data; // { ok: true }
  };

  const logout = async () => {
    try { await fetch(`${API_BASE}/auth/logout`, { method: "POST", credentials: "include" }); } catch {}
    if (authedUserKey) clearProfileForUser(authedUserKey);
    setUser(null);
  };

  const value = useMemo(() => ({ user, register, login, logout, changePassword }), [user]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}