import { Prisma, Payment } from '@prisma/client';
import { db } from '../../db';

export class PaymentService {
  static findMany(
    args: Prisma.PaymentFindManyArgs
  ): Promise<Payment[]> {
    return db.payment.findMany(args);
  }

  static findById(id: number): Promise<Payment | null> {
    return db.payment.findUnique({
      where: { id },
    });
  }

  static create(data: Prisma.PaymentUncheckedCreateInput): Promise<Payment> {
    return db.payment.create({ data });
  }

  static update(
    id: number,
    data: Prisma.PaymentUpdateInput
  ): Promise<Payment> {
    return db.payment.update({
      where: { id },
      data,
    });
  }

  static findByProviderPaymentId(
    providerPaymentId: string
  ): Promise<Payment | null> {
    return db.payment.findFirst({
      where: { providerPaymentId },
    });
  }
}
