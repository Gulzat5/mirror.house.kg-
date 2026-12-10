import type { PaymentMethodCode, PaymentStatus } from '../types/mirror';

export interface PaymentInitRequest {
  orderNumber: string;
  amount: number;
  currency: string;
  methodCode: PaymentMethodCode;
  prepaymentPercent: number;
}

export interface PaymentInitResult {
  provider: string;
  externalId: string;
  chargeAmount: number;
  resultingPaymentStatus: PaymentStatus;
  message: string;
}

export interface PaymentProvider {
  readonly name: string;
  processOrderPayment(req: PaymentInitRequest): Promise<PaymentInitResult>;
}

/**
 * PaymentProvider abstraction with safe stub implementation for preview/testing.
 * Never collects or stores raw bank card numbers.
 */
export class StubPaymentProvider implements PaymentProvider {
  public readonly name = 'MirrorPayStub';

  async processOrderPayment(req: PaymentInitRequest): Promise<PaymentInitResult> {
    await new Promise((resolve) => setTimeout(resolve, 350));

    if (req.methodCode === 'CASH_ON_DELIVERY') {
      return {
        provider: this.name,
        externalId: `COD-${req.orderNumber}`,
        chargeAmount: 0,
        resultingPaymentStatus: 'UNPAID',
        message: 'Оплата при получении подтверждена.',
      };
    }

    if (req.methodCode === 'PREPAYMENT') {
      const dueNow = Math.round((req.amount * req.prepaymentPercent) / 100);
      return {
        provider: this.name,
        externalId: `PRE-${Date.now().toString(36).toUpperCase()}`,
        chargeAmount: dueNow,
        resultingPaymentStatus: 'PREPAID',
        message: `Предоплата ${req.prepaymentPercent}% (${dueNow} сом) зафиксирована.`,
      };
    }

    return {
      provider: this.name,
      externalId: `PAY-${Date.now().toString(36).toUpperCase()}`,
      chargeAmount: req.amount,
      resultingPaymentStatus: 'PAID',
      message: `Онлайн-оплата ${req.amount} сом успешно проведена.`,
    };
  }
}

export const paymentProvider: PaymentProvider = new StubPaymentProvider();
