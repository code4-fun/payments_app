import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import { validateRequest } from '../../middlewares/validate-request';
import { BillingService } from '../services/billing.service';
import { logger } from '../../logger';

const router = express.Router();

router.post(
  '/api/billing/payments',
  [
    body('userId').isInt().withMessage('userId must be integer'),
    body('amount').isInt({ min: 1 }).withMessage('amount must be positive integer'),
    body('currency').isString().notEmpty(),
    body('plan').isString().notEmpty(),
  ],
  validateRequest,
  async (req: Request, res: Response) => {
    const { userId, amount, currency, plan } = req.body;

    logger.info('Create payment request', {
      userId,
      amount,
      currency,
      plan,
    });

    const result = await BillingService.createPayment({
      userId,
      amount,
      currency,
      plan,
    });

    res.status(201).send({
      success: true,
      paymentId: result.paymentId,
      confirmationUrl: result.confirmationUrl,
    });
  }
);

export { router as createPaymentRouter };
