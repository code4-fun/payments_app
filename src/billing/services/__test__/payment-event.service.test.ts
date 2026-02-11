import { PaymentProvider, PaymentStatus } from '@prisma/client';

let db: any;
let PaymentEventService: any;

beforeAll(async () => {
  const importedDb = await import('../../../db');
  db = importedDb.db;

  const importedService = await import('../payment-event.service');
  PaymentEventService = importedService.PaymentEventService;
});

describe('PaymentEventService', () => {

  it('creates and finds payment event', async () => {

    const user = await db.user.create({
      data: { email: 'event@test.com' }
    });

    const payment = await db.payment.create({
      data: {
        userId: user.id,
        provider: PaymentProvider.YOOKASSA,
        amount: 1000,
        currency: 'RUB',
        status: PaymentStatus.PENDING,
        plan: 'PRO'
      }
    });

    const event = await PaymentEventService.create({
      paymentId: payment.id,
      eventType: 'payment.succeeded',
      payload: { test: true }
    });

    const found = await PaymentEventService.findFirst({
      where: { id: event.id }
    });

    expect(found?.id).toBe(event.id);
  });
});
