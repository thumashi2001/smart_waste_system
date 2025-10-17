// src/services/MockPaymentService.js
export class MockPaymentService {
  async createIntent(payload) {
    await new Promise((r) => setTimeout(r, 500)); // simulate network latency
    return {
      status: "success",
      gateway: "mock",
      id: "pay_" + Math.random().toString(36).slice(2),
      ...payload,
    };
  }
}
