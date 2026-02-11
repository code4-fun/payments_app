import express, { Request, Response } from 'express';
import { BillingService } from '../services/billing.service';
import { yookassaIpWhitelist } from '../../middlewares/yookassa-ip-whitelist';
import { logger } from '../../logger';

const router = express.Router();

router.post(
  '/api/billing/webhook/yookassa',
  yookassaIpWhitelist,
  async (req: Request, res: Response) => {

    logger.info('YooKassa webhook received', {
      event: req.body?.event,
      providerPaymentId: req.body?.object?.id,
    });

    await BillingService.handleYooKassaWebhook(req.body);

    res.status(200).send({ received: true });
  }
);

export { router as yookassaWebhookRouter };
