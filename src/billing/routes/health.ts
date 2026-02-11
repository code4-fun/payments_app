import express, { Request, Response } from 'express';
import { logger } from '../../logger';

const router = express.Router();

router.get('/health', async (req: Request, res: Response) => {
  if (req.query.crash === 'true') {
    logger.error('Health check forced crash');
    throw new Error('Test 500 error');
  }

  logger.debug('Health check OK');

  res.send({
    status: 'ok',
    timestamp: Date.now(),
  });
});

export { router as healthRouter };
