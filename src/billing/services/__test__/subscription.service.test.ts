import { PaymentProvider, PaymentStatus } from '@prisma/client';

let db: any;
let SubscriptionService: any;

beforeAll(async () => {
  const importedDb = await import('../../../db');
  db = importedDb.db;

  const importedService = await import('../subscription.service');
  SubscriptionService = importedService.SubscriptionService;
});

describe('SubscriptionService', () => {

  it('finds active subscription', async () => {

    const user = await db.user.create({
      data: { email: 'sub@test.com' }
    });

    const payment = await db.payment.create({
      data: {
        userId: user.id,
        provider: PaymentProvider.YOOKASSA,
        amount: 1000,
        currency: 'RUB',
        status: PaymentStatus.SUCCEEDED,
        plan: 'PRO'
      }
    });

    const now = new Date();
    const expires = new Date();
    expires.setMonth(expires.getMonth() + 1);

    await SubscriptionService.create({
      userId: user.id,
      plan: 'PRO',
      paymentId: payment.id,
      startedAt: now,
      expiresAt: expires
    });

    const active = await SubscriptionService.findActiveByUserAndPlan(
      user.id,
      'PRO'
    );

    expect(active).not.toBeNull();
  });
});
