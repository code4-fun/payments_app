import express, { Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { PaymentService } from '../services/payment.service';
import { query } from 'express-validator';
import { validateRequest } from '../../middlewares/validate-request';

const router = express.Router();

router.get(
  '/api/billing/payments',
  [
    query('userId').isInt().withMessage('userId must be integer')
  ],
  validateRequest,
  async (req: Request, res: Response) => {
  const userId = Number(req.query.userId);

  const payments = await PaymentService.findMany({
    where: { userId },
    orderBy: {
      createdAt: Prisma.SortOrder.desc,
    },
  });

  res.send({
    success: true,
    payments,
  });
});

export { router as listPaymentsRouter };
