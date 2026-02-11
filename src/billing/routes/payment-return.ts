import express, { Request, Response } from 'express';
import { logger } from '../../logger';

const router = express.Router();

router.get('/api/billing/payments/return', async (req: Request, res: Response) => {
  logger.info('User returned from YooKassa', {
    query: req.query,
  });

  res.send(`
    <html>
      <body>
        <h3>Платеж обрабатывается</h3>
        <p>Мы проверяем статус оплаты. Обновите страницу через несколько секунд.</p>
      </body>
    </html>
  `);
});

export { router as paymentReturnRouter };
