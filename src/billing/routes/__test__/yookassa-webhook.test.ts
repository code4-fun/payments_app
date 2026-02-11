import request from 'supertest';
import { PaymentProvider, PaymentStatus } from '@prisma/client';
import { YooKassaService } from '../../services/yookassa.service';

let app: any;
let db: any;

beforeAll(async () => {
  const imported = await import('../../../app');
  app = imported.app;

  const importedDb = await import('../../../db');
  db = importedDb.db;
});

jest.mock('../../services/yookassa.service');

const mockedYoo = YooKassaService as jest.Mocked<typeof YooKassaService>;

describe('POST /api/billing/webhook/yookassa', () => {

  it('rejects request from invalid IP', async () => {
    await request(app)
      .post('/api/billing/webhook/yookassa')
      .set('x-forwarded-for', '1.1.1.1')
      .send({})
      .expect(400);
  });

  it('handles succeeded payment and activates subscription', async () => {

    const user = await db.user.create({
      data: { email: 'webhook@test.com' }
    });

    const payment = await db.payment.create({
      data: {
        userId: user.id,
        provider: PaymentProvider.YOOKASSA,
        providerPaymentId: 'provider_123',
        amount: 1000,
        currency: 'RUB',
        status: PaymentStatus.PENDING,
        plan: 'PRO'
      }
    });

    mockedYoo.getPayment.mockResolvedValue({
      id: 'provider_123',
      status: 'succeeded'
    } as any);

    await request(app)
      .post('/api/billing/webhook/yookassa')
      .set('x-forwarded-for', '185.71.76.1') // IP from white list
      .send({
        event: 'payment.succeeded',
        object: { id: 'provider_123' }
      })
      .expect(200);

    const updated = await db.payment.findUnique({
      where: { id: payment.id }
    });

    expect(updated?.status).toBe(PaymentStatus.SUCCEEDED);

    const subscription = await db.subscription.findFirst({
      where: { paymentId: payment.id }
    });

    expect(subscription).not.toBeNull();
  });
});
