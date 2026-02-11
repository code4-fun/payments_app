import { PaymentProvider, PaymentStatus } from '@prisma/client';

let db: any;
let PaymentService: any;

beforeAll(async () => {
  const importedDb = await import('../../../db');
  db = importedDb.db;

  const importedService = await import('../payment.service');
  PaymentService = importedService.PaymentService;
});

describe('PaymentService', () => {

  it('creates and finds payment by id', async () => {

    const user = await db.user.create({
      data: { email: 'payment@test.com' }
    });

    const payment = await PaymentService.create({
      userId: user.id,
      provider: PaymentProvider.YOOKASSA,
      amount: 1000,
      currency: 'RUB',
      status: PaymentStatus.PENDING,
      plan: 'PRO'
    });

    const found = await PaymentService.findById(payment.id);

    expect(found?.id).toBe(payment.id);
  });
});
