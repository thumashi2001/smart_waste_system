import { IPaymentGateway } from '../core/ports/IPaymentGateway.js';

export class MockPaymentGateway extends IPaymentGateway {
  async createIntent(payload) {
    // simulate gateway response
    return {
      id: 'pay_' + Math.random().toString(36).slice(2),
      provider: 'mock',
      status: 'created',
      ...payload,
    };
  }
}
