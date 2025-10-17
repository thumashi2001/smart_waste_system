/** Interface: IPaymentGateway */
export class IPaymentGateway {
  async createIntent(_payload) { throw new Error('not implemented'); }
}
