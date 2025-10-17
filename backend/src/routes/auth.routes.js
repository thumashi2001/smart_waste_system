// src/routes/auth.routes.js
import { Router } from "express";

/**
 * Wire auth endpoints.
 * We receive the `authed` middleware that was created in server.js with the tokens instance.
 */
export function authRoutes(ctrl, authed) {
  const r = Router();

  // public
  r.post("/register", ctrl.register);
  r.post("/login", ctrl.login);

  // protected
  r.get("/me", authed, ctrl.me);
  r.post("/change-password", authed, ctrl.changePassword); // ✅ NEW


  // either public or protected (your choice). Public is fine if it only clears cookie.
  r.post("/logout", ctrl.logout);

  return r;
}
