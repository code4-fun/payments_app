import { Prisma, Subscription } from '@prisma/client';
import { db } from '../../db';

export class SubscriptionService {
  static findFirst(
    args: Prisma.SubscriptionFindFirstArgs
  ): Promise<Subscription | null> {
    return db.subscription.findFirst(args);
  }

  static findLastByUserAndPlan(
    userId: number,
    plan: string
  ): Promise<Subscription | null> {
    return this.findFirst({
      where: {
        userId,
        plan,
      },
      orderBy: {
        expiresAt: Prisma.SortOrder.desc,
      },
    });
  }

  static findActiveByUserAndPlan(
    userId: number,
    plan: string,
    now: Date = new Date()
  ): Promise<Subscription | null> {
    return this.findFirst({
      where: {
        userId,
        plan,
        startedAt: { lte: now },
        expiresAt: { gt: now },
      },
      orderBy: {
        expiresAt: Prisma.SortOrder.desc,
      },
    });
  }

  static create(data: Prisma.SubscriptionUncheckedCreateInput): Promise<Subscription> {
    return db.subscription.create({ data });
  }
}
