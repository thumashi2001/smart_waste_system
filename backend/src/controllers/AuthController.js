// src/controllers/AuthController.js
import { z } from "zod";

const registerSchema = z.object({
  fullName: z.string().trim().min(1, "fullName is required"),
  email: z.string().trim().toLowerCase().email("Valid email required"),
  password: z.string().min(6, "Password must be at least 6 chars"),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email required"),
  password: z.string().min(1, "Password is required"),
});

const changePwSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 chars"),
});

export function AuthController({ authService, tokens }) {
  return {
    register: async (req, res, next) => {
      try {
        const { fullName, email, password } = registerSchema.parse(req.body);
        const { user, token } = await authService.register({ fullName, email, password });
        setAuthCookie(res, token);
        res.status(201).json({ user });
      } catch (e) { next(asHttpError(e)); }
    },

    login: async (req, res, next) => {
      try {
        const { email, password } = loginSchema.parse(req.body);
        const { user, token } = await authService.login({ email, password });
        setAuthCookie(res, token);
        res.status(200).json({ user });
      } catch (e) { next(asHttpError(e)); }
    },

    me: async (req, res, next) => {
      try {
        const me = await authService.me(req.user.sub);
        res.json({ user: me });
      } catch (e) { next(asHttpError(e)); }
    },

    logout: async (_req, res) => {
      res.clearCookie("token", cookieOptions());
      res.status(204).end();
    },

    // ✅ NEW
    changePassword: async (req, res, next) => {
      try {
        const { currentPassword, newPassword } = changePwSchema.parse(req.body);
        const { token } = await authService.changePassword({
          userId: req.user.sub,
          currentPassword,
          newPassword,
        });
        // set fresh cookie so session is rotated
        setAuthCookie(res, token);
        res.status(200).json({ ok: true });
      } catch (e) { next(asHttpError(e)); }
    },
  };
}

function cookieOptions() {
  const prod = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    sameSite: prod ? "none" : "lax",
    secure: prod,
    path: "/",
    maxAge: 1000 * 60 * 60 * 24 * 7,
  };
}
function setAuthCookie(res, token) {
  res.cookie("token", token, cookieOptions());
}
function asHttpError(err) {
  if (err?.issues?.length) {
    const e = new Error(err.issues[0].message);
    e.status = 400;
    return e;
  }
  if (!err.status) {
    const e = new Error(err.message || "Server error");
    e.status = 500;
    return e;
  }
  return err;
}