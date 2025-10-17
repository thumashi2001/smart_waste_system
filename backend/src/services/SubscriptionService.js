export class SubscriptionService {
  constructor({ subs }) { this.subs = subs; }

  async getMine(userId) {
    return this.subs.findByUserId(userId);
  }

  async updateMine(userId, patch) {
    return this.subs.upsertByUserId(userId, patch);
  }
}
