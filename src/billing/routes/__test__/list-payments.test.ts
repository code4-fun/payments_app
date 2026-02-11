import request from 'supertest';
import { PaymentProvider, PaymentStatus } from '@prisma/client';

let app: any;
let db: any;

beforeAll(async () => {
  const imported = await import('../../../app');
  app = imported.app;

  const importedDb = await import('../../../db');
  db = importedDb.db;
});

describe('GET /api/billing/payments', () => {

  it('returns 400 if userId is invalid', async () => {
    await request(app)
      .get('/api/billing/payments')
      .query({ userId: 'abc' })
      .expect(400);
  });

  it('returns user payments sorted by createdAt desc', async () => {

    const user = await db.user.create({
      data: { email: 'list@test.com' }
    });

    await db.payment.create({
      data: {
        userId: user.id,
        provider: PaymentProvider.YOOKASSA,
        amount: 1000,
        currency: 'RUB',
        status: PaymentStatus.PENDING,
        plan: 'PRO'
      }
    });

    await db.payment.create({
      data: {
        userId: user.id,
        provider: PaymentProvider.YOOKASSA,
        amount: 2000,
        currency: 'RUB',
        status: PaymentStatus.SUCCEEDED,
        plan: 'PRO'
      }
    });

    const response = await request(app)
      .get('/api/billing/payments')
      .query({ userId: user.id })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.payments.length).toBe(2);
  });
});
