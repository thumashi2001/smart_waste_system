// src/controllers/PaymentController.js
import { z } from "zod";

const intentSchema = z.object({
  amount: z.number().positive(),
  method: z.string(),
  billing: z.any(),
  details: z.any(),
});

export class PaymentController {
  constructor({ service }) {
    this.service = service;
  }

  createIntent = async (req, res, next) => {
    try {
      intentSchema.parse(req.body); // ✅ run Zod validation
      const payment = await this.service.createIntent(req.body);
      res.status(201).json(payment);
    } catch (e) {
      next(e);
    }
  };

  confirm = async (req, res, next) => {
    try {
      const updated = await this.service.confirm(req.params.id);
      res.json(updated);
    } catch (e) {
      next(e);
    }
  };
}
