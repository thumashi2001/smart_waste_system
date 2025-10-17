// SRP: what a payment looks like in Mongo
import mongoose from "mongoose";

const BillingSchema = new mongoose.Schema({
  fullName: String,
  email: String,
  phone: String,
  address1: String,
  address2: String,
  city: String,
  state: String,
  postal: String,
  country: String,
}, { _id: false });

const PaymentSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  method: { type: String, enum: ["card", "upi", "wallet"], required: true },
  status: { type: String, enum: ["intent", "succeeded", "failed"], default: "intent" },
  billing: { type: BillingSchema, required: true },
  details: { type: Object, default: {} },         // safe, non-sensitive bits (e.g. last4, vpa, wallet id)
  gateway: { type: String, default: "mock" },
}, { timestamps: true });

export const Payment = mongoose.model("Payment", PaymentSchema);
