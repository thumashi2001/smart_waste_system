import { Subscription } from '../models/Subscription.js';

export class SubscriptionRepository {
  async findByUserId(userId) { return Subscription.findOne({ userId }); }
  async upsertByUserId(userId, patch) {
    return Subscription.findOneAndUpdate(
      { userId }, { $set: patch }, { upsert: true, new: true }
    );
  }
}
