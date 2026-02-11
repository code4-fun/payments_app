import { YooKassaService } from '../yookassa.service';
import { PaymentStatus, PaymentProvider } from '@prisma/client';

let db: any;
let BillingService: any;

beforeAll(async () => {
  const importedDb = await import('../../../db');
  db = importedDb.db;

  const importedService = await import('../billing.service');
  BillingService = importedService.BillingService;
});

jest.mock('../yookassa.service');

const mockedYoo = YooKassaService as jest.Mocked<typeof YooKassaService>;

describe('BillingService', () => {

  describe('createPayment', () => {

    it('creates payment and sets providerPaymentId', async () => {

      const user = await db.user.create({
        data: { email: 'billing@test.com' }
      });

      mockedYoo.createPayment.mockResolvedValue({
        id: 'provider_1',
        confirmation_url: 'https://pay.test'
      } as any);

      const result = await BillingService.createPayment({
        userId: user.id,
        amount: 1000,
        currency: 'RUB',
        plan: 'PRO'
      });

      expect(result.confirmationUrl).toBe('https://pay.test');

      const payment = await db.payment.findFirst();

      expect(payment?.providerPaymentId).toBe('provider_1');
      expect(payment?.status).toBe(PaymentStatus.PENDING);
      expect(payment?.provider).toBe(PaymentProvider.YOOKASSA);
    });
  });

  describe('handleYooKassaWebhook', () => {

    it('activates subscription on succeeded status', async () => {

      const user = await db.user.create({
        data: { email: 'webhook2@test.com' }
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

      await BillingService.handleYooKassaWebhook({
        event: 'payment.succeeded',
        object: { id: 'provider_123' }
      });

      const updated = await db.payment.findUnique({
        where: { id: payment.id }
      });

      expect(updated?.status).toBe(PaymentStatus.SUCCEEDED);

      const subscription = await db.subscription.findFirst({
        where: { paymentId: payment.id }
      });

      expect(subscription).not.toBeNull();
    });

    it('ignores duplicate webhook event', async () => {

      const user = await db.user.create({
        data: { email: 'duplicate@test.com' }
      });

      const payment = await db.payment.create({
        data: {
          userId: user.id,
          provider: PaymentProvider.YOOKASSA,
          providerPaymentId: 'provider_456',
          amount: 1000,
          currency: 'RUB',
          status: PaymentStatus.PENDING,
          plan: 'PRO'
        }
      });

      mockedYoo.getPayment.mockResolvedValue({
        id: 'provider_456',
        status: 'succeeded'
      } as any);

      await BillingService.handleYooKassaWebhook({
        event: 'payment.succeeded',
        object: { id: 'provider_456' }
      });

      await BillingService.handleYooKassaWebhook({
        event: 'payment.succeeded',
        object: { id: 'provider_456' }
      });

      const events = await db.paymentEvent.findMany({
        where: { paymentId: payment.id }
      });

      expect(events.length).toBe(1);
    });
  });
});
