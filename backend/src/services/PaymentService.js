// SRP: app logic for payments
export class PaymentService {
  constructor({ repo }) {
    this.repo = repo;
  }

  async createIntent({ amount, method, billing, details }) {
    if (!amount || !method || !billing) throw new Error("Invalid payload");

    const safe = this._scrub(details, method); // never store full card num
    return this.repo.create({
      amount,
      method,
      billing,
      details: safe,
      status: "intent",
      gateway: "mock",
    });
  }

  async confirm(id) {
    const updated = await this.repo.markSucceeded(id);
    if (!updated) throw new Error("Payment not found");
    return updated;
  }

  _scrub(details = {}, method) {
    if (method === "card" && details.number) {
      const digits = String(details.number).replace(/\s+/g, "");
      return { ...details, last4: digits.slice(-4), number: undefined };
    }
    return details;
  }
}
