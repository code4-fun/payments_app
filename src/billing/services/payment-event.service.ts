import { Prisma, PaymentEvent } from '@prisma/client';
import { db } from '../../db';

export class PaymentEventService {
  static findFirst(
    args: Prisma.PaymentEventFindFirstArgs
  ): Promise<PaymentEvent | null> {
    return db.paymentEvent.findFirst(args);
  }

  static create(
    data: Prisma.PaymentEventUncheckedCreateInput
  ): Promise<PaymentEvent> {
    return db.paymentEvent.create({ data });
  }
}
