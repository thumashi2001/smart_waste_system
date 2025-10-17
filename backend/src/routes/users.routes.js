// src/routes/users.routes.js
import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";

export function userRoutes(ctrl, authed) {
  const r = Router();
  r.get("/me", authed, ctrl.getMe);
  r.put("/me", authed, ctrl.updateMe);
  return r;
}
