import { PaymentProvider, PaymentStatus } from '@prisma/client';
import { YooKassaService } from './yookassa.service';
import { SubscriptionService } from './subscription.service';
import { PaymentService } from './payment.service';
import { PaymentEventService } from './payment-event.service';
import { BadRequestError } from '../../errors/bad-request-error';
import { logger } from '../../logger';

interface CreatePaymentParams {
  userId: number;
  amount: number;
  currency: string;
  plan: string;
}

export class BillingService {
  static async createPayment(params: CreatePaymentParams) {
    const payment = await PaymentService.create({
      userId: params.userId,
      provider: PaymentProvider.YOOKASSA,
      amount: params.amount,
      currency: params.currency,
      status: PaymentStatus.PENDING,
      plan: params.plan,
    });

    const yooPayment = await YooKassaService.createPayment({
      amount: params.amount,
      currency: params.currency,
      paymentId: payment.id,
      plan: params.plan,
    });

    await PaymentService.update(payment.id, {
      providerPaymentId: yooPayment.id,
    });

    return {
      paymentId: payment.id,
      confirmationUrl: yooPayment.confirmation_url,
    };
  }

  static async handleYooKassaWebhook(event: any) {
    const providerPaymentId = event?.object?.id;

    if (!providerPaymentId) {
      throw new BadRequestError('Invalid webhook payload');
    }

    const yooPayment = await YooKassaService.getPayment(providerPaymentId);

    if (!yooPayment?.id) {
      throw new BadRequestError('Invalid webhook payload');
    }

    const payment = await PaymentService.findByProviderPaymentId(yooPayment.id);

    if (!payment) {
      logger.warn('Payment not found for webhook', {
        providerPaymentId: yooPayment.id,
      });
      return;
    }

    const alreadyHandled = await PaymentEventService.findFirst({
      where: {
        paymentId: payment.id,
        eventType: event.event,
      },
    });

    if (alreadyHandled) {
      logger.info('Duplicate webhook ignored', {
        paymentId: payment.id,
        eventType: event.event,
      });
      return;
    }

    await PaymentEventService.create({
      paymentId: payment.id,
      eventType: event.event,
      payload: event,
    });

    if (yooPayment.status === 'succeeded') {
      if (payment.status === PaymentStatus.SUCCEEDED) return;

      await PaymentService.update(payment.id, {
        status: PaymentStatus.SUCCEEDED,
      });

      await BillingService.activateSubscription(
        payment.userId,
        payment.plan,
        payment.id
      );
    }

    if (yooPayment.status === 'canceled') {
      await PaymentService.update(payment.id, {
        status: PaymentStatus.FAILED,
        errorMessage: yooPayment.cancellation_details?.reason,
      });
    }
  }

  static async activateSubscription(
    userId: number,
    plan: string,
    paymentId: number
  ) {
    const now = new Date();

    const lastSubscription = await SubscriptionService.findLastByUserAndPlan(userId, plan);

    let startedAt = now;

    if (lastSubscription && lastSubscription.expiresAt > now) {
      startedAt = lastSubscription.expiresAt;
    }

    const expiresAt = new Date(startedAt);
    expiresAt.setMonth(expiresAt.getMonth() + 1);

    await SubscriptionService.create({
      userId,
      plan,
      startedAt,
      expiresAt,
      paymentId,
    });
  }
}
