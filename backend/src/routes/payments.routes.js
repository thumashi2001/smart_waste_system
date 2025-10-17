import { Router } from "express";

export function paymentRoutes(controller) {
  const r = Router();
  r.post("/intents", controller.createIntent);    // POST /api/payments/intents
  r.post("/:id/confirm", controller.confirm);     // POST /api/payments/:id/confirm
  return r;
}
