import request from 'supertest';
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

describe('POST /api/billing/payments', () => {

  it('returns 400 if validation fails', async () => {
    await request(app)
      .post('/api/billing/payments')
      .send({
        userId: 'abc',
        amount: -10,
        currency: '',
        plan: ''
      })
      .expect(400);
  });

  it('creates payment and returns confirmation url', async () => {

    const user = await db.user.create({
      data: { email: 'test@test.com' }
    });

    mockedYoo.createPayment.mockResolvedValue({
      id: 'provider_123',
      confirmation_url: 'https://pay.test'
    } as any);

    const response = await request(app)
      .post('/api/billing/payments')
      .send({
        userId: user.id,
        amount: 1000,
        currency: 'RUB',
        plan: 'PRO'
      })
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(response.body.confirmationUrl).toBe('https://pay.test');

    const payment = await db.payment.findFirst();
    expect(payment).not.toBeNull();
    expect(payment?.providerPaymentId).toBe('provider_123');
  });

});
