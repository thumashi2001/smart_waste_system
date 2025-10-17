// DIP: services depend on this, not on mongoose directly
import { Payment } from "../models/Payment.js";

export class PaymentRepository {
  async create(data) {
    const doc = await Payment.create(data);
    return doc.toObject();
  }
  async markSucceeded(id) {
    return Payment.findByIdAndUpdate(id, { status: "succeeded" }, { new: true, lean: true });
  }
  async findById(id) {
    return Payment.findById(id).lean();
  }
}
