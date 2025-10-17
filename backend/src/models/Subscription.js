import mongoose from 'mongoose';

const SubscriptionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  plan: { type: String, default: 'Free' },
  status: { type: String, default: 'Active' },
  nextBilling: { type: Date, default: null },
  amount: { type: Number, default: 0 },
}, { timestamps: true });

export const Subscription = mongoose.model('Subscription', SubscriptionSchema);
