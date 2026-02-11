import express from 'express';
import 'express-async-errors';

import { createPaymentRouter } from './billing/routes/create-payment';
import { paymentReturnRouter } from './billing/routes/payment-return';
import { yookassaWebhookRouter } from './billing/routes/yookassa-webhook';
import { listPaymentsRouter } from './billing/routes/list-payments';
import { healthRouter } from './billing/routes/health';
import { errorHandler } from './middlewares/error-handler';
import { NotFoundError } from './errors/not-found-error';
import { logger } from './logger';

const app = express();
app.use(express.json());

app.use(createPaymentRouter);
app.use(paymentReturnRouter);
app.use(yookassaWebhookRouter);
app.use(listPaymentsRouter);
app.use(healthRouter);

app.all('*', async (req, res) => {
  logger.warn('Route not found', {
    method: req.method,
    path: req.originalUrl,
  });

  throw new NotFoundError();
});

app.use(errorHandler);

export { app };
